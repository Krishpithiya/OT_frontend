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
import { Loader2, Lock, CheckCircle2, PenTool } from "lucide-react";

export function WhoChecklistForm({ caseId, type, title }: { caseId: string; type: WhoChecklistType; title: string }) {
  const { caseData } = useCaseFromParams();
  const showToast = useOtStore((s) => s.showToast);
  const activeRole = useOtStore((s) => s.role);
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

  const getAssignedName = (sigRole: string, defaultName: string) => {
    if (sigRole === "Surgeon") {
      return caseData?.primarySurgeonName || (defaultName && defaultName !== "Surgeon" ? defaultName : "Dr. Surgeon Sharma");
    }
    if (sigRole === "Anaesthetist") {
      return caseData?.anaesthetistName || (defaultName && defaultName !== "Anaesthetist" ? defaultName : "Dr. Anaesthetist");
    }
    if (sigRole === "Nurse") {
      const nurseRoleName = type === "SignOut" ? "Scrub Nurse" : "Circulating Nurse";
      return caseData?.scrubNurseName || caseData?.circulatingNurseName || (defaultName && defaultName !== "Nurse" ? defaultName : nurseRoleName);
    }
    return defaultName;
  };

  const getSignerNameForCurrentRole = (targetRole: string) => {
    if (activeRole === "Surgeon") {
      return caseData?.primarySurgeonName || "Dr. Surgeon Sharma";
    }
    if (activeRole === "Anaesthetist") {
      return caseData?.anaesthetistName || "Dr. Anaesthetist";
    }
    if (activeRole === "OT Nurse") {
      const nurseName = caseData?.scrubNurseName || caseData?.circulatingNurseName || (type === "SignOut" ? "Scrub Nurse" : "Circulating Nurse");
      if (targetRole !== "Nurse") {
        return `${nurseName} (OT Nurse)`;
      }
      return nurseName;
    }
    if (activeRole === "OT Coordinator") {
      return `OT Coordinator`;
    }
    return getAssignedName(targetRole, "");
  };

  const canSignRole = (sigRole: string) => {
    if (activeRole === "OT Nurse" || activeRole === "OT Coordinator") return true;
    if (activeRole === "Surgeon" && sigRole === "Surgeon") return true;
    if (activeRole === "Anaesthetist" && sigRole === "Anaesthetist") return true;
    return false;
  };

  const handleSignRole = (roleToSign: string) => {
    if (!who) return;
    const now = new Date().toISOString();
    const signerName = getSignerNameForCurrentRole(roleToSign);
    const updatedSigs = who.signatures.map((sig) => {
      if (sig.role === roleToSign) {
        return { ...sig, name: signerName, signedAt: now };
      }
      return sig;
    });
    setWho({ ...who, signatures: updatedSigs });
    showToast(`Signed off as ${roleToSign} by ${signerName}`);
  };

  const handleUnsignRole = (roleToUnsign: string) => {
    if (!who) return;
    const updatedSigs = who.signatures.map((sig) =>
      sig.role === roleToUnsign ? { ...sig, signedAt: null } : sig
    );
    setWho({ ...who, signatures: updatedSigs });
    showToast(`Signature reset for ${roleToUnsign}`);
  };

  const handleSignAll = () => {
    if (!who) return;
    const now = new Date().toISOString();
    const updatedSigs = who.signatures.map((sig) => {
      const signerName = getSignerNameForCurrentRole(sig.role);
      return { ...sig, name: sig.signedAt ? sig.name : signerName, signedAt: sig.signedAt || now };
    });
    setWho({ ...who, signatures: updatedSigs });
    showToast("All 3 required signatures signed");
  };

  const save = async (withOverride = false) => {
    if (!canEdit || !who) return;

    // Check if signatures are complete before submitting
    const unsigned = who.signatures.filter((s) => !s.signedAt);
    if (unsigned.length > 0 && !withOverride) {
      showToast(`Cannot complete — ${unsigned.map(u => u.role).join(", ")} signature(s) are required!`, "error");
      setErrors([`All 3 signatures (Surgeon, Anaesthetist, Nurse) are required before completion!`]);
      return;
    }

    try {
      setSubmitting(true);

      const preparedSignatures = who.signatures.map((sig) => ({
        ...sig,
        name: sig.name || getAssignedName(sig.role, ""),
      }));

      const res = await otSchedulingService.saveWhoChecklist(
        caseId,
        type,
        who.items,
        preparedSignatures,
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

  const preview = validateWhoChecklist(who);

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

      {/* Multi-Role Signature Box with Dynamic Actor Name */}
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <PenTool className="h-4 w-4 text-[#0e3293]" />
            <p className="text-xs font-bold uppercase tracking-wider text-slate-800">Required Team Signatures (3/3)</p>
          </div>
          {(activeRole === "OT Nurse" || activeRole === "OT Coordinator") && (
            <button
              type="button"
              onClick={handleSignAll}
              className="text-xs font-bold text-[#0e3293] hover:underline"
            >
              ⚡ Sign All Required
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {who.signatures.map((sig) => {
            const assignedName = getAssignedName(sig.role, sig.name);
            const displayName = sig.name || assignedName;
            const canSign = canSignRole(sig.role);
            const isSigned = Boolean(sig.signedAt);
            return (
              <div key={sig.role} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3 shadow-2xs">
                <div className="flex items-center gap-2 flex-1 min-w-[240px]">
                  <span className="w-24 text-xs font-bold text-slate-500 uppercase">{sig.role}:</span>
                  <span className="text-sm font-bold text-slate-800">{displayName}</span>
                </div>

                <div>
                  {isSigned ? (
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        Signed by {displayName} at {sig.signedAt ? new Date(sig.signedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—"}
                      </span>
                      {canSign && (
                        <button
                          type="button"
                          onClick={() => handleUnsignRole(sig.role)}
                          className="text-[11px] font-medium text-slate-400 hover:text-red-600 underline"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  ) : canSign ? (
                    <button
                      type="button"
                      onClick={() => handleSignRole(sig.role)}
                      className={`${oc.btnPrimary} !py-1 !px-3 !text-xs`}
                    >
                      ✍️ Sign as {sig.role}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500 border border-slate-200">
                      🔒 Switch to {sig.role} to sign
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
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
        <p className="mt-2 text-xs text-amber-700 font-medium">
          ⚠️ Complete all mandatory checklist items and required signatures before completing this section.
        </p>
      )}
    </div>
  );
}