"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function WorkspacePageHeader({
  moduleName,
  moduleHref,
  title,
  subtitle,
  badge,
  actions,
}: {
  moduleName: string;
  moduleHref: string;
  title: string;
  subtitle?: string;
  badge?: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="rounded-2xl border border-[var(--rcv-border)] bg-gradient-to-r from-white via-white to-[var(--rcv-elevated)] px-5 py-4 shadow-sm sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <nav className="mb-2 flex flex-wrap items-center gap-1 text-xs text-[var(--rcv-text-muted)]">
            <Link href="/launcher" className="transition hover:text-[var(--rcv-accent)]">
              Launcher
            </Link>
            <ChevronRight className="h-3 w-3 opacity-40" />
            <Link href={moduleHref} className="transition hover:text-[var(--rcv-accent)]">
              {moduleName}
            </Link>
            <ChevronRight className="h-3 w-3 opacity-40" />
            <span className="font-medium text-[var(--rcv-text)]">{title}</span>
          </nav>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-bold tracking-tight text-[var(--rcv-text)] sm:text-2xl">
              {title}
            </h1>
            {badge ? (
              <span className="rounded-full border border-[var(--rcv-accent)]/20 bg-[var(--rcv-elevated)] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--rcv-accent)]">
                {badge}
              </span>
            ) : null}
          </div>
          {subtitle ? (
            <p className="mt-1 text-sm leading-relaxed text-[var(--rcv-text-muted)]">{subtitle}</p>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-start gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}
