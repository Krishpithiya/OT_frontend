"use client";

import { useState, useEffect, useCallback } from "react";
import type { OtWhoChecklist, WhoChecklistType } from "@/types/ot";
import { otSchedulingService } from "@/services/otSchedulingService";
import { validateWhoChecklist } from "@/lib/ot/whoEngine";
import { getCaseById } from "@/lib/ot/mockStore";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "./OtCaseSectionContext";
import { useCaseFromParams } from "./useCaseFromParams";
import { ChecklistSection } from "./ChecklistSection";
import { oc } from "../otStyles";
import { Loader2, Lock } from "lucide-react";

export function WhoChecklistForm({ caseId, type, title }: { caseId: string; type: WhoChecklistType; title: string }) {
  const { caseData } = useCaseFromParams();
  const showToast = useOtStore((s) => s.showToast);
  const { afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const sectionKey = type === "SignIn" ? "who-sign-in" : type === "TimeOut" ? "who-time-out" : "who-sign-out";
  const canEdit = canEditSection(sectionKey);
  const ownerRole = getOwnerRoleName(sectionKey);

  const [who, setWho] = useState<OtWhoChecklist | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [overrideReason, setOverrideReason] = useState("");
  const [showOverride, setShowOverride] = useState(false);

  const fetchChecklist = useCallback(async () => {
    try {
      setLoading(true);
      const data = await otSchedulingService.getWhoChecklist(caseId, type);
      setWho(data);
    } catch (error) {
      console.error("Failed to load WHO checklist:", error);
      showToast(`Failed to load ${title}`, "error");
    } finally {
      setLoading(false);
    }
  }, [caseId, type, title, showToast]);

  useEffect(() => {
    fetchChecklist();
  }, [fetchChecklist]);

  const updateItem = (id: string, answer: "Yes" | "No" | "NA" | null, remarks?: string) => {
    if (!canEdit || !who) return;
    setWho({
      ...who,
      items: who.items.map((it) => it.id === id ? { ...it, answer, remarks: remarks ?? it.remarks } : it),
    });
  };

  const save = async (withOverride = false) => {
    if (!canEdit || !who) return;
    try {
      setSubmitting(true);
      
      // Auto sign if not signed yet
      const signed = who.signatures.map((s) => ({
        ...s,
        signedAt: s.signedAt || new Date().toISOString()
      }));

      const res = await otSchedulingService.saveWhoChecklist(
        caseId,
        type,
        who.items,
        signed,
        withOverride ? { overrideReason, actorName: "OT User" } : undefined
      );

      if (res.ok === false) {
        setErrors(res.errors || []);
        setWarnings(res.warnings || []);
        setShowOverride(true);
        showToast("Checklist blocked — review items or override", "error");
        return;
      }

      setErrors([]);
      setWarnings(res.warnings || []);

      if (caseData) {
        if (!caseData.progress) caseData.progress = {};
        if (type === "SignIn") caseData.progress.whoSignInDone = true;
        if (type === "TimeOut") caseData.progress.whoTimeOutDone = true;
        if (type === "SignOut") caseData.progress.whoSignOutDone = true;
      }
      const c = getCaseById(caseId);
      if (c) {
        if (!c.progress) c.progress = {};
        if (type === "SignIn") c.progress.whoSignInDone = true;
        if (type === "TimeOut") c.progress.whoTimeOutDone = true;
        if (type === "SignOut") c.progress.whoSignOutDone = true;
      }

      showToast(`${title} saved & confirmed to MongoDB`);
      await fetchChecklist(); // reload from backend
      afterSectionSave(); // advance view step
    } catch (error) {
      console.error("Failed to save checklist:", error);
      showToast("Failed to save checklist", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
        <span className="ml-2 text-xs text-slate-500">Loading checklist details...</span>
      </div>
    );
  }

  if (!who) return <div className={oc.panel}>No checklist available</div>;

  const preview = validateWhoChecklist({
    ...who,
    signatures: who.signatures.map((s) => ({ ...s, signedAt: s.signedAt ?? new Date().toISOString() }))
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-lg font-bold">{title}</h2>
        {!canEdit && (
          <div className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
            <Lock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
            <span>Read-Only Mode (Editable by <strong>{ownerRole}</strong>)</span>
          </div>
        )}
      </div>

      {errors.length > 0 && (
        <div className="mb-3 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          <p className="font-bold">Hard blockers</p>
          <ul className="mt-1 list-inside list-disc">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
        </div>
      )}
      {warnings.length > 0 && (
        <div className="mb-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
          {warnings.map((w) => <p key={w}>• {w}</p>)}
        </div>
      )}
      <ChecklistSection title="WHO Checklist Items" items={who.items} onChange={updateItem} />
      <div className="mt-4 rounded-lg border border-[var(--rcv-border)] p-4">
        <p className="mb-2 text-xs font-bold uppercase text-[var(--rcv-text-muted)]">Signatures (required)</p>
        {who.signatures.map((sig) => (
          <div key={sig.role} className="mb-2 flex items-center justify-between text-sm">
            <span>{sig.role}: {sig.name}</span>
            <span className="text-xs text-[var(--rcv-text-muted)]">{sig.signedAt ? new Date(sig.signedAt).toLocaleString() : "Pending"}</span>
          </div>
        ))}
      </div>
      {showOverride && canEdit && (
        <div className="mt-3">
          <label className="text-xs font-semibold uppercase text-[var(--rcv-text-muted)]">Override reason (min 20 chars)</label>
          <textarea 
            className={`${oc.input} mt-1`} 
            rows={2} 
            value={overrideReason} 
            onChange={(e) => setOverrideReason(e.target.value)} 
            disabled={submitting}
          />
          <button 
            type="button" 
            onClick={() => save(true)} 
            disabled={overrideReason.length < 20 || submitting} 
            className={`${oc.btnSecondary} mt-2`}
          >
            {submitting ? <Loader2 className="mr-1 inline h-3 w-3 animate-spin" /> : null}
            Override & Complete
          </button>
        </div>
      )}
      {canEdit && (
        <button 
          type="button" 
          onClick={() => save(false)} 
          disabled={submitting}
          className={`${oc.btnPrimary} mt-4`}
        >
          {submitting ? <Loader2 className="mr-1 inline h-4 w-4 animate-spin" /> : null}
          Save & Complete {title}
        </button>
      )}
      {!preview.canComplete && !showOverride && canEdit && (
        <p className="mt-2 text-xs text-[var(--rcv-text-muted)]">Complete all mandatory items before proceeding</p>
      )}
    </div>
  );
}