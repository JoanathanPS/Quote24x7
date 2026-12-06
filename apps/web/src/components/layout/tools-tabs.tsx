"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const TOOLS = [
  { name: "Deliveries", href: "/deliveries" },
  { name: "Health", href: "/health" },
  { name: "Knowledge", href: "/knowledge" },
  { name: "Settings", href: "/settings" },
];

/** Sub navigation shown only on the pages grouped under Tools. */
export function ToolsTabs() {
  const pathname = usePathname();
  if (!TOOLS.some((t) => pathname.startsWith(t.href))) return null;

  return (
    <nav aria-label="Tools" className="mb-5 flex gap-1 overflow-x-auto border-b border-border print-hidden">
      {TOOLS.map((t) => {
        const active = pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center border-b-2 px-4 text-[15px] whitespace-nowrap transition-colors",
              active
                ? "border-pine font-semibold text-foreground"
                : "border-transparent font-medium text-muted-foreground hover:text-foreground"
            )}
          >
            {t.name}
          </Link>
        );
      })}
    </nav>
  );
}
