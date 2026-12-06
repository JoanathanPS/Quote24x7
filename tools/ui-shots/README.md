# UI screenshots

Shoots every route at desktop and phone sizes in both themes, then reports overflow, small targets, text under 13px, em dashes and console errors. Personal email addresses are blurred before each shot.

```bash
cd tools/ui-shots && npm install
BASE=https://quotes.joanathan.in node shoot.mjs ../../docs/screenshots
# one route, longer wait:
BASE=https://quotes.joanathan.in ONLY=inbox WAIT=7000 node shoot.mjs ../../docs/screenshots
# Trace GIF:
BASE=https://quotes.joanathan.in node gif.mjs ../../docs/trace.gif
```

Set `CHROME` to a browser binary if Playwright has none bundled (on Windows: `C:/Program Files/Google/Chrome/Application/chrome.exe`). In a cloud container use `/opt/pw-browsers/chromium` only if the default launch fails.
