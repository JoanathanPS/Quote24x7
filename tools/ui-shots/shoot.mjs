const { chromium } = await import("playwright").catch(() => import("playwright-core"));
import fs from "node:fs";
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });
const routes = {
  inbox: "/", quotes: "/quotes", quote: "/quotes/qt_1796542438450", thread: "/threads/th_1796542438413",
  catalogue: "/catalogue", proof: "/benchmark", deliveries: "/deliveries", health: "/health",
  knowledge: "/knowledge", settings: "/settings", proposal: "/proposals/qt_1796542438450",
};
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, headless: true });
const report = [];
for (const theme of ["light", "dark"]) for (const [vp, size] of [["desktop", { width: 1440, height: 900 }], ["phone", { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, reducedMotion: "reduce", hasTouch: vp === "phone" });
  await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme);
  const page = await ctx.newPage();
  const errs = [];
  page.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 120)));
  page.on("pageerror", (e) => errs.push("PAGEERR " + e.message.slice(0, 120)));
  const only = process.env.ONLY ? process.env.ONLY.split(",") : null;
  for (const [name, path] of Object.entries(routes)) {
    if (only && !only.includes(name)) continue;
    errs.length = 0;
    await page.goto((process.env.BASE || "http://localhost:3100") + path, { waitUntil: "load", timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(Number(process.env.WAIT || 2500));
    // Blur personal mailbox addresses (anything not on the app domain) before the shot.
    await page.evaluate(() => {
      const re = /[\w.+-]+@(?!quotes\.joanathan\.in)[\w-]+\.[\w.]+/g;
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const hits = []; let n;
      while ((n = walker.nextNode())) if (new RegExp(re.source).test(n.textContent)) hits.push(n);
      for (const node of hits) {
        const span = document.createElement("span");
        span.innerHTML = node.textContent.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c])
          .replace(re, (m) => `<span style="filter:blur(6px)">${m}</span>`);
        node.replaceWith(span);
      }
    });
    await page.screenshot({ path: `${OUT}/${name}-${vp}-${theme}.png`, fullPage: ["quote","thread","catalogue","settings","health","proposal"].includes(name), timeout: 60000 }).catch((e) => console.log("shot-fail", name, vp, theme));
    const m = await page.evaluate(() => {
      const de = document.documentElement;
      const small = [], tiny = [];
      for (const el of document.querySelectorAll("a[href],button,input,select,[role=tab],summary")) {
        const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
        if (r.width === 0 || r.height === 0 || cs.visibility === "hidden" || el.closest("[aria-hidden=true]")) continue;
        if (el.matches("a") && el.closest("p, li, td, span") && el.parentElement?.tagName !== "NAV" && !el.closest("nav")) { if (r.height < 24) small.push("inline:" + (el.textContent||"").trim().slice(0,20)); continue; }
        if (r.height < 43.5 && !el.closest("table")) small.push((el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 24) + ` ${Math.round(r.height)}`);
      }
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n; while ((n = walker.nextNode())) { const t = n.textContent.trim(); if (!t) continue; const p = n.parentElement; const fs = parseFloat(getComputedStyle(p).fontSize); if (fs < 12.9 && p.getBoundingClientRect().width > 0 && !["SCRIPT","STYLE"].includes(p.tagName)) tiny.push(t.slice(0, 20) + ` ${fs}`); }
      const emdash = (document.body.innerText.match(/—/g) || []).length;
      return { overflow: de.scrollWidth - de.clientWidth, small: [...new Set(small)].slice(0, 6), tiny: [...new Set(tiny)].slice(0, 4), emdash };
    });
    report.push({ page: name, vp, theme, ...m, errs: [...new Set(errs)].slice(0, 2) });
  }
  await ctx.close();
}
await browser.close();
fs.writeFileSync(OUT + "/report.json", JSON.stringify(report, null, 1));
for (const r of report) if (r.overflow > 0 || r.small.length || r.tiny.length || r.emdash || r.errs.length) console.log(r.page, r.vp, r.theme, JSON.stringify({ ov: r.overflow, small: r.small, tiny: r.tiny, em: r.emdash, errs: r.errs }));
