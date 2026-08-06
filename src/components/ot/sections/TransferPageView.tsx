"use client";

import { TransferView } from "./TransferView";
import { OtCaseDetailShell } from "../shared/OtCaseDetailShell";
export function TransferPageView() {
  return <OtCaseDetailShell title="ICU / Ward Transfer" basePath="/ot/transfer">{(id) => <TransferView caseId={id} />}</OtCaseDetailShell>;
}
