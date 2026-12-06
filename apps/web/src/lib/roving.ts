import type { KeyboardEvent } from "react";

/**
 * Arrow-key navigation for a group of role="tab" or role="radio" buttons.
 * Moves focus to the next or previous item and activates it, wrapping at the ends.
 */
export function rovingKeyDown(event: KeyboardEvent<HTMLElement>, itemRole: "tab" | "radio") {
  const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
  if (!keys.includes(event.key)) return;
  const items = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>(`[role="${itemRole}"]:not([disabled])`)
  );
  if (items.length === 0) return;
  const current = items.indexOf(document.activeElement as HTMLElement);
  let next = current;
  if (event.key === "Home") next = 0;
  else if (event.key === "End") next = items.length - 1;
  else if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (current + 1) % items.length;
  else next = (current - 1 + items.length) % items.length;
  event.preventDefault();
  items[next]?.focus();
  items[next]?.click();
}
