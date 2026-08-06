"use client";

import { IntraOpChartingView } from "./IntraOpChartingView";
import { OtCaseDetailShell } from "../shared/OtCaseDetailShell";
export function IntraOpPageView() {
  return <OtCaseDetailShell title="Intra-op Charting" basePath="/ot/intra-op">{(id) => <IntraOpChartingView caseId={id} />}</OtCaseDetailShell>;
}
