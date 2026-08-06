"use client";

import { sp } from "./supportStyles";

export interface ComplianceChapter {
  id: string;
  label: string;
  score: number;
  maxScore?: number;
  items?: { label: string; done: boolean }[];
}

export function ComplianceScorecard({
  title,
  chapters,
  overallScore,
}: {
  title: string;
  chapters: ComplianceChapter[];
  overallScore: number;
}) {
  return (
    <div className={sp.panel}>
      <div className={`${sp.panelHeader} flex items-center justify-between`}>
        <div>
          <p className={sp.panelTitle}>{title}</p>
          <p className={sp.panelDesc}>{chapters.length} chapters tracked</p>
        </div>
        <div className="flex h-14 w-14 flex-col items-center justify-center rounded-full border-4 border-[var(--rcv-accent)] bg-[var(--rcv-elevated)]">
          <span className="text-lg font-bold text-[var(--rcv-accent)]">{overallScore}%</span>
        </div>
      </div>
      <div className="divide-y divide-[var(--rcv-border)]">
        {chapters.map((ch) => {
          const max = ch.maxScore ?? 100;
          const pct = Math.round((ch.score / max) * 100);
          return (
            <details key={ch.id} className="group">
              <summary className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-[var(--rcv-elevated)]">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--rcv-elevated)]">
                  <div
                    className="h-full rounded-full bg-[var(--rcv-accent)] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-10 text-right text-xs font-bold tabular-nums text-[var(--rcv-accent)]">
                  {pct}%
                </span>
                <span className="min-w-[120px] text-sm font-medium text-[var(--rcv-text)]">
                  {ch.label}
                </span>
              </summary>
              {ch.items?.length ? (
                <ul className="space-y-1 px-4 pb-3 pl-8">
                  {ch.items.map((item) => (
                    <li
                      key={item.label}
                      className={`text-xs ${item.done ? "text-emerald-700" : "text-[var(--rcv-text-muted)]"}`}
                    >
                      {item.done ? "✓" : "○"} {item.label}
                    </li>
                  ))}
                </ul>
              ) : null}
            </details>
          );
        })}
      </div>
    </div>
  );
}
