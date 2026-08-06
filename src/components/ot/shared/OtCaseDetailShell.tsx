"use client";

import type { ReactNode } from "react";
import { useCaseFromParams } from "../shared/useCaseFromParams";
import { CasePickerLanding } from "../shared/CasePickerLanding";
import { CaseSummaryCard } from "../shared/CaseSummaryCard";
import { oc } from "../otStyles";

export function OtCaseDetailShell({
  title,
  basePath,
  children,
}: {
  title: string;
  basePath: string;
  children: (caseId: string) => ReactNode;
}) {
  const { caseId, caseData } = useCaseFromParams();
  if (!caseId) return <CasePickerLanding title={title} basePath={basePath} />;
  if (!caseData) return <div className={oc.panel}>Case not found</div>;
  return (
    <div className={oc.pageFull}>
      <CaseSummaryCard c={caseData} />
      <div className={`${oc.panel} mt-4`}>{children(caseId)}</div>
    </div>
  );
}
