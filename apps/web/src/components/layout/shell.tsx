"use client";

import React from "react";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import { ToolsTabs } from "@/components/layout/tools-tabs";

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublicProposal = pathname?.startsWith("/proposals") || pathname?.startsWith("/p/");
  const isInboxPage = pathname === "/" || pathname === "";

  if (isPublicProposal) {
    return (
      <main className="min-h-screen bg-background text-foreground antialiased">{children}</main>
    );
  }

  return (
    <div className="flex h-dvh overflow-hidden print:block print:h-auto print:overflow-visible">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden print:block print:h-auto print:overflow-visible">
        <TopBar />
        <main
          className={cn(
            "flex-1 bg-background p-4 pb-20 md:p-8 md:pb-8 print:bg-white print:p-0 print:m-0 print:block print:overflow-visible",
            isInboxPage ? "flex flex-col overflow-hidden" : "overflow-y-auto"
          )}
        >
          {!isInboxPage && <ToolsTabs />}
          {children}
        </main>
      </div>
      <MobileTabBar />
    </div>
  );
}
