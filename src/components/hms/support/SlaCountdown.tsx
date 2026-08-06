"use client";

import { useEffect, useState } from "react";

export type SlaLevel = "ok" | "warn" | "critical" | "expired";

export function getSlaLevel(deadlineIso: string): { level: SlaLevel; hoursLeft: number; label: string } {
  const ms = new Date(deadlineIso).getTime() - Date.now();
  const hoursLeft = ms / 3_600_000;
  if (hoursLeft <= 0) return { level: "expired", hoursLeft: 0, label: "Expired" };
  if (hoursLeft <= 8) return { level: "critical", hoursLeft, label: `${Math.floor(hoursLeft)}h left` };
  if (hoursLeft <= 24) return { level: "warn", hoursLeft, label: `${Math.floor(hoursLeft)}h left` };
  return { level: "ok", hoursLeft, label: `${Math.floor(hoursLeft)}h left` };
}

const RING: Record<SlaLevel, string> = {
  ok: "border-emerald-500 text-emerald-700 bg-emerald-50",
  warn: "border-amber-500 text-amber-700 bg-amber-50",
  critical: "border-red-500 text-red-700 bg-red-50 animate-pulse",
  expired: "border-red-700 text-red-800 bg-red-100",
};

export function SlaCountdown({
  deadlineIso,
  title,
  subtitle,
  size = "md",
}: {
  deadlineIso: string;
  title: string;
  subtitle?: string;
  size?: "sm" | "md" | "lg";
}) {
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  const { level, label } = getSlaLevel(deadlineIso);
  const dim = size === "lg" ? "h-20 w-20 text-sm" : size === "sm" ? "h-12 w-12 text-[9px]" : "h-16 w-16 text-xs";

  return (
    <div className="flex items-center gap-3 rounded-xl border border-[var(--rcv-border)] bg-white p-3 shadow-sm">
      <div
        className={`flex shrink-0 flex-col items-center justify-center rounded-full border-4 font-bold ${RING[level]} ${dim}`}
      >
        {label}
      </div>
      <div className="min-w-0">
        <p className="truncate font-semibold text-[var(--rcv-text)]">{title}</p>
        {subtitle ? <p className="text-xs text-[var(--rcv-text-muted)]">{subtitle}</p> : null}
      </div>
    </div>
  );
}
