"use client";

import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRightLeft,
  ClipboardCheck,
  ClipboardList,
  Clock,
  FileText,
  FlaskConical,
  Hash,
  HeartPulse,
  History,
  LogIn,
  LogOut,
  Package,
  PenLine,
  Receipt,
  ScanLine,
  Shield,
  Stethoscope,
  Syringe,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { getCaseBoardDetail, getOperativeNote, getIncidents, getCaseClosureBlockers } from "@/lib/ot/mockStore";
import { useOtRefresh } from "@/lib/ot/useOtData";
import { useOtStore } from "@/store/otStore";
import {
  OT_CASE_WIDGET_ORDER,
  OT_CASE_WIDGET_GROUPS,
  type OtCaseWidgetId,
} from "@/lib/ot/otCaseSections";
import { getWidgetStatus, getNextPendingWidget } from "@/lib/ot/otCaseWidgetStatus";
import { OtCaseChartPatientHero } from "./OtCaseChartPatientHero";
import { OtChartAccordionWidget } from "./OtChartAccordionWidget";
import { OtCaseWidgetPreview } from "./OtCaseWidgetPreview";
import { OtCaseExpandedSection } from "./OtCaseExpandedSection";
import type { OtCase } from "@/types/ot";

const ICONS: Record<OtCaseWidgetId, LucideIcon> = {
  readiness: ClipboardList,
  transport: Truck,
  "pre-op": ClipboardCheck,
  consent: Shield,
  "anaesthesia-assessment": Stethoscope,
  "who-sign-in": LogIn,
  "who-time-out": Clock,
  "intra-op": Activity,
  "who-sign-out": LogOut,
  anaesthesia: Syringe,
  "nursing-notes": FileText,
  counts: Hash,
  instruments: ScanLine,
  implants: Package,
  specimens: FlaskConical,
  "operative-notes": PenLine,
  recovery: HeartPulse,
  transfer: ArrowRightLeft,
  "post-op-orders": ClipboardList,
  charges: Receipt,
  closure: AlertTriangle,
  incidents: AlertTriangle,
  audit: History,
};

