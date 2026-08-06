"use client";

import { CasePickerLanding } from "../shared/CasePickerLanding";
import { useCaseFromParams } from "../shared/useCaseFromParams";
import { CaseSummaryCard } from "../shared/CaseSummaryCard";
import { WhoChecklistForm } from "../shared/WhoChecklistForm";
import { oc } from "../otStyles";
import type { WhoChecklistType } from "@/types/ot";

export function WhoChecklistView({ type, title }: { type: WhoChecklistType; title: string }) {
  const { caseId, caseData } = useCaseFromParams();
  if (!caseId) return <CasePickerLanding title={title} basePath={`/ot/who/${type === "SignIn" ? "sign-in" : type === "TimeOut" ? "time-out" : "sign-out"}`} />;
  if (!caseData) return <div className={oc.panel}>Case not found</div>;
  return (
    <div className={oc.pageFull}>
      <div className="mb-4"><CaseSummaryCard c={caseData} /></div>
      <div className={oc.panel}>
        <WhoChecklistForm caseId={caseId} type={type} title={title} />
      </div>
    </div>
  );
}
