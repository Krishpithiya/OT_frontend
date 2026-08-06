"use client";

import { SpecimenView } from "./SpecimenView";
import { OtCaseDetailShell } from "../shared/OtCaseDetailShell";
export function SpecimensPageView() {
  return <OtCaseDetailShell title="Specimens" basePath="/ot/specimens">{(id) => <SpecimenView caseId={id} />}</OtCaseDetailShell>;
}
