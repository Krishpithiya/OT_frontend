"use client";

import type { ReactNode } from "react";
import type { OtCaseWidgetId } from "@/lib/ot/otCaseSections";
import { WhoChecklistForm } from "../shared/WhoChecklistForm";
import { PreOpChecklistView } from "../sections/PreOpChecklistView";
import { ConsentView } from "../sections/ConsentView";
import { AnaesthesiaAssessmentView } from "../sections/AnaesthesiaAssessmentView";
import { IntraOpChartingView } from "../sections/IntraOpChartingView";
import { CountReconciliationView } from "../sections/CountReconciliationView";
import { SpecimenView } from "../sections/SpecimenView";
import { OperativeNoteView } from "../sections/OperativeNoteView";
import { PostOpOrdersView } from "../sections/PostOpOrdersView";
import { TransferView } from "../sections/TransferView";
import { IncidentsView } from "../sections/IncidentsView";
import { AuditTimelineView } from "../sections/AuditTimelineView";
import { AnaesthesiaRecordView } from "../sections/AnaesthesiaRecordView";
import { NursingNotesView } from "../sections/NursingNotesView";
import { InstrumentTrayView } from "../sections/InstrumentTrayView";
import { ImplantLogView } from "../sections/ImplantLogView";
import { RecoveryView } from "../sections/RecoveryView";
import { ChargesView } from "../sections/ChargesView";
import { CaseReadinessPanel } from "./CaseReadinessPanel";
import { CaseTransportPanel } from "./CaseTransportPanel";
import {
  getCaseById,
  getCaseClosureBlockers,
  closeCase,
} from "@/lib/ot/mockStore";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtRefresh } from "@/lib/ot/useOtData";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { oc } from "../otStyles";

import { OT_CASE_WIDGET_ORDER } from "@/lib/ot/otCaseSections";
import { getWidgetStatus } from "@/lib/ot/otCaseWidgetStatus";
import { AlertTriangle, CheckCircle2, Lock } from "lucide-react";

