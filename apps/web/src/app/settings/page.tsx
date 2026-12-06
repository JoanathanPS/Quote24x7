"use client";

import * as React from "react";
import { getAdminToken, setAdminToken as setStoredAdminToken } from "@/lib/admin-token";
import {
  GearSix,
  CheckCircle,
  XCircle,
  ArrowsClockwise,
  SlidersHorizontal,
  Trash,
  ShieldCheck,
  Cpu,
  Database,
  FilePdf,
} from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";

import { useSystemHealth } from "@/hooks/use-api";
import { cn } from "@/lib/utils";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export default function SettingsPage() {
  const {
    data: health,
    isLoading: healthLoading,
    error: healthError,
    refetch: refetchHealth,
  } = useSystemHealth();

  // Local state for Dispatch Switch
  // Checked = Dispatch Active (not paused)
  // Unchecked = Dispatch Paused (kill switch engaged)
  const [dispatchActive, setDispatchActive] = React.useState<boolean>(true);
  const [switchFeedback, setSwitchFeedback] = React.useState<string | null>(null);

  // Sync initial health value once loaded
  React.useEffect(() => {
    if (health?.outboundSendingPaused !== undefined) {
      setDispatchActive(!health.outboundSendingPaused);
    }
  }, [health?.outboundSendingPaused]);

  // TanStack Query client for invalidating cache on reset
  const queryClient = useQueryClient();

  // Reset / Purge modal state
  const [resetDialogOpen, setResetDialogOpen] = React.useState<boolean>(false);
  const [isResetting, setIsResetting] = React.useState<boolean>(false);
  const [resetFeedback, setResetFeedback] = React.useState<string | null>(null);
  const [adminToken, setAdminTokenState] = React.useState<string>("");
  React.useEffect(() => setAdminTokenState(getAdminToken()), []);
  const setAdminToken = (value: string) => {
    setAdminTokenState(value);
    setStoredAdminToken(value);
    // Cached reads were masked or unmasked for the old token; refetch them on next view.
    void queryClient.invalidateQueries({ refetchType: "none" });
  };

  const handleToggleDispatch = async (checked: boolean) => {
    const shouldPause = !checked;
    try {
      const res = await fetch("/api/v1/health", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
        },
        body: JSON.stringify({ outboundSendingPaused: shouldPause }),
      });
      if (!res.ok) {
        setSwitchFeedback(res.status === 401 ? "Enter the admin token below to change sending." : "Could not change sending. Try again.");
        setTimeout(() => setSwitchFeedback(null), 4500);
        return;
      }
      setDispatchActive(checked);
      await refetchHealth();
      await queryClient.invalidateQueries({ queryKey: ["health"] });
    } catch {
      setSwitchFeedback("Could not reach the server. Try again.");
      setTimeout(() => setSwitchFeedback(null), 4500);
      return;
    }

    if (checked) {
      setSwitchFeedback(
        "Live outbound dispatch active. Quotations and customer replies will dispatch according to thread status."
      );
    } else {
      setSwitchFeedback(
        "Kill switch engaged: automated outbound sending is paused. Generated quotes will remain safely queued in the database."
      );
    }
    setTimeout(() => setSwitchFeedback(null), 4500);
  };

  const handleResetData = async () => {
    setIsResetting(true);
    try {
      const res = await fetch("/api/v1/reset", {
        method: "POST",
        headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : undefined,
      });
      const data = await res.json();
      if (res.ok) {
        setResetFeedback(data.message || "All threads and email records are deleted.");
        await queryClient.invalidateQueries();
        refetchHealth();
      } else {
        setResetFeedback(res.status === 401 ? "Reset refused: the admin token is wrong." : `Reset failed: ${data.detail || data.error || "Unknown error"}`);
      }
    } catch (err) {
      setResetFeedback(`Could not reach the reset service: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsResetting(false);
      setResetDialogOpen(false);
      setTimeout(() => setResetFeedback(null), 6000);
    }
  };

  if (healthLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
          <Skeleton className="h-9 w-32" />
        </div>
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  if (healthError || !health) {
    return (
      <EmptyState
        icon={XCircle}
        title="Could not load settings"
        description="The settings service did not respond. Try again."
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              refetchHealth();
            }}
          >
            <ArrowsClockwise className="h-4 w-4 mr-1.5" />
            Try again
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Email sending switches and storage.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              refetchHealth();
            }}
            className="h-11"
          >
            <ArrowsClockwise className="h-4 w-4 mr-1.5" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Global Outbound Dispatch Switch Card */}
      <Card className={cn(
        "border shadow-xs transition-colors",
        !dispatchActive
          ? "border-warning/50 bg-warning-soft/20"
          : "border-border bg-surface"
      )}>
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2.5 flex-wrap">
                <SlidersHorizontal className="h-5 w-5 text-pine" weight="bold" />
                <h2 className="text-base font-semibold text-foreground">
                  Email sending
                </h2>
                <Badge
                  variant={dispatchActive ? "success" : "warning"}
                  className="text-[13px] font-bold font-mono"
                >
                  {dispatchActive ? "Sending is on" : "Sending is paused"}
                </Badge>
              </div>
              <p className="text-[13px] text-muted-foreground leading-relaxed">
                When active, generated customer proposals and clarification emails are dispatched live via email. When paused, the kill switch holds all outbound messages safely in the database for operator review without buyer exposure.
              </p>
              <div className="flex items-center gap-3 pt-1 text-[13px] text-muted-foreground font-mono">
                <span>
                  Current Status: <strong className="text-foreground">
                    {dispatchActive ? "Live Dispatch Enabled" : "Safe Mode (Holding in Queue)"}
                  </strong>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:self-center shrink-0">
              <span className="text-[13px] font-medium text-foreground select-none">
                {dispatchActive ? "Live Dispatch Active" : "Dispatch Paused"}
              </span>
              <Switch
                checked={dispatchActive}
                onCheckedChange={handleToggleDispatch}
                aria-label="Toggle Automated Outbound Sending"
              />
            </div>
          </div>

          {switchFeedback && (
            <div className="mt-4 flex items-center gap-2 p-3 rounded-lg border border-pine/30 bg-primary-soft text-[13px] text-primary-soft-foreground animate-fade-in">
              <CheckCircle className="h-4 w-4 shrink-0 text-pine" weight="fill" />
              <span>{switchFeedback}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* System Health Overview Card */}
      <Card className="border-border bg-surface shadow-xs">
        <CardHeader className="p-5 pb-3 border-b border-border/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-pine" weight="duotone" />
              <CardTitle className="text-sm font-semibold">System Health & Infrastructure</CardTitle>
            </div>
            <Badge variant={health.overall === "ok" ? "success" : "warning"} className="text-[13px] font-mono">
              Status: {health.overall.toUpperCase()}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {health.components.map((comp) => {
              const compIcon =
                comp.id.includes("ai") ? Cpu :
                comp.id.includes("store") || comp.id.includes("database") ? Database :
                comp.id.includes("pdf") ? FilePdf : GearSix;
              const CompIcon = compIcon;

              return (
                <div
                  key={comp.id}
                  className="rounded-lg border border-border/70 bg-muted/20 p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[13px] font-medium text-foreground flex items-center gap-1.5">
                      <CompIcon className="h-3.5 w-3.5 text-pine shrink-0" />
                      <span className="break-words">{comp.name}</span>
                    </span>
                    <Badge variant={comp.level === "ok" ? "success" : "warning"} className="text-[13px] px-1.5 py-0 h-4 shrink-0">
                      {comp.level}
                    </Badge>
                  </div>
                  <p className="text-[13px] text-muted-foreground leading-relaxed">
                    {comp.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Admin token, used by the sending switch and the reset */}
      <Card className="border-border bg-surface shadow-xs">
        <CardContent className="space-y-1.5 p-5 sm:p-6">
          <label htmlFor="admin-token" className="text-base font-semibold text-foreground">
            Admin token
          </label>
          <p className="text-[13px] text-muted-foreground">
            Needed to pause sending or clear data. It is the ADMIN_TOKEN value set on the server. Kept for this browser tab only, and also used on the Knowledge page.
          </p>
          <input
            id="admin-token"
            type="password"
            autoComplete="off"
            value={adminToken}
            onChange={(e) => setAdminToken(e.target.value)}
            className="h-11 w-full max-w-md rounded-md border border-control bg-surface px-3 text-[15px] text-foreground focus-visible:outline-2 focus-visible:outline-offset-0"
          />
        </CardContent>
      </Card>

      {/* Data Management & Fresh Start Card */}
      <Card className="border-border bg-surface shadow-xs">
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="flex items-center gap-2">
                <Trash className="h-5 w-5 text-danger" weight="bold" />
                <h2 className="text-base font-semibold text-foreground">
                  Data Management & Fresh Start
                </h2>
                <Badge variant="neutral" className="text-[13px]">
                  Zero Data Reset
                </Badge>
              </div>
              <p className="text-[13px] text-muted-foreground leading-relaxed">
                Permanently purge all inbound email threads, messages, extracted customer requirements, generated quotations, and delivery logs from both local storage and the persistent Supabase database. Use this to reset the system and start completely fresh.
              </p>
            </div>

            <div className="flex items-center gap-3 sm:self-center shrink-0">
              <Button
                variant="danger"
                size="sm"
                onClick={() => setResetDialogOpen(true)}
                className="h-11 px-3.5 text-[13px] font-semibold gap-1.5"
              >
                <Trash className="h-4 w-4" weight="bold" />
                Clear All Emails & Start Afresh
              </Button>
            </div>
          </div>

          {resetFeedback && (
            <div className="mt-4 flex items-center gap-2 p-3 rounded-lg border border-pine/30 bg-primary-soft text-[13px] text-primary-soft-foreground animate-fade-in">
              <CheckCircle className="h-4 w-4 shrink-0 text-pine" weight="fill" />
              <span>{resetFeedback}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reset Confirmation Dialog */}
      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2 text-danger">
              <Trash className="h-5 w-5" weight="bold" />
              <DialogTitle className="text-base text-foreground">
                Clear All Email Records & Start Afresh?
              </DialogTitle>
            </div>
            <DialogDescription className="text-[13px] text-muted-foreground pt-1 leading-relaxed">
              This action will permanently delete all email threads, messages, customer requirement profiles, quotations, delivery tracking records, and deduplication IDs from the database and local storage.
            </DialogDescription>
          </DialogHeader>

          <div className="p-3 my-2 rounded-lg bg-danger-soft/40 border border-danger/30 text-danger-soft-foreground text-[13px] leading-relaxed">
            <strong>Warning:</strong> This cannot be undone. All incoming emails, active quotes, and conversation history will be wiped so you can start with a completely empty inbox.
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              size="sm"
              disabled={isResetting}
              onClick={() => setResetDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={isResetting}
              onClick={handleResetData}
              className="gap-1.5"
            >
              {isResetting ? (
                <>
                  <ArrowsClockwise className="h-3.5 w-3.5 animate-spin" />
                  Clearing Data...
                </>
              ) : (
                <>
                  <Trash className="h-3.5 w-3.5" weight="bold" />
                  Yes, Clear All & Start Afresh
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
