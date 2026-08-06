"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { getCaseById } from "@/lib/ot/mockStore";
import { isValidCaseWidget } from "@/lib/ot/otCaseSections";
import { getNextPendingWidget } from "@/lib/ot/otCaseWidgetStatus";
import { OtCaseChartSnapshot } from "../chart/OtCaseChartSnapshot";
import { OtCaseChartToolbar } from "../chart/OtCaseChartToolbar";
import { OtCaseSectionProvider } from "./OtCaseSectionContext";
import { oc } from "../otStyles";
import { Loader2 } from "lucide-react";

export function OtCaseDetailPanel({ caseId, initialExists }: { caseId: string; initialExists?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectCase = useOtStore((s) => s.selectCase);
  const setExpandedWidgetId = useOtStore((s) => s.setExpandedWidgetId);
  const setDateFilter = useOtStore((s) => s.setDateFilter);
  
  const [caseData, setCaseData] = useState<any>(null);
  const [loading, setLoading] = useState(!initialExists);
  const initialFocusDone = useRef(false);
  const prevCaseId = useRef(caseId);
  const [hideCompleted, setHideCompleted] = useState(false);

  useEffect(() => {
    async function loadCaseData() {
      try {
        setLoading(true);
        const data = await otSchedulingService.getCaseById(caseId);
        setCaseData(data);
        if (data?.surgeryDate) setDateFilter(data.surgeryDate);
      } catch (error) {
        console.error("Failed to load case detail:", error);
      } finally {
        setLoading(false);
      }
    }
    loadCaseData();
  }, [caseId, setDateFilter]);

  const goBack = () => {
    selectCase(null);
    setExpandedWidgetId(null);
    initialFocusDone.current = false;
    router.push("/ot/cases");
  };

  const refreshCaseData = useCallback(async () => {
    try {
      const data = await otSchedulingService.getCaseById(caseId);
      if (data) {
        setCaseData(data);
        const storeCase = getCaseById(caseId);
        if (storeCase && data.progress) {
          storeCase.progress = { ...(storeCase.progress || {}), ...data.progress };
          if (data.status) storeCase.status = data.status;
        }
      }
    } catch (err) {
      console.error("Failed to refresh case data live:", err);
    }
  }, [caseId]);

  const afterSave = useCallback(async () => {
    await refreshCaseData();
    const next = getNextPendingWidget(caseId);
    setExpandedWidgetId(next);
    if (next) {
      requestAnimationFrame(() => {
        document.getElementById(`ot-widget-${next}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [caseId, setExpandedWidgetId, refreshCaseData]);

  useEffect(() => {
    if (prevCaseId.current !== caseId) {
      prevCaseId.current = caseId;
      initialFocusDone.current = false;
    }
    if (initialFocusDone.current || !caseData) return;

    const raw = searchParams.get("section") ?? searchParams.get("tab");
    if (raw && isValidCaseWidget(raw)) {
      setExpandedWidgetId(raw);
      router.replace(`/ot/cases/${caseId}`, { scroll: false });
    } else {
      const next = getNextPendingWidget(caseId);
      if (next) setExpandedWidgetId(next);
    }
    initialFocusDone.current = true;
  }, [caseId, caseData, router, searchParams, setExpandedWidgetId]);

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className={`${oc.pageFull} ${oc.panel} py-8 text-center text-[var(--rcv-text-muted)]`}>
        Case not found.{" "}
        <Link href="/ot/cases" className={oc.link}>Back to today&apos;s cases</Link>
      </div>
    );
  }

  return (
    <OtCaseSectionProvider caseId={caseId} onAfterSave={afterSave}>
      <div className={`${oc.pageFull} ot-case-chart-page`}>
        <OtCaseChartToolbar
          caseId={caseId}
          onBack={goBack}
          hideCompleted={hideCompleted}
          onToggleHideCompleted={() => setHideCompleted((v) => !v)}
          caseData={caseData}
        />

        <OtCaseChartSnapshot
          caseId={caseId}
          caseData={caseData}
          hideCompleted={hideCompleted}
          onShowAll={() => setHideCompleted(false)}
        />
      </div>
    </OtCaseSectionProvider>
  );
}