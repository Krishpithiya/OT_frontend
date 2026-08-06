"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { OtPageHeader } from "../OtPageHeader";
import { oc } from "../otStyles";

// Helper to calculate readiness blockers from MongoDB progress object
function getReadinessBlockers(c: any): string[] {
  const blockers: string[] = [];
  if (!c) return blockers;
  
  const prog = c.progress || {
    consentSigned: false,
    pacDone: false,
    npoConfirmed: false,
    preOpReady: false
  };

  if (!prog.consentSigned) blockers.push("Surgical consent missing");
  if (!prog.pacDone) blockers.push("Anaesthesia clearance pending");
  if (!prog.npoConfirmed) blockers.push("Pre-op checklist incomplete");
  if (prog.preOpReady === false) blockers.push("Pre-op nursing review pending");
  
  return blockers;
}

export function ReadinessDashboardView() {
  const dateFilter = useOtStore((s) => s.dateFilter);
  const showToast = useOtStore((s) => s.showToast);

  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCases = useCallback(async () => {
    try {
      setLoading(true);
      const data = await otSchedulingService.getCasesForDate(dateFilter);
      setCases(data);
    } catch (error) {
      console.error("Failed to fetch cases for readiness:", error);
      showToast("Failed to load readiness data", "error");
    } finally {
      setLoading(false);
    }
  }, [dateFilter, showToast]);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  // Compute stats locally from database cases
  const pendingPreOp = cases.filter((c) => !c.progress?.preOpReady).length;
  const pendingAnaesthesia = cases.filter((c) => !c.progress?.pacDone).length;
  const implantCases = cases.filter((c) => c.implantRequired).length;
  const readyCases = cases.filter((c) => getReadinessBlockers(c).length === 0).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--rcv-text-muted)]" />
        <span className="ml-2 text-sm text-[var(--rcv-text-muted)]">Loading readiness...</span>
      </div>
    );
  }

  return (
    <div className={oc.pageFull}>
      <OtPageHeader title="Pre-op Readiness Dashboard" subtitle="Clearance and blocker tracking before day of surgery" />
      
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Pending Pre-op", value: pendingPreOp },
          { label: "Pending Anaesthesia", value: pendingAnaesthesia },
          { label: "Implant Cases", value: implantCases },
          { label: "Ready Cases", value: readyCases },
        ].map((k) => (
          <div key={k.label} className={oc.statCard}>
            <p className="text-2xl font-bold">{k.value}</p>
            <p className="text-xs text-[var(--rcv-text-muted)]">{k.label}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {cases.length === 0 ? (
          <div className={`${oc.panel} py-12 text-center text-sm text-[var(--rcv-text-muted)]`}>
            No cases scheduled for {dateFilter}.
          </div>
        ) : (
          cases.map((c) => {
            const blockers = getReadinessBlockers(c);
            const ready = blockers.length === 0;
            const caseId = c._id || c.caseId || c.caseNumber;
            return (
              <div key={caseId} className={oc.panel}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold">{c.patientName} <span className="text-sm font-normal text-[var(--rcv-text-muted)]">({c.uhid})</span></p>
                    <p className="text-sm">{c.surgeryName} · {c.startTime} · {c.roomName || "No Room"}</p>
                  </div>
                  {ready ? (
                    <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" /> Ready
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs font-semibold text-amber-600">
                      <AlertCircle className="h-5 w-5 text-amber-500" /> Blocked
                    </span>
                  )}
                </div>
                {!ready && (
                  <ul className="mt-2 space-y-1 text-xs text-amber-600">
                    {blockers.map((b) => <li key={b}>• {b}</li>)}
                  </ul>
                )}
                <div className="mt-3 flex gap-3 text-xs border-t border-[var(--rcv-border)] pt-2.5">
                  <Link href={`/ot/cases/${caseId}?section=pre-op`} className={oc.link}>Pre-op Checklist</Link>
                  <Link href={`/ot/cases/${caseId}?section=consent`} className={oc.link}>Consent Forms</Link>
                  <Link href={`/ot/cases/${caseId}?section=anaesthesia-assessment`} className={oc.link}>Anaesthesia Assessment</Link>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}