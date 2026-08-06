import type { OtCaseWidgetId } from "./otCaseSections";
import { OT_CASE_WIDGET_ORDER } from "./otCaseSections";
import type { OtCase, OtPhase } from "@/types/ot";
import {
  getCaseById,
  getReadinessBlockers,
  getConsents,
  getPreOpChecklist,
  getAnaesthesiaClearance,
  getAnaesthesiaRecord,
  getWhoChecklist,
  getOperativeNote,
  getRecoveryRecord,
  getCharges,
  getCaseClosureBlockers,
  getCountLogs,
  getTransports,
  getPostOpInstructions,
  getIncidents,
  getIntraOpEvents,
  getSpecimens,
  getNursingNotes,
  getIcuTransfers,
  getInstruments,
} from "./mockStore";

export type WidgetStatus = "pending" | "in_progress" | "complete" | "blocked";

export function getWidgetStatus(caseId: string, id: OtCaseWidgetId, caseData?: any): WidgetStatus {
  const c = caseData || getCaseById(caseId);
  if (!c) return "pending";

  if (c.status === "Completed" || c.phase === "Completed") return "complete";

  const p = c.progress || {};

  switch (id) {
    case "readiness": {
      if (p.consentSigned && p.pacDone) return "complete";
      return (p.consentSigned || p.pacDone || p.npoConfirmed) ? "in_progress" : "blocked";
    }
    case "consent":
      return p.consentSigned ? "complete" : "pending";
    case "anaesthesia-assessment":
      return (p.pacDone || p.anaesthesiaClearance) ? "complete" : "pending";
    case "pre-op":
      return (p.preOpReady || p.npoConfirmed) ? "complete" : "pending";
    case "transport": {
      const dbTransport = getTransports(caseId)[0];
      if (p.transportDone || dbTransport?.status === "Completed" || dbTransport?.status === "Arrived") return "complete";
      return "pending";
    }
    case "who-sign-in":
      return p.whoSignInDone ? "complete" : "pending";
    case "who-time-out":
      return p.whoTimeOutDone ? "complete" : "pending";
    case "who-sign-out":
      return p.whoSignOutDone ? "complete" : "pending";
    case "intra-op":
      return (p.intraOpDone || p.whoTimeOutDone || p.whoSignInDone) ? "complete" : "pending";
    case "anaesthesia":
      return (p.anaesthesiaDone || p.whoSignInDone) ? "complete" : "pending";
    case "nursing-notes":
      return p.nursingNotesDone ? "complete" : "pending";
    case "instruments":
      return p.instrumentsDone ? "complete" : "pending";
    case "implants":
      if (p.implantsDone || p.implantsLogged || p.implantLogged) return "complete";
      return c.implantRequired === false ? "complete" : "pending";
    case "counts":
      return p.countsDone ? "complete" : "pending";
    case "specimens":
      return p.specimensDone ? "complete" : "pending";
    case "operative-notes":
      return p.operativeNotesDone ? "complete" : "pending";
    case "recovery":
      return p.recoveryDone ? "complete" : "pending";
    case "post-op-orders":
      return p.postOpOrdersDone ? "complete" : "pending";
    case "transfer":
      return p.transferDone ? "complete" : "pending";
    case "charges":
      return p.chargesDone ? "complete" : "pending";
    case "closure":
      return (p.closureDone || c.status === "Completed") ? "complete" : "pending";
    case "incidents":
      return (p.incidentsDone || c.status === "Completed") ? "complete" : "pending";
    case "audit":
      return "complete";
    default:
      return "pending";
  }
}

/** First incomplete widget in clinical order — auto-focus target */
export function getNextPendingWidget(caseId: string, caseData?: any): OtCaseWidgetId | null {
  const order: OtCaseWidgetId[] = [
    "readiness", "consent", "anaesthesia-assessment", "pre-op", "transport",
    "who-sign-in", "instruments", "anaesthesia", "who-time-out", "intra-op",
    "counts", "specimens", "who-sign-out", "operative-notes",
    "recovery", "post-op-orders", "transfer", "charges", "closure",
  ];
  for (const id of order) {
    const s = getWidgetStatus(caseId, id, caseData);
    if (s === "pending" || s === "in_progress" || s === "blocked") return id;
  }
  return null;
}

export function widgetStatusLabel(status: WidgetStatus): string {
  const map: Record<WidgetStatus, string> = {
    pending: "Pending",
    in_progress: "In progress",
    complete: "Done",
    blocked: "Blocked",
  };
  return map[status];
}

export function getCaseProgressStats(caseId: string, caseData?: any) {
  const total = OT_CASE_WIDGET_ORDER.length;
  let complete = 0;
  let blocked = 0;
  for (const w of OT_CASE_WIDGET_ORDER) {
    const s = getWidgetStatus(caseId, w.id, caseData);
    if (s === "complete") complete += 1;
    if (s === "blocked") blocked += 1;
  }
  return { complete, total, blocked, percent: Math.round((complete / total) * 100) };
}
