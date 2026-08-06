"use client";

import { ConsentView } from "./ConsentView";
import { OtCaseDetailShell } from "../shared/OtCaseDetailShell";
export function ConsentPageView() {
  return <OtCaseDetailShell title="Consent Management" basePath="/ot/consent">{(id) => <ConsentView caseId={id} />}</OtCaseDetailShell>;
}
