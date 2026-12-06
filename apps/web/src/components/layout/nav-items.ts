import {
  Tray,
  Receipt,
  Books,
  SealCheck,
  Wrench,
  type Icon,
} from "@phosphor-icons/react";

export interface NavItem {
  name: string;
  href: string;
  icon: Icon;
  isActive: (pathname: string) => boolean;
}

export const TOOLS_ROUTES = ["/deliveries", "/health", "/knowledge", "/settings"] as const;

export const NAV_ITEMS: NavItem[] = [
  {
    name: "Inbox",
    href: "/",
    icon: Tray,
    isActive: (p) => p === "/" || p.startsWith("/threads"),
  },
  {
    name: "Quotes",
    href: "/quotes",
    icon: Receipt,
    isActive: (p) => p.startsWith("/quotes") || p.startsWith("/configurations"),
  },
  {
    name: "Catalogue",
    href: "/catalogue",
    icon: Books,
    isActive: (p) => p.startsWith("/catalogue"),
  },
  {
    name: "Proof",
    href: "/benchmark",
    icon: SealCheck,
    isActive: (p) => p.startsWith("/benchmark"),
  },
  {
    name: "Tools",
    href: "/deliveries",
    icon: Wrench,
    isActive: (p) => TOOLS_ROUTES.some((r) => p.startsWith(r)),
  },
];
