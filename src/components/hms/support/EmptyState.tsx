"use client";

import { sp } from "./supportStyles";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className={sp.emptyState}>
      <p className="font-semibold text-[var(--rcv-text)]">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-sm text-[var(--rcv-text-muted)]">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