export function OtCaseChartSnapshot({
  caseId,
  caseData,
  hideCompleted,
  onShowAll,
}: {
  caseId: string;
  caseData: OtCase;
  hideCompleted: boolean;
  onShowAll?: () => void;
}) {
  useOtRefresh();
  const expandedWidgetId = useOtStore((s) => s.expandedWidgetId);
  const setExpandedWidgetId = useOtStore((s) => s.setExpandedWidgetId);

  let detail = getCaseBoardDetail(caseId);

  // Fallback for real database cases
  if (!detail && caseData) {
    const readinessBlockers = [];
    if (!caseData.progress?.consentSigned) readinessBlockers.push("Surgical consent missing");
    if (!caseData.progress?.pacDone) readinessBlockers.push("Anaesthesia clearance pending");
    if (!caseData.progress?.npoConfirmed) readinessBlockers.push("Pre-op checklist incomplete");

    const phase = caseData.phase;
    const isCompleted = caseData.status === "Completed";

    detail = {
      case: caseData,
      readinessBlockers: readinessBlockers,
      closureBlockers: [],
      transportStatus: (caseData.progress?.transportDone || isCompleted) ? "Completed" : null,
      cssdReady: !caseData.implantRequired,
      noteStatus: isCompleted ? "finalized" : null,
      whoSignInComplete: phase === "Sign In" || phase === "Time Out" || phase === "Sign Out" || phase === "Recovery" || phase === "Completed" || isCompleted,
      whoTimeOutComplete: phase === "Time Out" || phase === "Sign Out" || phase === "Recovery" || phase === "Completed" || isCompleted,
      whoSignOutComplete: phase === "Sign Out" || phase === "Recovery" || phase === "Completed" || isCompleted,
      countMismatch: false,
      specimenCount: isCompleted ? 1 : 0,
      incidentCount: 0,
      chargeStatus: isCompleted ? "Posted" : null,
      preOpComplete: !!(caseData.progress?.preOpReady || caseData.progress?.npoConfirmed),
      consentComplete: !!caseData.progress?.consentSigned,
      anaesthesiaClearance: caseData.progress?.pacDone ? "Cleared" : "Pending",
    };
  }

  if (!detail) {
    return <div className="ot-panel py-8 text-center text-[var(--rcv-text-muted)]">Case not found</div>;
  }

  const closureBlockers: string[] = [];
  if (caseData && caseData.status !== "Completed") {
    if (!caseData.progress?.whoSignOutDone) closureBlockers.push("Sign Out incomplete");
    if (!caseData.progress?.operativeNotesDone) closureBlockers.push("Operative note not finalized");
    if (!caseData.progress?.chargesDone) closureBlockers.push("Billing not posted");
  } else if (!caseData) {
    closureBlockers.push(...getCaseClosureBlockers(caseId));
  }
  const nextPending = getNextPendingWidget(caseId, caseData);

  const note = getOperativeNote(caseId);
  const incidents = getIncidents(caseId);

  const widgetAccent = (id: OtCaseWidgetId): "default" | "critical" | "warning" | "success" | undefined => {
    if (id === "readiness" && detail.readinessBlockers.length > 0) return "warning";
    if (id === "closure" && closureBlockers.length > 0) return "critical";
    if (id === "counts" && detail.countMismatch) return "critical";
    if (id === "incidents" && incidents?.some((i) => i.severity === "High")) return "warning";
    if (id === "operative-notes" && (note?.status === "finalized" || caseData?.progress?.operativeNotesDone)) return "success";
    return undefined;
  };

  const groupId = (group: string) => `ot-group-${group.toLowerCase().replace(/[^a-z]+/g, "-")}`;

  const toggleWidget = (id: OtCaseWidgetId) => {
    setExpandedWidgetId(expandedWidgetId === id ? null : id);
  };

  const visibleCount = OT_CASE_WIDGET_ORDER.filter((w) =>
    !hideCompleted || getWidgetStatus(caseId, w.id, caseData) !== "complete",
  ).length;

  return (
    <div className="ot-case-chart">
      <OtCaseChartPatientHero detail={detail} />

      {visibleCount === 0 && (
        <div className="ot-case-focus-empty">
          <p>All perioperative steps are complete.</p>
          {hideCompleted && onShowAll && (
            <button type="button" onClick={onShowAll} className="ot-case-next-btn">
              Show all steps
            </button>
          )}
        </div>
      )}

      {OT_CASE_WIDGET_GROUPS.map((group) => {
        const widgets = OT_CASE_WIDGET_ORDER.filter((w) => w.group === group);
        const visible = hideCompleted
          ? widgets.filter((w) => getWidgetStatus(caseId, w.id, caseData) !== "complete")
          : widgets;

        if (visible.length === 0) return null;

        const doneInGroup = widgets.filter((w) => getWidgetStatus(caseId, w.id, caseData) === "complete").length;

        return (
          <section key={group} id={groupId(group)} className="ot-case-chart-group scroll-mt-36">
            <div className="ot-case-chart-group-head">
              <h2 className="ot-case-chart-group-title">{group}</h2>
              <span className="ot-case-chart-group-meta">{doneInGroup}/{widgets.length} done</span>
            </div>

            <div className="ot-case-step-list">
              {visible.map((meta) => {
                const Icon = ICONS[meta.id];
                const status = getWidgetStatus(caseId, meta.id, caseData);
                const isOpen = expandedWidgetId === meta.id;

                return (
                  <div key={meta.id} id={`ot-widget-${meta.id}`} className="scroll-mt-40">
                    <OtChartAccordionWidget
                      icon={Icon}
                      title={meta.label}
                      subtitle={meta.subtitle}
                      step={meta.step}
                      status={status}
                      accent={widgetAccent(meta.id)}
                      isOpen={isOpen}
                      isNext={meta.id === nextPending}
                      onToggle={() => toggleWidget(meta.id)}
                      preview={
                        <OtCaseWidgetPreview
                          id={meta.id}
                          caseId={caseId}
                          caseData={caseData}
                          detail={detail}
                        />
                      }
                      inline={
                        <OtCaseExpandedSection caseId={caseId} sectionId={meta.id} caseData={caseData} />
                      }
                    />
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
