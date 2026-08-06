"use client";

import type { ReactNode } from "react";
import { Check, ChevronDown, Lock, type LucideIcon } from "lucide-react";
import type { WidgetStatus } from "@/lib/ot/otCaseWidgetStatus";

const STATUS_LABEL: Record<WidgetStatus, string> = {
  complete: "Done",
  blocked: "Blocked",
  in_progress: "In progress",
  pending: "Pending",
};

export function OtChartAccordionWidget({
  icon: Icon,
  title,
  subtitle,
  step,
  status,
  accent,
  isOpen,
  isNext,
  onToggle,
  preview,
  inline,
}: {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  step: number;
  status: WidgetStatus;
  accent?: "default" | "critical" | "warning" | "success";
  isOpen: boolean;
  isNext?: boolean;
  onToggle: () => void;
  preview: ReactNode;
  inline: ReactNode;
}) {
  const statusClass = `ot-step-status-${status}`;
  const accentClass =
    accent === "critical" ? "ot-step-accent-critical"
      : accent === "warning" ? "ot-step-accent-warning"
      : accent === "success" ? "ot-step-accent-success"
      : "";

  return (
    <article
      className={`ot-case-step ${statusClass} ${accentClass} ${isOpen ? "ot-case-step-open" : ""} ${isNext ? "ot-case-step-next" : ""}`}
    >
      <button type="button" onClick={onToggle} className="ot-case-step-header" aria-expanded={isOpen}>
        <span className={`ot-case-step-num ${status === "complete" ? "ot-case-step-num-done" : ""}`}>
          {status === "complete" ? <Check className="h-3.5 w-3.5" aria-hidden /> : step}
        </span>

        <span className="ot-case-step-icon">
          <Icon className="h-4 w-4" aria-hidden />
        </span>

        <span className="ot-case-step-body">
          <span className="ot-case-step-title-row">
            <span className="ot-case-step-title">{title}</span>
            <span className={`ot-case-step-badge ot-case-step-badge-${status}`}>
              {status === "blocked" && <Lock className="h-2.5 w-2.5" aria-hidden />}
              {STATUS_LABEL[status]}
            </span>
            {isNext && !isOpen && (
              <span className="ot-case-step-next-pill">Up next</span>
            )}
          </span>
          {!isOpen && (
            <span className="ot-case-step-preview">
              {preview}
            </span>
          )}
          {isOpen && subtitle && (
            <span className="ot-case-step-subtitle">{subtitle}</span>
          )}
        </span>

        <ChevronDown className={`ot-case-step-chevron ${isOpen ? "ot-case-step-chevron-open" : ""}`} aria-hidden />
      </button>

      {isOpen && (
        <div className="ot-case-step-content">
          <div className="ot-inline-section">{inline}</div>
        </div>
      )}
    </article>
  );
}
