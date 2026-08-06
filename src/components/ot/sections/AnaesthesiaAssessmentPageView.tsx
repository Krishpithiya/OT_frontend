"use client";

import { AnaesthesiaAssessmentView } from "./AnaesthesiaAssessmentView";
import { OtCaseDetailShell } from "../shared/OtCaseDetailShell";
export function AnaesthesiaAssessmentPageView() {
  return <OtCaseDetailShell title="Anaesthesia Assessment" basePath="/ot/anaesthesia-assessment">{(id) => <AnaesthesiaAssessmentView caseId={id} />}</OtCaseDetailShell>;
}
