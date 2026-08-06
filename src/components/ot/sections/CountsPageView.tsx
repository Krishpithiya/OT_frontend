"use client";

import { CountReconciliationView } from "./CountReconciliationView";
import { OtCaseDetailShell } from "../shared/OtCaseDetailShell";
export function CountsPageView() {
  return <OtCaseDetailShell title="Count Reconciliation" basePath="/ot/counts">{(id) => <CountReconciliationView caseId={id} />}</OtCaseDetailShell>;
}
