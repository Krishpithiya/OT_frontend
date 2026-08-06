/**
 * Shared light clinical workspace tokens.
 * Used inside *-workspace shells where --rcv-* CSS variables are defined.
 */
export const ws = {
  page: "space-y-6",
  pageFull: "mx-auto w-full max-w-[1600px] space-y-6",
  pageHeader:
    "flex flex-wrap items-start justify-between gap-4 border-b border-[var(--rcv-border)] pb-5",
  heading: "text-2xl font-bold tracking-tight text-[var(--rcv-text)]",
  subheading: "text-sm font-semibold text-[var(--rcv-text)]",
  label: "text-xs font-medium text-[var(--rcv-text-muted)]",
  muted: "text-sm text-[var(--rcv-text-muted)]",
  card: "rounded-xl border border-[var(--rcv-border)] bg-[var(--rcv-surface)] p-4 shadow-sm sm:p-5",
  cardMuted: "rounded-xl border border-[var(--rcv-border)] bg-[var(--rcv-elevated)] p-4 sm:p-5",
  panel:
    "overflow-hidden rounded-xl border border-[var(--rcv-border)] bg-[var(--rcv-surface)] shadow-sm",
  panelHeader: "border-b border-[var(--rcv-border)] bg-[var(--rcv-elevated)] px-5 py-4",
  panelTitle: "text-sm font-bold text-[var(--rcv-text)]",
  panelDesc: "mt-0.5 text-xs text-[var(--rcv-text-muted)]",
  statStrip: "grid grid-cols-2 gap-3 sm:grid-cols-4",
  statCard:
    "rounded-xl border border-[var(--rcv-border)] bg-[var(--rcv-surface)] p-4 shadow-sm",
  input:
    "w-full rounded-lg border border-[var(--rcv-border)] bg-white px-3 py-2.5 text-sm text-[var(--rcv-text)] placeholder:text-[var(--rcv-text-muted)] focus:border-[var(--rcv-accent)] focus:outline-none focus:ring-2 focus:ring-blue-500/20",
  select:
    "w-full rounded-lg border border-[var(--rcv-border)] bg-white px-3 py-2.5 text-sm text-[var(--rcv-text)] focus:border-[var(--rcv-accent)] focus:outline-none focus:ring-2 focus:ring-blue-500/20",
  btnPrimary:
    "inline-flex items-center justify-center rounded-lg bg-[var(--rcv-accent)] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 disabled:opacity-40",
  btnSecondary:
    "inline-flex items-center justify-center rounded-lg border border-[var(--rcv-border)] bg-white px-4 py-2 text-sm font-medium text-[var(--rcv-text)] shadow-sm hover:bg-[var(--rcv-elevated)]",
  btnGhost:
    "rounded-lg px-3 py-1.5 text-xs font-semibold text-[var(--rcv-accent)] hover:bg-[var(--rcv-elevated)]",
  btnDanger:
    "inline-flex items-center justify-center rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700",
  table: "w-full text-sm text-[var(--rcv-text)]",
  tableHead:
    "bg-[var(--rcv-elevated)] text-left text-[10px] font-semibold uppercase tracking-wide text-[var(--rcv-text-muted)]",
  tableRow: "border-t border-[var(--rcv-border)] hover:bg-[var(--rcv-elevated)]",
  dataTable: "w-full text-left text-sm text-[var(--rcv-text)]",
  dataRow: "border-t border-[var(--rcv-border)] transition hover:bg-[var(--rcv-elevated)]",
  tabActive: "rounded-lg bg-[var(--rcv-accent)] px-4 py-2 text-sm font-medium text-white shadow-sm",
  tabInactive:
    "rounded-lg bg-[var(--rcv-elevated)] px-4 py-2 text-sm font-medium text-[var(--rcv-text-muted)] hover:bg-white",
  accent: "text-[var(--rcv-accent)]",
  accentBg: "bg-blue-50",
  scroll: "rcv-scroll overflow-y-auto overflow-x-auto",
  chip: "inline-flex rounded-full px-2 py-0.5 text-xs font-semibold",
  kpi: "rounded-xl border border-[var(--rcv-border)] bg-[var(--rcv-surface)] p-4 shadow-sm",
  kpiValue: "text-2xl font-bold text-[var(--rcv-accent)]",
  kpiLabel: "text-xs font-medium uppercase text-[var(--rcv-text-muted)]",
  th: "border-b border-[var(--rcv-border)] px-3 py-2 text-xs font-bold uppercase text-[var(--rcv-text-muted)]",
  td: "border-b border-[var(--rcv-border)] px-3 py-2 text-[var(--rcv-text)]",
  /** Support-module shared patterns */
  pipelineRail: "flex flex-wrap gap-1 rounded-xl border border-[var(--rcv-border)] bg-[var(--rcv-surface)] p-2",
  pipelineStep:
    "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-semibold text-[var(--rcv-text-muted)] transition",
  pipelineStepDone: "bg-emerald-50 text-emerald-800",
  pipelineStepCurrent: "bg-[var(--rcv-accent)] text-white shadow-sm",
  pipelineStepPending: "opacity-60",
  navBadge:
    "ml-auto rounded-full bg-[var(--rcv-accent)] px-1.5 py-0.5 text-[9px] font-bold text-white",
  navBadgeWarn: "ml-auto rounded-full bg-amber-500 px-1.5 py-0.5 text-[9px] font-bold text-white",
};
