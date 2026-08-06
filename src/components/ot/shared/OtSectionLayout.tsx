"use client";

import type { ReactNode } from "react";
import type { OtCase } from "@/types/ot";
import { useOtCaseSectionNav } from "./OtCaseSectionContext";
import { CaseSummaryCard } from "./CaseSummaryCard";
import { oc } from "../otStyles";

/** Full-page chrome vs compact inline body for case-chart accordions */
export function OtSectionLayout({
  title,
  caseData,
  children,
}: {
  title: string;
  caseData?: OtCase | null;
  children: ReactNode;
}) {
  const { isEmbeddedSection } = useOtCaseSectionNav();

  if (isEmbeddedSection) {
    return (
      <div className="ot-inline-module">
        <h3 className="ot-inline-module-title">{title}</h3>
        {children}
      </div>
    );
  }

  return (
    <div className={oc.pageFull}>
      {caseData && <CaseSummaryCard c={caseData} />}
      <div className={`${oc.panel} mt-4`}>
        <h2 className="mb-4 text-lg font-bold">{title}</h2>
        {children}
      </div>
    </div>
  );
}
