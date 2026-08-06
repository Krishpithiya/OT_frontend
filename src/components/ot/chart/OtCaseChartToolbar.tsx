"use client";

import { ArrowLeft, ChevronRight, Eye, EyeOff, ListFilter } from "lucide-react";
import { getCaseById } from "@/lib/ot/mockStore";
import { useOtStore } from "@/store/otStore";
import { getCaseProgressStats, getNextPendingWidget } from "@/lib/ot/otCaseWidgetStatus";
import { OtCasePhaseRail } from "./OtCasePhaseRail";

export function OtCaseChartToolbar({
  caseId,
  onBack,
  hideCompleted,
  onToggleHideCompleted,
  caseData,
}: {
  caseId: string;
  onBack: () => void;
  hideCompleted: boolean;
  onToggleHideCompleted: () => void;
  caseData?: any;
}) {
  const setExpandedWidgetId = useOtStore((s) => s.setExpandedWidgetId);
  const c = caseData || getCaseById(caseId);
  const stats = getCaseProgressStats(caseId, c);
  const next = getNextPendingWidget(caseId, c);

  const focusNext = () => {
    if (!next) return;
    setExpandedWidgetId(next);
    document.getElementById(`ot-widget-${next}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!c) return null;

  return (
    <div className="ot-case-chart-toolbar">
      <div className="ot-case-chart-toolbar-row">
        <button type="button" onClick={onBack} className="ot-case-back-btn">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">Cases</span>
        </button>

        <div className="ot-case-progress-ring" aria-label={`${stats.complete} of ${stats.total} steps complete`}>
          <svg viewBox="0 0 36 36" className="ot-case-progress-svg">
            <circle className="ot-case-progress-track" cx="18" cy="18" r="15.5" />
            <circle
              className="ot-case-progress-fill"
              cx="18"
              cy="18"
              r="15.5"
              strokeDasharray={`${stats.percent} 100`}
            />
          </svg>
          <span className="ot-case-progress-text">{stats.complete}/{stats.total}</span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-[var(--rcv-text)]">{c.patientName}</p>
          <p className="truncate text-xs text-[var(--rcv-text-muted)]">{c.surgeryName}</p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleHideCompleted}
            className={`ot-case-toolbar-btn ${hideCompleted ? "ot-case-toolbar-btn-active" : ""}`}
            title={hideCompleted ? "Show completed steps" : "Hide completed steps"}
          >
            {hideCompleted ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{hideCompleted ? "Show done" : "Focus mode"}</span>
          </button>
          {next && (
            <button type="button" onClick={focusNext} className="ot-case-next-btn">
              <ListFilter className="h-3.5 w-3.5" />
              Next step
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <OtCasePhaseRail caseId={caseId} caseData={caseData}/>
    </div>
  );
}
