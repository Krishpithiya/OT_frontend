"use client";

import type { ReactNode } from "react";
import { PanelRight, PanelRightClose } from "lucide-react";
import { cn } from "@/lib/utils";

export type WorkspaceLabelTone = "blue" | "teal" | "slate";

export interface WorkspaceCompactTopBarProps {
  moduleLabel: string;
  labelTone?: WorkspaceLabelTone;
  pageTitle?: string;
  meta?: string;
  center?: ReactNode;
  actions?: ReactNode;
  accent?: string;
  className?: string;
  centerWide?: boolean;
}

const LABEL_TONE: Record<WorkspaceLabelTone, string> = {
  blue: "text-[#0e3293]",
  teal: "text-[#0e3293]",
  slate: "text-slate-500",
};

export function WorkspaceCompactTopBar({
  moduleLabel,
  labelTone = "blue",
  pageTitle,
  meta,
  center,
  actions,
  accent = "#0e3293",
  className,
  centerWide = false,
}: WorkspaceCompactTopBarProps) {
  return (
    <header
      className={cn("workspace-compact-topbar shrink-0", className)}
      style={{ borderTopColor: accent }}
    >
      <div className="flex min-h-[42px] items-center gap-2 px-3 py-1 sm:gap-3 sm:px-4 lg:px-5">
        <div className="flex min-w-0 shrink items-center gap-1.5 sm:max-w-[28%] lg:max-w-[24%]">
          <span className={cn("shrink-0 text-[10px] font-bold uppercase tracking-wider", LABEL_TONE[labelTone])}>
            {moduleLabel}
          </span>
          {pageTitle && (
            <>
              <span className="hidden text-slate-300 sm:inline">·</span>
              <span className="truncate text-xs font-semibold text-slate-900 sm:text-sm">{pageTitle}</span>
            </>
          )}
          {meta && (
            <span className="hidden truncate text-[10px] text-slate-500 lg:inline">
              <span className="text-slate-300"> · </span>
              {meta}
            </span>
          )}
        </div>

        {center && (
          <div className={cn(
            "hidden min-w-0 items-center gap-1.5 sm:flex",
            centerWide ? "flex-1 justify-center px-1" : "flex-1 justify-center",
          )}>
            {center}
          </div>
        )}

        {actions && (
          <div className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}

export function WorkspaceContextToggle({
  open,
  onToggle,
  accent = "#0e3293",
}: {
  open: boolean;
  onToggle: () => void;
  accent?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "rounded-md border p-1 transition",
        open ? "bg-blue-50" : "border-slate-200 text-slate-600 hover:bg-slate-50",
      )}
      style={open ? { borderColor: `${accent}4D`, color: accent } : undefined}
      aria-label="Toggle context panel"
    >
      {open ? <PanelRightClose className="h-3.5 w-3.5" /> : <PanelRight className="h-3.5 w-3.5" />}
    </button>
  );
}
