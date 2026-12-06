"use client";

import Link from "next/link";

import { Quote24x7Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

/** Phone only. Desktop has the sidebar, and each page carries its own title. */
export function TopBar() {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-surface px-4 md:hidden print-hidden">
      <Link href="/" aria-label="Quote24x7 home" className="inline-flex min-h-11 items-center rounded-sm">
        <Quote24x7Logo size="md" />
      </Link>
      <ThemeToggle />
    </header>
  );
}
