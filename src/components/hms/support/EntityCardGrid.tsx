"use client";

import { sp } from "./supportStyles";

export function EntityCard({
  title,
  subtitle,
  badge,
  badgeTone = "default",
  footer,
  onClick,
  selected,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  badgeTone?: "default" | "warn" | "success" | "danger";
  footer?: React.ReactNode;
  onClick?: () => void;
  selected?: boolean;
}) {
  const badgeCls =
    badgeTone === "warn"
      ? "bg-amber-100 text-amber-800"
      : badgeTone === "success"
        ? "bg-emerald-100 text-emerald-800"
        : badgeTone === "danger"
          ? "bg-red-100 text-red-800"
          : "bg-[var(--rcv-elevated)] text-[var(--rcv-accent)]";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-xl border bg-white p-4 text-left shadow-sm transition hover:shadow-md ${
        selected ? "border-[var(--rcv-accent)] ring-2 ring-[var(--rcv-accent)]/20" : "border-[var(--rcv-border)]"
      } ${onClick ? "cursor-pointer" : "cursor-default"}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold text-[var(--rcv-text)]">{title}</p>
          {subtitle ? (
            <p className="mt-0.5 truncate text-xs text-[var(--rcv-text-muted)]">{subtitle}</p>
          ) : null}
        </div>
        {badge ? <span className={`${sp.chip} shrink-0 ${badgeCls}`}>{badge}</span> : null}
      </div>
      {footer ? <div className="mt-3 border-t border-[var(--rcv-border)] pt-2">{footer}</div> : null}
    </button>
  );
}

export function EntityCardGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{children}</div>;
}
