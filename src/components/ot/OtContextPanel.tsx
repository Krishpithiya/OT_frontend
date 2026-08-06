"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { otSchedulingService } from "@/services/otSchedulingService";
import { getCaseById, getCaseBoardDetails, getReadinessBlockers, getCaseClosureBlockers } from "@/lib/ot/mockStore";
import { useOtStore } from "@/store/otStore";
import { useOtRefresh } from "@/lib/ot/useOtData";
import { PHASE_SECTION, OT_CASE_WIDGET_ORDER, OT_QUICK_SECTIONS, type OtCaseWidgetId } from "@/lib/ot/otCaseSections";
import { getWidgetStatus } from "@/lib/ot/otCaseWidgetStatus";
import { oc } from "./otStyles";
import type { OtPhase } from "@/types/ot";

const PHASES: OtPhase[] = ["Pre-op", "Sign In", "Time Out", "Surgery", "Sign Out", "Recovery", "Completed"];

export function OtContextPanel() {
  useOtRefresh();
  const params = useParams();
  const open = useOtStore((s) => s.contextPanelOpen);
  const storeCaseId = useOtStore((s) => s.selectedCaseId);
  const paramCaseId = params?.caseId as string | undefined;
  const caseId = paramCaseId || storeCaseId;
  const expandedWidgetId = useOtStore((s) => s.expandedWidgetId);
  const setExpandedWidgetId = useOtStore((s) => s.setExpandedWidgetId);
  const dateFilter = useOtStore((s) => s.dateFilter);
  const toggle = useOtStore((s) => s.toggleContextPanel);

  const [liveCaseData, setLiveCaseData] = useState<any>(null);

  useEffect(() => {
    const targetCaseId = caseId;
    if (!targetCaseId) {
      setLiveCaseData(null);
      return;
    }
    let isMounted = true;
    async function load() {
      try {
        const data = await otSchedulingService.getCaseById(targetCaseId);
        if (isMounted && data) {
          setLiveCaseData(data);
        } else if (isMounted) {
          setLiveCaseData(getCaseById(targetCaseId));
        }
      } catch (err) {
        if (isMounted) setLiveCaseData(getCaseById(targetCaseId));
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, [caseId]);

  const c = liveCaseData || (caseId ? getCaseById(caseId) : null);
  const detail = caseId ? getCaseBoardDetails(dateFilter).find((d) => d.case.caseId === caseId) : null;

  const openWidget = (id: OtCaseWidgetId) => {
    if (!caseId) return;
    setExpandedWidgetId(id);
    document.getElementById(`ot-widget-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!open) {
    return (
      <button type="button" onClick={toggle} className="relative z-10 w-9 shrink-0 border-l border-[var(--rcv-border)] bg-white/80 text-xs text-[#0e3293] backdrop-blur hover:bg-blue-50" aria-label="Open case context">
        ◀
      </button>
    );
  }

  return (
    <aside className="ot-context-panel relative z-10 flex w-72 shrink-0 flex-col">
      <div className="flex items-center justify-between border-b border-[var(--rcv-border)] px-4 py-3">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#0e3293]">Case Context</span>
        <button type="button" onClick={toggle} className="rounded-lg p-1 text-[var(--rcv-text-muted)] hover:bg-[var(--rcv-elevated)]" aria-label="Close case context">▶</button>
      </div>
      <div className="rcv-scroll flex-1 overflow-y-auto p-4">
        {c && caseId ? (
          <>
            <Link href={`/ot/cases/${caseId}`} className={`${oc.panel} block border-l-4 border-l-[#0e3293] transition hover:shadow-md`}>
              <p className="text-lg font-bold">{c.patientName}</p>
              <p className="mt-1 text-xs text-[var(--rcv-text-muted)]">{c.uhid || c.caseNumber} · {c.ipdNo || c.specialty || "Elective"}</p>
              <p className="mt-2 text-sm font-medium">{c.surgeryName}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="ot-case-card-pill">{c.roomName || "OT Room"}</span>
                <span className="ot-case-card-pill">{c.startTime || "09:00"}</span>
                <span className="ot-case-card-pill">{c.status || "Scheduled"}</span>
              </div>
            </Link>

            <div className="mt-4">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-[var(--rcv-text-muted)]">Phase</p>
              <div className="ot-phase-rail">
                {PHASES.map((ph) => {
                  const idx = PHASES.indexOf(c.phase || "Pre-op");
                  const done = PHASES.indexOf(ph) <= idx;
                  const current = ph === (c.phase || "Pre-op");
                  const sectionId = PHASE_SECTION[ph];
                  return (
                    <button
                      key={ph}
                      type="button"
                      onClick={() => openWidget(sectionId)}
                      className={`ot-phase-step w-full text-left ${done ? "ot-phase-step-done" : ""} ${current ? "ot-phase-step-current" : ""} ${expandedWidgetId === sectionId ? "ring-1 ring-[#0e3293]/30" : ""}`}
                    >
                      {ph}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-[var(--rcv-text-muted)]">Quick open</p>
              <div className="flex flex-wrap gap-1.5">
                {OT_QUICK_SECTIONS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => openWidget(s.id)}
                    className={`ot-quick-section-chip ${expandedWidgetId === s.id ? "ot-quick-section-chip-active" : ""}`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {(detail?.readinessBlockers.length ?? 0) > 0 && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3">
                <p className="text-[10px] font-bold uppercase text-amber-800">Readiness blockers</p>
                <ul className="mt-2 space-y-1">
                  {getReadinessBlockers(caseId).map((b) => (
                    <li key={b} className="text-xs text-amber-900">• {b}</li>
                  ))}
                </ul>
              </div>
            )}

            {c?.status !== "Completed" && !c?.progress?.closureDone && getCaseClosureBlockers(caseId).length > 0 && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3">
                <p className="text-[10px] font-bold uppercase text-red-800">Closure blockers</p>
                <ul className="mt-2 space-y-1">
                  {getCaseClosureBlockers(caseId).map((b) => (
                    <li key={b} className="text-xs text-red-900">• {b}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-[var(--rcv-border)] bg-white/60 p-6 text-center">
            <p className="text-sm font-medium text-[var(--rcv-text)]">No case selected</p>
            <p className="mt-1 text-xs text-[var(--rcv-text-muted)]">
              Open <Link href="/ot/cases" className={oc.link}>Today&apos;s Cases</Link> and pick a patient to see all perioperative modules on one chart.
            </p>
          </div>
        )}
      </div>
      {c && caseId && (
        <div className="border-t border-[var(--rcv-border)] p-3 text-[10px] text-[var(--rcv-text-muted)]">
          {OT_CASE_WIDGET_ORDER.filter((w) => getWidgetStatus(caseId, w.id, c) !== "complete").length} steps remaining
        </div>
      )}
    </aside>
  );
}
