"use client";

import Link from "next/link";
import { ArrowRight, AlertTriangle } from "lucide-react";
import type { OtCaseBoardDetail } from "@/lib/ot/mockStore";
import { specialtyClass } from "../otStyles";

function statusBadgeClass(status: string) {
  const map: Record<string, string> = {
    Scheduled: "bg-blue-50 text-[#0e3293] ring-blue-200",
    Waiting: "bg-slate-50 text-slate-700 ring-slate-200",
    "Prep in Progress": "bg-amber-50 text-amber-800 ring-amber-200",
    "In OT": "bg-indigo-50 text-indigo-800 ring-indigo-200",
    Closing: "bg-purple-50 text-purple-800 ring-purple-200",
    "In Recovery": "bg-teal-50 text-teal-800 ring-teal-200",
    Completed: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    Delayed: "bg-orange-50 text-orange-800 ring-orange-200",
    Cancelled: "bg-slate-50 text-slate-500 ring-slate-200",
    Emergency: "bg-red-50 text-red-700 ring-red-200",
  };
  return map[status] ?? "bg-slate-50 text-slate-700 ring-slate-200";
}

export function OtCaseBedCard({
  detail,
  onSelect,
  href,
}: {
  detail: OtCaseBoardDetail;
  onSelect?: () => void;
  href?: string;
}) {
  const { case: c } = detail;
  const isEmergency = c.category === "Emergency" || c.status === "Emergency";
  const hasBlockers = detail.readinessBlockers.length > 0 || detail.closureBlockers.length > 0;
  const targetHref = href ?? `/ot/cases/${c.caseId}`;

  return (
    <Link
      href={targetHref}
      onClick={onSelect}
      className={`ot-case-card group flex h-full flex-col ${hasBlockers ? "ring-2 ring-amber-200" : ""}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-[#0e3293] px-2 py-0.5 text-xs font-bold text-white">
              {c.roomName}
            </span>
            <span className="text-[11px] font-medium text-[var(--rcv-text-muted)]">
              {c.startTime}–{c.endTime}
            </span>
          </div>
          <p className="mt-2 text-sm font-bold leading-snug text-[var(--rcv-text)] group-hover:text-[#0e3293]">
            {c.patientName}
          </p>
          <p className="mt-0.5 line-clamp-1 text-xs font-medium text-[var(--rcv-text-muted)]">
            {c.surgeryName}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${statusBadgeClass(c.status)}`}>
          {c.status}
        </span>
      </div>

      <dl className="icu-bed-card-vitals mt-3">
        <div>
          <dt>Phase</dt>
          <dd>{c.phase}</dd>
        </div>
        <div>
          <dt>Surgeon</dt>
          <dd className="truncate">{c.primarySurgeonName.split(" ").slice(-1)[0]}</dd>
        </div>
        <div>
          <dt>WHO</dt>
          <dd>
            {[detail.whoSignInComplete, detail.whoTimeOutComplete, detail.whoSignOutComplete].filter(Boolean).length}/3
          </dd>
        </div>
        <div>
          <dt>Note</dt>
          <dd>{detail.noteStatus ?? "—"}</dd>
        </div>
      </dl>

      <div className="mt-2.5 flex min-h-[1.25rem] flex-wrap gap-1">
        <span className={`ot-case-card-pill ${specialtyClass(c.specialty)}`}>{c.specialty}</span>
        {isEmergency && <span className="ot-case-card-pill ot-emergency-pulse">STAT</span>}
        {!detail.cssdReady && c.implantRequired && (
          <span className="ot-case-card-pill bg-amber-50 text-amber-800">CSSD</span>
        )}
        {detail.readinessBlockers.length > 0 && (
          <span className="ot-case-card-pill inline-flex items-center gap-0.5 bg-amber-50 text-amber-800">
            <AlertTriangle className="h-2.5 w-2.5" /> {detail.readinessBlockers.length} blocker{detail.readinessBlockers.length !== 1 ? "s" : ""}
          </span>
        )}
        {detail.countMismatch && (
          <span className="ot-case-card-pill bg-red-50 text-red-700">COUNT</span>
        )}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-[var(--rcv-border)] pt-2.5 text-[11px]">
        <span className="truncate text-[var(--rcv-text-muted)]">{c.anaesthetistName}</span>
        <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#0e3293] opacity-80 group-hover:opacity-100">
          Case chart <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
