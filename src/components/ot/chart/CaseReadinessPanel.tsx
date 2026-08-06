"use client";

import { CheckCircle2, Circle, ArrowRight, Shield, Stethoscope, ClipboardCheck, ScanLine } from "lucide-react";
import {
  getCaseById,
  getConsents,
  getAnaesthesiaClearance,
  getPreOpChecklist,
  getReadinessBlockers,
} from "@/lib/ot/mockStore";
import { useOtRefresh } from "@/lib/ot/useOtData";
import { useOtStore } from "@/store/otStore";
import type { OtCaseWidgetId } from "@/lib/ot/otCaseSections";

const ITEM_ICONS = {
  consent: Shield,
  pac: Stethoscope,
  preop: ClipboardCheck,
  npo: ClipboardCheck,
  imaging: ScanLine,
} as const;

type ReadinessItem = {
  id: string;
  label: string;
  ok: boolean;
  widget: OtCaseWidgetId;
  detail?: string;
  icon: typeof Shield;
};

export function CaseReadinessPanel({ caseId, caseData }: { caseId: string; caseData?: any }) {
  useOtRefresh();
  const setExpandedWidgetId = useOtStore((s) => s.setExpandedWidgetId);
  const c = caseData || getCaseById(caseId);
  if (!c) return null;

  if (!c.progress) c.progress = {};

  const preOp = getPreOpChecklist(caseId);
  const clearance = getAnaesthesiaClearance(caseId);
  
  const blockers: string[] = [];
  if (!c.progress?.consentSigned) blockers.push("Surgical consent missing");
  if (!c.progress?.pacDone) blockers.push("Anaesthesia clearance pending");
  if (!c.progress?.preOpReady && !c.progress?.npoConfirmed) blockers.push("Pre-op checklist incomplete");

  const items: ReadinessItem[] = [
    {
      id: "consent",
      label: "Surgical consent",
      ok: !!(c.progress?.consentSigned || getConsents(caseId).some((x) => x.consentType === "Surgical")),
      widget: "consent",
      icon: ITEM_ICONS.consent,
    },
    {
      id: "pac",
      label: "Anaesthesia clearance",
      ok: !!(clearance?.status === "Cleared" || c.progress?.pacDone),
      widget: "anaesthesia-assessment",
      detail: c.progress?.pacDone ? "Cleared" : (clearance?.status ?? "Not assessed"),
      icon: ITEM_ICONS.pac,
    },
    {
      id: "preop",
      label: "Pre-op checklist",
      ok: !!(c.progress?.preOpReady || c.progress?.npoConfirmed || (preOp?.completedAt && !preOp.blocked)),
      widget: "pre-op",
      detail: (c.progress?.preOpReady || c.progress?.npoConfirmed) ? "Complete" : preOp?.blocked ? "Blocked" : preOp?.completedAt ? "Complete" : preOp ? "In progress" : "Not started",
      icon: ITEM_ICONS.preop,
    },
    {
      id: "npo",
      label: "NPO confirmed",
      ok: !!(c.progress?.npoConfirmed || c.progress?.preOpReady),
      widget: "pre-op",
      icon: ITEM_ICONS.npo,
    },
    {
      id: "imaging",
      label: "Imaging ready",
      ok: !!c.progress?.imagingReady,
      widget: "readiness",
      icon: ITEM_ICONS.imaging,
    },
  ];

  const doneCount = items.filter((i) => i.ok).length;
  const ready = blockers.length === 0;

  const openWidget = (widget: OtCaseWidgetId) => {
    setExpandedWidgetId(widget);
    requestAnimationFrame(() => {
      document.getElementById(`ot-widget-${widget}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <div className="ot-readiness-panel">
      <div className={`ot-readiness-summary ${ready ? "ot-readiness-summary-ready" : ""}`}>
        <div>
          <p className="ot-readiness-summary-title">
            {ready ? "Cleared for theatre" : "Pre-op clearance in progress"}
          </p>
          <p className="ot-readiness-summary-sub">
            {doneCount} of {items.length} requirements met
          </p>
        </div>
        <div className="ot-readiness-summary-ring">
          <span>{Math.round((doneCount / items.length) * 100)}%</span>
        </div>
      </div>

      <div className="ot-readiness-grid">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.id} className={`ot-readiness-card ${item.ok ? "ot-readiness-card-done" : ""}`}>
              <div className="ot-readiness-card-head">
                {item.ok ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" aria-hidden />
                ) : (
                  <Circle className="h-5 w-5 text-slate-300" aria-hidden />
                )}
                <Icon className="h-4 w-4 text-[var(--rcv-text-muted)]" aria-hidden />
              </div>
              <p className="ot-readiness-card-label">{item.label}</p>
              {!item.ok && item.detail && (
                <p className="ot-readiness-card-detail">{item.detail}</p>
              )}
              {!item.ok && (
                <button type="button" onClick={() => openWidget(item.widget)} className="ot-readiness-card-action">
                  Open module
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {!ready && blockers.length > 0 && (
        <div className="ot-readiness-blockers">
          <p className="ot-readiness-blockers-title">Active blockers</p>
          <ul>
            {blockers.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
