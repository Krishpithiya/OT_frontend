"use client";

import type { ReactNode } from "react";
import type { OtCase } from "@/types/ot";
import { useOtCaseSectionNav } from "./OtCaseSectionContext";
import { CaseSummaryCard } from "./CaseSummaryCard";
import { oc } from "../otStyles";
import { Lock } from "lucide-react";

/** Full-page chrome vs compact inline body for case-chart accordions */
export function OtSectionLayout({
  title,
  caseData,
  isReadOnly,
  ownerRole,
  children,
}: {
  title: string;
  caseData?: OtCase | null;
  isReadOnly?: boolean;
  ownerRole?: string;
  children: ReactNode;
}) {
  const { isEmbeddedSection } = useOtCaseSectionNav();

  if (isEmbeddedSection) {
    return (
      <div className="ot-inline-module">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="ot-inline-module-title">{title}</h3>
          {isReadOnly && (
            <div className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 shadow-2xs">
              <Lock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              <span>Read-Only Mode (Editable by <strong>{ownerRole || "Assigned Role"}</strong>)</span>
            </div>
          )}
        </div>
        {children}
      </div>
    );
  }

  return (
    <div className={oc.pageFull}>
      {caseData && <CaseSummaryCard c={caseData} />}
      <div className={`${oc.panel} mt-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-lg font-bold">{title}</h2>
          {isReadOnly && (
            <div className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 shadow-2xs">
              <Lock className="h-4 w-4 text-amber-600 shrink-0" />
              <span>Read-Only Mode (Editable by <strong>{ownerRole || "Assigned Role"}</strong>)</span>
            </div>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
