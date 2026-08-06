"use client";

import { sp } from "./supportStyles";

export interface TimelineEvent {
  id: string;
  at: string;
  title: string;
  detail?: string;
  status?: "done" | "current" | "pending" | "failed";
}

const STATUS_DOT: Record<string, string> = {
  done: "bg-emerald-500",
  current: "bg-[var(--rcv-accent)]",
  pending: "bg-slate-300",
  failed: "bg-red-500",
};

export function AuditTimeline({ events }: { events: TimelineEvent[] }) {
  return (
    <div className="space-y-0">
      {events.map((ev) => (
        <div key={ev.id} className={sp.timelineItem}>
          <span
            className={`${sp.timelineDot} ${STATUS_DOT[ev.status ?? "done"]}`}
            aria-hidden
          />
          <p className="text-[10px] font-medium uppercase tracking-wide text-[var(--rcv-text-muted)]">
            {ev.at}
          </p>
          <p className="font-semibold text-[var(--rcv-text)]">{ev.title}</p>
          {ev.detail ? (
            <p className="mt-0.5 text-sm text-[var(--rcv-text-muted)]">{ev.detail}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}
