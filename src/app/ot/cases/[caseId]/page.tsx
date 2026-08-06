"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { OtCaseDetailPanel } from "@/components/ot/shared/OtCaseDetailPanel";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { Loader2 } from "lucide-react";

export default function CaseChartPage() {
  const params = useParams();
  const caseId = params.caseId as string;
  const selectCase = useOtStore((s) => s.selectCase);
  const [loading, setLoading] = useState(true);
  const [exists, setExists] = useState(false);

  useEffect(() => {
    async function verifyCase() {
      try {
        const c = await otSchedulingService.getCaseById(caseId);
        if (c) {
          selectCase(caseId);
          setExists(true);
        }
      } catch (error) {
        console.error("Failed to load case data:", error);
      } finally {
        setLoading(false);
      }
    }
    verifyCase();
  }, [caseId, selectCase]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        <span className="ml-2 text-sm text-slate-500">Loading case chart…</span>
      </div>
    );
  }

  return (
    <Suspense fallback={<div className="text-sm text-slate-500">Loading case chart…</div>}>
      <OtCaseDetailPanel caseId={caseId} initialExists={exists} />
    </Suspense>
  );
}