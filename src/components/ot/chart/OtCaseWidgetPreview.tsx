"use client";

import type { OtCaseWidgetId } from "@/lib/ot/otCaseSections";
import {
  getPreOpChecklist,
  getConsents,
  getAnaesthesiaAssessment,
  getAnaesthesiaClearance,
  getWhoChecklist,
  getIntraOpEvents,
  getOperativeNote,
  getRecoveryRecord,
  getTransports,
  getCharges,
  getCaseClosureBlockers,
} from "@/lib/ot/mockStore";
import type { OtCaseBoardDetail } from "@/lib/ot/mockStore";
import type { OtCase } from "@/types/ot";

export function OtCaseWidgetPreview({
  id,
  caseId,
  caseData,
  detail,
}: {
  id: OtCaseWidgetId;
  caseId: string;
  caseData: OtCase;
  detail: OtCaseBoardDetail;
}) {
  const preOp = getPreOpChecklist(caseId);
  const signIn = getWhoChecklist(caseId, "SignIn");
  const note = getOperativeNote(caseId);

  switch (id) {
    case "readiness":
      return detail.readinessBlockers.length === 0
        ? "All clearance checks passed"
        : `${detail.readinessBlockers.length} blocker(s) — tap to review`;
    case "consent":
      return `${getConsents(caseId).length} consent form(s) on file`;
    case "anaesthesia-assessment":
      return `ASA ${getAnaesthesiaAssessment(caseId)?.asaGrade ?? "—"} · ${getAnaesthesiaClearance(caseId)?.status ?? "Pending"}`;
    case "pre-op":
      return preOp?.blocked ? "Checklist blocked" : preOp?.completedAt ? "Checklist complete" : "Nursing verification pending";
    case "transport": {
      const t = getTransports(caseId)[0];
      return t ? `${t.status}: ${t.fromLocation} → ${t.toLocation}` : "No transport scheduled";
    }
    case "who-sign-in":
      return signIn?.completedAt ? "Sign In complete" : "Required before anaesthesia";
    case "who-time-out":
      return getWhoChecklist(caseId, "TimeOut")?.completedAt ? "Time Out complete" : "Required before incision";
    case "who-sign-out":
      return getWhoChecklist(caseId, "SignOut")?.completedAt ? "Sign Out complete" : "Required before leaving OT";
    case "intra-op":
      return `${getIntraOpEvents(caseId).length} intra-op event(s) logged`;
    case "operative-notes":
      return note?.status === "finalized" ? "Note finalized" : note ? "Draft in progress" : "Not started";
    case "recovery": {
      const rec = getRecoveryRecord(caseId);
      return rec?.disposition ? `Disposition: ${rec.disposition}` : "PACU monitoring";
    }
    case "charges":
      return getCharges(caseId)?.status === "Posted" ? "Charges posted to billing" : "Review and post charges";
    case "closure":
      return getCaseClosureBlockers(caseId).length === 0
        ? "Ready to close case"
        : `${getCaseClosureBlockers(caseId).length} closure blocker(s)`;
    default:
      return "Tap to open and document";
  }
}
