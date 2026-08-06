"use client";

import { OperativeNoteView } from "@/components/ot/sections/OperativeNoteView";
import { OtCaseDetailShell } from "@/components/ot/shared/OtCaseDetailShell";

export function OperativeNotePageView() {
  return (
    <OtCaseDetailShell title="Operative Notes (AI)" basePath="/ot/operative-notes">
      {(caseId) => <OperativeNoteView caseId={caseId} />}
    </OtCaseDetailShell>
  );
}
