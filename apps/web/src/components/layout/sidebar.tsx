"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { Quote24x7Logo } from "@/components/ui/logo";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import { ThemeToggle } from "@/components/layout/theme-toggle";

/** Desktop rail. On phones the same items live in MobileTabBar. */
export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex md:w-56 md:shrink-0 flex-col justify-between border-r border-border bg-surface print-hidden">
      <div>
        <div className="flex h-16 items-center px-5">
          <Link href="/" aria-label="Quote24x7 home" className="inline-flex min-h-11 items-center rounded-sm">
            <Quote24x7Logo size="md" />
          </Link>
        </div>
        <nav aria-label="Main" className="flex flex-col gap-1 px-3 pt-2">
          {NAV_ITEMS.map((item) => {
            const active = item.isActive(pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-md px-3 text-[15px] transition-colors",
                  active
                    ? "bg-primary-soft font-semibold text-pine"
                    : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="size-5 shrink-0" weight={active ? "fill" : "regular"} aria-hidden="true" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-1 border-t border-border p-3">
        <ThemeToggle withLabel className="justify-start" />
        <p className="px-3 pt-2 pb-1 text-[13px] leading-snug text-subtle-foreground">
          My first task as a Zoho intern. Not an official Zoho or Site24x7 product.
        </p>
      </div>
    </aside>
  );
}
