"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { oc } from "../otStyles";

export function CasePickerLanding({ title, basePath }: { title: string; basePath: string }) {
  const selectCase = useOtStore((s) => s.selectCase);
  const dateFilter = useOtStore((s) => s.dateFilter);
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCases = async () => {
      try {
        setLoading(true);
        const data = await otSchedulingService.getCasesForDate(dateFilter);
        setCases(data);
      } catch (err) {
        console.error("Failed to load cases for picker:", err);
      } finally {
        setLoading(false);
      }
    };
    loadCases();
  }, [dateFilter]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
        <span className="ml-2 text-xs text-slate-500">Loading cases...</span>
      </div>
    );
  }

  return (
    <div className={oc.pageFull}>
      <header className="mb-5">
        <h1 className={oc.heading}>{title}</h1>
        <p className="ot-page-subtitle">Select a case from today&apos;s schedule</p>
      </header>
      {cases.length === 0 ? (
        <div className={`${oc.panel} text-center text-[var(--rcv-text-muted)]`}>
          No cases scheduled today. <Link href="/ot/scheduling" className={oc.link}>Book a surgery</Link>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cases.map((c) => {
            const cid = c.caseId || c._id;
            return (
              <Link key={cid} href={`${basePath}/${cid}`} onClick={() => selectCase(cid)} className={`${oc.caseCard} group`}>
                <p className="relative z-[1] font-bold">{c.patientName}</p>
                <p className="relative z-[1] mt-1 text-xs ot-case-card-muted">{c.surgeryName}</p>
                <p className="relative z-[1] mt-1 text-xs ot-case-card-muted">{c.roomName} · {c.startTime}</p>
                <div className="relative z-[1] mt-3 flex justify-end">
                  <ArrowRight className="h-4 w-4 opacity-80 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

