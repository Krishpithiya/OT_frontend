import { ws } from "@/lib/hms/workspaceStyles";

/** Shared light-theme classes for Reception workspace */
export const rc = {
  ...ws,
  card: "rounded-xl border border-[var(--rcv-border)] bg-[var(--rcv-surface)] p-4 shadow-sm",
  btnPrimary:
    "rounded-lg bg-[var(--rcv-accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-40",
};
