"use client";

import { getCaseById } from "@/lib/ot/mockStore";
import { useOtStore } from "@/store/otStore";
import { PHASE_SECTION } from "@/lib/ot/otCaseSections";
import type { OtPhase } from "@/types/ot";

const PHASES: OtPhase[] = ["Pre-op", "Sign In", "Time Out", "Surgery", "Sign Out", "Recovery", "Completed"];

function isPhaseDone(ph: OtPhase, caseData: any): boolean {
  if (!caseData) return false;
  const p = caseData.progress || {};

  switch (ph) {
    case "Pre-op":
      return Boolean(p.preOpReady || p.npoConfirmed || (p.consentSigned && p.pacDone));
    case "Sign In":
      return Boolean(p.whoSignInDone);
    case "Time Out":
      return Boolean(p.whoTimeOutDone);
    case "Surgery":
      return Boolean(p.intraOpDone || p.whoTimeOutDone || p.operativeNotesDone);
    case "Sign Out":
      return Boolean(p.whoSignOutDone);
    case "Recovery":
      return Boolean(p.recoveryDone || p.transferDone);
    case "Completed":
      return Boolean(p.closureDone || caseData.status === "Completed");
    default:
      return false;
  }
}

export function OtCasePhaseRail({ caseId, caseData }: { caseId: string; caseData?: any }) {
  const c = caseData || getCaseById(caseId);
  const expandedWidgetId = useOtStore((s) => s.expandedWidgetId);
  const setExpandedWidgetId = useOtStore((s) => s.setExpandedWidgetId);
  if (!c) return null;

  const phaseDoneMap = PHASES.reduce((acc, ph) => {
    acc[ph] = isPhaseDone(ph, c);
    return acc;
  }, {} as Record<OtPhase, boolean>);

  let activePhase: OtPhase = PHASES[0];
  for (const ph of PHASES) {
    if (!phaseDoneMap[ph]) {
      activePhase = ph;
      break;
    }
    activePhase = ph;
  }

  const openPhase = (ph: OtPhase) => {
    const section = PHASE_SECTION[ph];
    setExpandedWidgetId(section);
    document.getElementById(`ot-widget-${section}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav className="ot-case-phase-rail flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-4 py-2" aria-label="Case phase">
      {PHASES.map((ph) => {
        const done = phaseDoneMap[ph];
        const current = ph === activePhase;
        const section = PHASE_SECTION[ph];
        const active = expandedWidgetId === section;

        return (
          <button
            key={ph}
            type="button"
            onClick={() => openPhase(ph)}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs transition-all ${
              active ? "bg-white shadow-xs ring-1 ring-slate-200" : "hover:bg-white/80"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full transition-all ${
                done ? "bg-emerald-500 shadow-xs" : current ? "bg-[#0e3293] ring-4 ring-blue-100" : "bg-slate-300"
              }`}
              aria-hidden
            />
            <span
              className={`font-semibold transition-colors ${
                done ? "text-emerald-700" : current ? "font-bold text-[#0e3293]" : "text-slate-500"
              }`}
            >
              {ph} {done ? "✓" : ""}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
