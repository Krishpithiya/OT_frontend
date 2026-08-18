"use client";

import type { ChecklistItem } from "@/types/ot";

export function ChecklistSection({
  title,
  items,
  onChange,
}: {
  title: string;
  items: ChecklistItem[];
  onChange: (id: string, answer: ChecklistItem["answer"], remarks?: string) => void;
}) {
  return (
    <div className="mb-6">
      <h3 className="mb-3 text-sm font-bold text-[var(--rcv-text)]">{title}</h3>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="rounded-lg border border-[var(--rcv-border)] bg-[var(--rcv-surface)] p-3">
            <p className="text-sm font-medium text-[var(--rcv-text)]">{item.label || (item as any).text}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {(["Yes", "No", "NA"] as const).map((ans) => (
                <button
                  key={ans}
                  type="button"
                  onClick={() => onChange(item.id, ans)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    item.answer === ans
                      ? ans === "Yes" ? "bg-green-600 text-white" : ans === "No" ? "bg-red-600 text-white" : "bg-slate-500 text-white"
                      : "bg-[var(--rcv-elevated)] text-[var(--rcv-text-muted)] hover:bg-white"
                  }`}
                >
                  {ans}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Remarks (optional)"
              value={item.remarks}
              onChange={(e) => onChange(item.id, item.answer, e.target.value)}
              className="mt-2 w-full rounded-lg border border-[var(--rcv-border)] px-2 py-1.5 text-xs"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