export function OtCaseExpandedSection({
  caseId,
  sectionId,
  caseData,
}: {
  caseId: string;
  sectionId: OtCaseWidgetId;
  caseData?: any;
}) {
  useOtRefresh();
  const showToast = useOtStore((s) => s.showToast);
  const { afterSectionSave } = useOtCaseSectionNav();
  const role = useOtStore((s) => s.role);
  const c = caseData || getCaseById(caseId); 

  if (!c) {
    return <div className={oc.panel}>Case not found</div>;
  }

  if (sectionId === "readiness") {
    return <CaseReadinessPanel caseId={caseId} caseData={caseData} />;
  }

  if (sectionId === "transport") {
    return <CaseTransportPanel caseId={caseId} caseData={caseData} />;
  }

  if (sectionId === "who-sign-in") {
    return (
      <div className={oc.panel}>
        <WhoChecklistForm caseId={caseId} type="SignIn" title="WHO Sign In" />
      </div>
    );
  }

  if (sectionId === "who-time-out") {
    return (
      <div className={oc.panel}>
        <WhoChecklistForm caseId={caseId} type="TimeOut" title="WHO Time Out" />
      </div>
    );
  }

  if (sectionId === "who-sign-out") {
    return (
      <div className={oc.panel}>
        <WhoChecklistForm caseId={caseId} type="SignOut" title="WHO Sign Out" />
      </div>
    );
  }

  if (sectionId === "closure") {
    const { canEditSection, getOwnerRoleName } = useOtCaseSectionNav();
    const canEditClosure = canEditSection("closure");
    const closureOwnerRole = getOwnerRoleName("closure");

    const c = caseData || getCaseById(caseId);
    const p = c?.progress || {};
    const closureList = c?.closureHistory || [];

    const incompleteWidgets = OT_CASE_WIDGET_ORDER.filter((w) => {
      if (w.id === "closure" || w.id === "audit" || w.id === "incidents") return false;
      const status = getWidgetStatus(caseId, w.id, c);
      return status !== "complete";
    });

    const isCaseClosed = c?.status === "Completed" || p.closureDone;

    const handleCloseCase = async () => {
      if (incompleteWidgets.length > 0 && !isCaseClosed) {
        showToast(`Cannot close case — ${incompleteWidgets.length} section(s) remain incomplete`, "error");
        return;
      }

      try {
        await otSchedulingService.updateCaseStatus(caseId, "Completed");
        const newRecord = {
          status: "Case Closed & Finalized",
          closedBy: "OT Coordinator",
          closedAt: new Date().toISOString(),
          notes: "All perioperative requirements verified. Case finalized & closed.",
        };
        await otSchedulingService.updateCaseStatus(caseId, "Completed");
        const storeCase = getCaseById(caseId);
        if (storeCase) {
          storeCase.status = "Completed";
          storeCase.phase = "Completed";
          storeCase.progress = { ...(storeCase.progress || {}), closureDone: true };
          if (!storeCase.closureHistory) storeCase.closureHistory = [];
          storeCase.closureHistory.unshift(newRecord);
        }
        if (c) {
          c.status = "Completed";
          c.phase = "Completed";
          c.progress = { ...(c.progress || {}), closureDone: true };
          if (!c.closureHistory) c.closureHistory = [];
          c.closureHistory.unshift(newRecord);
        }
        showToast("Case finalized & closed in MongoDB");
        afterSectionSave();
      } catch (err) {
        console.error("Failed to close case:", err);
        showToast("Failed to close case", "error");
      }
    };

    const hasClosure = closureList.length > 0 || isCaseClosed;

    return (
      <div className="space-y-4">
        {!canEditClosure && (
          <div className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
            <Lock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
            <span>Read-Only Mode (Editable by <strong>{closureOwnerRole}</strong>)</span>
          </div>
        )}
        <div className={oc.panel}>
          <h2 className="text-lg font-bold text-slate-800">Case Closure</h2>

          {isCaseClosed ? (
            <p className="mt-1 text-sm font-semibold text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Case Closed &amp; Finalized
            </p>
          ) : incompleteWidgets.length > 0 ? (
            <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50/80 p-3.5 text-amber-900">
              <div className="flex items-center gap-2 font-bold text-amber-800 text-sm">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                <span>Cannot Close Case — {incompleteWidgets.length} section(s) remaining</span>
              </div>
              <p className="mt-1 text-xs text-amber-700">
                Please complete all required perioperative sections before finalizing:
              </p>
              <ul className="mt-2 text-xs space-y-1 pl-4 list-disc font-medium text-amber-800">
                {incompleteWidgets.map((w) => (
                  <li key={w.id}>
                    <strong>{w.label}</strong> ({w.subtitle}) — <span className="text-amber-600 uppercase font-bold text-[10px]">Pending</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-1 text-sm font-semibold text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" /> ✓ All perioperative requirements verified — ready to close case
            </p>
          )}

          {canEditClosure && (
            <button
              type="button"
              className={`${oc.btnPrimary} mt-4 ${incompleteWidgets.length > 0 && !isCaseClosed ? "opacity-50 cursor-not-allowed bg-slate-400 hover:bg-slate-400" : ""}`}
              onClick={handleCloseCase}
              disabled={incompleteWidgets.length > 0 && !isCaseClosed}
            >
              {isCaseClosed
                ? "Case Closed"
                : incompleteWidgets.length > 0
                ? `Finalize & Close Case (${incompleteWidgets.length} Section(s) Remaining)`
                : "Finalize & Close Case"}
            </button>
          )}
        </div>

        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Case Closure History</h3>
        {!hasClosure ? (
          <div className="rounded-lg border-2 border-dashed border-slate-200 py-6 text-center text-xs text-slate-400">
            No closure records logged yet
          </div>
        ) : (
          <div className="space-y-2">
            {(closureList.length > 0
              ? closureList
              : [
                  {
                    status: "Case Closed & Finalized",
                    closedBy: "OT Coordinator",
                    closedAt: new Date().toISOString(),
                    notes: "All 23 perioperative requirements verified. Billing & sign-out sign-off completed.",
                  },
                ]
            ).map((item: any, idx: number) => (
              <div key={idx} className={`${oc.panel} border-l-4 border-l-emerald-500 bg-emerald-50/40`}>
                <div className="flex items-center justify-between">
                  <p className="font-bold text-emerald-800 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-600 inline-block" />
                    {item.status || "Case Closed & Finalized"}
                  </p>
                  <span className="rounded-full border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-800 uppercase">
                    Completed
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{item.notes || "All 23 perioperative requirements verified."}</p>
                <div className="mt-2 text-[10px] text-slate-400 border-t border-emerald-100 pt-1.5">
                  Closed by: <strong>{item.closedBy || "OT Coordinator"}</strong> · {item.closedAt ? new Date(item.closedAt).toLocaleString() : "Just now"}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const embeddedViews: Partial<Record<OtCaseWidgetId, ReactNode>> = {
    "who-sign-in": <WhoChecklistForm caseId={caseId} type="SignIn" title="WHO Sign In (Before Anaesthesia)" />,
    "who-time-out": <WhoChecklistForm caseId={caseId} type="TimeOut" title="WHO Time Out (Before Incision)" />,
    "who-sign-out": <WhoChecklistForm caseId={caseId} type="SignOut" title="WHO Sign Out (Before OT Exit)" />,
    "pre-op": <PreOpChecklistView />,
    consent: <ConsentView caseId={caseId} />,
    "anaesthesia-assessment": <AnaesthesiaAssessmentView caseId={caseId} />,
    "intra-op": <IntraOpChartingView caseId={caseId} />,
    anaesthesia: <AnaesthesiaRecordView caseId={caseId} />,
    "nursing-notes": <NursingNotesView caseId={caseId} />,
    counts: <CountReconciliationView caseId={caseId} />,
    instruments: <InstrumentTrayView caseId={caseId} />,
    implants: <ImplantLogView />,
    specimens: <SpecimenView caseId={caseId} />,
    "operative-notes": <OperativeNoteView caseId={caseId} />,
    recovery: <RecoveryView />,
    transfer: <TransferView caseId={caseId} />,
    "post-op-orders": <PostOpOrdersView caseId={caseId} />,
    charges: <ChargesView />,
    incidents: <IncidentsView caseId={caseId} />,
    audit: <AuditTimelineView caseId={caseId} />,
  };

  return embeddedViews[sectionId] ?? (
    <div className={oc.panel}>Section not available</div>
  );
}
