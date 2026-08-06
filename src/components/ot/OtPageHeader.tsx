import type { ReactNode } from "react";

export function OtPageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--rcv-border)] pb-4">
      <div>
        <h1 className="ot-page-title">{title}</h1>
        {subtitle && <p className="ot-page-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
