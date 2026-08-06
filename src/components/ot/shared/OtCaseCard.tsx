"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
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

interface CaseCardProps {
  caseData: any;
  onSelect?: () => void;
}

export function OtCaseCard({ caseData: c, onSelect }: CaseCardProps) {
  const isEmergency = c.category === "Emergency" || c.status === "Emergency";
  const caseId = c.caseId || c.caseNumber || c._id;

  return (
    <Link
      href={`/ot/cases/${caseId}`}
      onClick={onSelect}
      className="ot-case-card group flex h-full flex-col p-4 rounded-xl border border-slate-200 bg-white shadow-sm hover:border-[#0e3293] hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-[#0e3293] px-2 py-0.5 text-xs font-bold text-white">
              {c.roomName || "—"}
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              {c.startTime}–{c.endTime}
            </span>
          </div>
          <p className="mt-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-[#0e3293]">
            {c.patientName}
          </p>
          <p className="mt-0.5 line-clamp-1 text-xs font-medium text-slate-500">
            {c.surgeryName}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ring-1 ${statusBadgeClass(c.status)}`}>
          {c.status}
        </span>
      </div>

      {/* Clean 2x2 grid for meta fields — eliminates all text overlapping */}
      <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-lg bg-slate-50/80 p-2.5 text-[11px] border border-slate-100">
        <div>
          <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">Surgeon</span>
          <p className="font-semibold text-slate-700 truncate">{c.primarySurgeonName || "—"}</p>
        </div>
        <div>
          <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">Type</span>
          <p className="font-semibold text-slate-700 truncate">{c.surgeryType || c.category || "—"}</p>
        </div>
        <div>
          <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">Duration</span>
          <p className="font-semibold text-slate-700">{c.estimatedDurationMins || 0} min</p>
        </div>
        <div>
          <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">Anaesthesia</span>
          <p className="font-semibold text-slate-700 truncate">{c.anaesthesiaType || "—"}</p>
        </div>
      </div>

      <div className="mt-3 flex min-h-[1.25rem] flex-wrap gap-1">
        <span className={`ot-case-card-pill ${specialtyClass(c.specialty)}`}>{c.specialty}</span>
        {isEmergency && <span className="ot-case-card-pill ot-emergency-pulse">STAT</span>}
        {c.implantRequired && (
          <span className="ot-case-card-pill bg-violet-50 text-violet-800">Implant</span>
        )}
        {c.icuPostOp && (
          <span className="ot-case-card-pill bg-rose-50 text-rose-800">ICU</span>
        )}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px]">
        <span className="truncate text-slate-400 font-mono text-[10px]">{c.uhid}</span>
        <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#0e3293] opacity-80 group-hover:opacity-100">
          Case chart <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}