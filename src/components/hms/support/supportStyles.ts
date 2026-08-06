import { ws } from "@/lib/hms/workspaceStyles";

/** Shared tokens for support-module UI kit (CSSD, Canteen, CRM, BMW, Facility, HR, Quality). */
export const sp = {
  ...ws,
  pageFull: "mx-auto w-full max-w-[1600px] space-y-5",
  kpiStrip: "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5",
  kpiTile:
    "rounded-xl border border-[var(--rcv-border)] bg-[var(--rcv-surface)] p-4 shadow-sm transition hover:shadow-md",
  kpiTileAccent:
    "rounded-xl border border-[var(--rcv-accent)]/30 bg-gradient-to-br from-white to-[var(--rcv-elevated)] p-4 shadow-sm",
  kpiValue: "text-2xl font-bold tabular-nums text-[var(--rcv-accent)]",
  kpiLabel: "text-[10px] font-semibold uppercase tracking-wider text-[var(--rcv-text-muted)]",
  kpiTrend: "mt-1 text-[10px] font-medium",
  panel: "overflow-hidden rounded-xl border border-[var(--rcv-border)] bg-[var(--rcv-surface)] shadow-sm",
  panelPad: "p-4 sm:p-5",
  chip: "inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
  chipActive: "bg-[var(--rcv-accent)] text-white",
  chipInactive:
    "border border-[var(--rcv-border)] bg-white text-[var(--rcv-text-muted)] hover:border-[var(--rcv-accent)]/40 hover:bg-[var(--rcv-elevated)]",
  kanbanCol: "min-w-[160px] shrink-0 rounded-xl border border-[var(--rcv-border)] bg-[var(--rcv-surface)]",
  kanbanColHeader:
    "border-b border-[var(--rcv-border)] bg-[var(--rcv-elevated)] px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-[var(--rcv-text-muted)]",
  kanbanCard:
    "rounded-lg border border-[var(--rcv-border)] bg-white p-3 shadow-sm transition hover:border-[var(--rcv-accent)]/30 hover:shadow",
  timelineItem: "relative border-l-2 border-[var(--rcv-border)] pb-4 pl-5 last:pb-0",
  timelineDot:
    "absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-[var(--rcv-accent)] ring-2 ring-white",
  emptyState: "flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--rcv-border)] bg-[var(--rcv-elevated)]/50 px-6 py-12 text-center",
};
