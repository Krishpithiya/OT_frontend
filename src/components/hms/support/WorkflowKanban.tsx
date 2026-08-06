"use client";

import { sp } from "./supportStyles";

export interface KanbanColumn<T> {
  key: string;
  label: string;
  hint?: string;
  filter: (item: T) => boolean;
}

export function WorkflowKanban<T extends { id: string }>({
  columns,
  items,
  renderCard,
  onAdvance,
  canAdvance,
}: {
  columns: KanbanColumn<T>[];
  items: T[];
  renderCard: (item: T) => React.ReactNode;
  onAdvance?: (item: T, columnKey: string) => void;
  canAdvance?: (item: T, columnKey: string) => boolean;
}) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {columns.map((col) => {
        const cards = items.filter(col.filter);
        return (
          <div key={col.key} className={sp.kanbanCol}>
            <div className={sp.kanbanColHeader}>
              {col.label}
              <span className="ml-1 opacity-60">({cards.length})</span>
            </div>
            {col.hint ? (
              <p className="border-b border-[var(--rcv-border)] px-3 py-1 text-[9px] text-[var(--rcv-text-muted)]">
                {col.hint}
              </p>
            ) : null}
            <div className="space-y-2 p-2">
              {cards.map((item) => (
                <div key={item.id} className={sp.kanbanCard}>
                  {renderCard(item)}
                  {onAdvance && canAdvance?.(item, col.key) ? (
                    <button
                      type="button"
                      onClick={() => onAdvance(item, col.key)}
                      className="mt-2 text-[10px] font-bold text-[var(--rcv-accent)] hover:underline"
                    >
                      Advance →
                    </button>
                  ) : null}
                </div>
              ))}
              {cards.length === 0 ? (
                <p className="px-2 py-4 text-center text-[10px] text-[var(--rcv-text-muted)]">Empty</p>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
