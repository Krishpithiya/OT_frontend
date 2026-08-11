"use client";

import { useState, useEffect, useCallback } from "react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { useCaseFromParams } from "../shared/useCaseFromParams";
import { getCaseById } from "@/lib/ot/mockStore";
import { oc } from "../otStyles";
import { Loader2, Lock } from "lucide-react";
import type { AnaesthesiaClearanceStatus } from "@/types/ot";

export function AnaesthesiaAssessmentView({ caseId }: { caseId: string }) {
  const showToast = useOtStore((s) => s.showToast);
  const { afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();
  const { caseData } = useCaseFromParams();

  const canEdit = canEditSection("anaesthesia-assessment");
  const ownerRole = getOwnerRoleName("anaesthesia-assessment");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [asa, setAsa] = useState("II");
  const [airway, setAirway] = useState("Mallampati II");
  const [fasting, setFasting] = useState("NPO since midnight");
  const [status, setStatus] = useState<AnaesthesiaClearanceStatus>("Pending");
  const [conditions, setConditions] = useState("");

  const syncProgress = (isCleared: boolean) => {
    if (caseData) {
      if (!caseData.progress) caseData.progress = {};
      caseData.progress.pacDone = isCleared;
      caseData.progress.anaesthesiaClearance = isCleared;
    }
    const storeCase = getCaseById(caseId);
    if (storeCase) {
      if (!storeCase.progress) storeCase.progress = {};
      storeCase.progress.pacDone = isCleared;
      storeCase.progress.anaesthesiaClearance = isCleared;
    }
  };

  const fetchAssessment = useCallback(async () => {
    try {
      setLoading(true);
      const data = await otSchedulingService.getAnaesthesiaAssessment(caseId);
      if (data) {
        if (data.asaGrade) setAsa(data.asaGrade);
        if (data.airwayAssessment) setAirway(data.airwayAssessment);
        if (data.fastingStatus) setFasting(data.fastingStatus);
        if (data.status) setStatus(data.status);
        if (data.conditions) setConditions(data.conditions);

        const isCleared = data.status === "Cleared" || data.status === "Conditional";
        if (isCleared) {
          syncProgress(true);
        }
      }
    } catch (err) {
      console.error("Failed to load PAC assessment:", err);
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    fetchAssessment();
  }, [fetchAssessment]);

  const save = async () => {
    if (!canEdit) return;
    try {
      setSaving(true);
      await otSchedulingService.saveAnaesthesiaAssessment({
        caseId,
        asaGrade: asa,
        airwayAssessment: airway,
        fastingStatus: fasting,
        status,
        conditions,
        mitigationNotes: status === "Conditional" ? conditions : "",
        assessedBy: "Attending Anaesthetist",
      });

      const isCleared = status === "Cleared" || status === "Conditional";
      syncProgress(isCleared);

      showToast("Anaesthesia assessment saved");
      afterSectionSave();
    } catch (err) {
      console.error(err);
      showToast("Failed to save assessment", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
        <span className="ml-2 text-sm text-slate-500">Loading PAC assessment...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-lg font-bold">Anaesthesia Assessment & Clearance</h2>
        {!canEdit && (
          <div className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
            <Lock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
            <span>Read-Only Mode (Editable by <strong>{ownerRole}</strong>)</span>
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">
          ASA Grade
          <select className={oc.input} value={asa} onChange={(e) => setAsa(e.target.value)} disabled={!canEdit || saving}>
            {["I", "II", "III", "IV", "V", "IE", "IIE", "IIIE", "IVE", "VE"].map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Airway
          <select className={oc.input} value={airway} onChange={(e) => setAirway(e.target.value)} disabled={!canEdit || saving}>
            <option>Mallampati I</option>
            <option>Mallampati II</option>
            <option>Mallampati III</option>
            <option>Difficult airway anticipated</option>
          </select>
        </label>
        <label className="text-sm sm:col-span-2">
          Fasting Status
          <input className={oc.input} value={fasting} onChange={(e) => setFasting(e.target.value)} disabled={!canEdit || saving} />
        </label>
        <label className="text-sm sm:col-span-2">
          Clearance Status
          <select className={oc.input} value={status} onChange={(e) => setStatus(e.target.value as AnaesthesiaClearanceStatus)} disabled={!canEdit || saving}>
            <option value="Pending">Pending</option>
            <option value="Cleared">Cleared</option>
            <option value="Conditional">Conditional</option>
            <option value="NotFit">Not Fit</option>
          </select>
        </label>
        <label className="text-sm sm:col-span-2">
          Notes / Conditions
          <textarea className={oc.input} rows={3} value={conditions} onChange={(e) => setConditions(e.target.value)} disabled={!canEdit || saving} />
        </label>
      </div>
      {status === "NotFit" && (
        <p className="mt-2 text-sm font-semibold text-red-600">Hard blocker: induction cannot proceed until cleared</p>
      )}
      {canEdit && (
        <button type="button" onClick={save} disabled={saving} className={`${oc.btnPrimary} mt-4`}>
          {saving ? "Saving..." : "Save Clearance"}
        </button>
      )}
    </div>
  );
}