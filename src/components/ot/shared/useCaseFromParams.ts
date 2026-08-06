"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";
import { getCaseById } from "@/lib/ot/mockStore";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "./OtCaseSectionContext";
import type { OtCase } from "@/types/ot";

export function useCaseFromParams(): { caseId: string | null; caseData: OtCase | null } {
  const params = useParams();
  const { caseId: ctxCaseId } = useOtCaseSectionNav();
  const selectedCaseId = useOtStore((s) => s.selectedCaseId);
  const selectCase = useOtStore((s) => s.selectCase);

  const paramCaseId = typeof params.caseId === "string" ? params.caseId : null;
  const caseId = paramCaseId ?? ctxCaseId ?? selectedCaseId;
  const caseData = caseId ? getCaseById(caseId) ?? null : null;

  useEffect(() => {
    if (caseId) selectCase(caseId);
  }, [caseId, selectCase]);

  return { caseId, caseData };
}
