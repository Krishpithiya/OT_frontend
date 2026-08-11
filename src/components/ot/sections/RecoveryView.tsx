"use client";

import { useState, useEffect, useCallback } from "react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { getCaseById } from "@/lib/ot/mockStore";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { CasePickerLanding } from "../shared/CasePickerLanding";
import { useCaseFromParams } from "../shared/useCaseFromParams";
import { OtSectionLayout } from "../shared/OtSectionLayout";
import { oc } from "../otStyles";
import { Loader2, Plus, CheckCircle2, AlertCircle, Lock } from "lucide-react";

export function RecoveryView({ caseId: propCaseId }: { caseId?: string }) {
  const { caseId: paramCaseId, caseData } = useCaseFromParams();
  const caseId = propCaseId || paramCaseId;
  const showToast = useOtStore((s) => s.showToast);
  const { afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const canEdit = canEditSection("recovery");
  const ownerRole = getOwnerRoleName("recovery");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [record, setRecord] = useState<any>(null);

  // Aldrete Domain Scores (0-2)
  const [act, setAct] = useState(2);
  const [resp, setResp] = useState(2);
  const [circ, setCirc] = useState(2);
  const [cons, setCons] = useState(2);
  const [o2, setO2] = useState(2);

  const [recoveryNotes, setRecoveryNotes] = useState("");
  const [nurseName, setNurseName] = useState("");

  // Vitals form
  const [showVitalForm, setShowVitalForm] = useState(false);
  const [vTime, setVTime] = useState("");
  const [vHr, setVHr] = useState(78);
  const [vBpSys, setVBpSys] = useState(124);
  const [vBpDia, setVBpDia] = useState(78);
  const [vSpo2, setVSpo2] = useState(98);
  const [vPain, setVPain] = useState(2);

  const totalScore = act + resp + circ + cons + o2;
  const isCleared = totalScore >= 9;

  const fetchRecord = useCallback(async () => {
    if (!caseId) return;
    try {
      setLoading(true);
      const data = await otSchedulingService.getPacuRecord(caseId);
      if (data) {
        setRecord(data);
        setAct(data.aldreteActivity ?? 2);
        setResp(data.aldreteRespiration ?? 2);
        setCirc(data.aldreteCirculation ?? 2);
        setCons(data.aldreteConsciousness ?? 2);
        setO2(data.aldreteOxygenation ?? 2);
        if (data.recoveryNotes) setRecoveryNotes(data.recoveryNotes);
        if (data.pacuNurseName) setNurseName(data.pacuNurseName);

        if (caseData) {
          caseData.progress = { ...(caseData.progress || {}), recoveryDone: true };
        }
        const storeCase = getCaseById(caseId);
        if (storeCase) {
          storeCase.progress = { ...(storeCase.progress || {}), recoveryDone: true };
        }
      }
    } catch (err) {
      console.error("Failed to load PACU record:", err);
    } finally {
      setLoading(false);
    }
  }, [caseId, caseData]);

  useEffect(() => {
    fetchRecord();
  }, [fetchRecord]);

  if (!caseId) return <CasePickerLanding title="PACU / Recovery" basePath="/ot/recovery" />;
  if (loading) return <div className="flex items-center justify-center py-12"><Loader2 className="h-5 w-5 animate-spin text-slate-400" /><span className="ml-2 text-sm text-slate-500">Loading PACU record...</span></div>;

  const save = async () => {
    if (!canEdit) return;
    try {
      setSaving(true);
      await otSchedulingService.savePacuRecord({
        caseId,
        aldreteActivity: act,
        aldreteRespiration: resp,
        aldreteCirculation: circ,
        aldreteConsciousness: cons,
        aldreteOxygenation: o2,
        clearanceStatus: isCleared ? "ClearedForTransfer" : "InRecovery",
        recoveryNotes,
        pacuNurseName: nurseName,
      });

      if (caseData) {
        caseData.progress = { ...(caseData.progress || {}), recoveryDone: true };
      }
      const storeCase = getCaseById(caseId);
      if (storeCase) {
        storeCase.progress = { ...(storeCase.progress || {}), recoveryDone: true };
      }

      showToast(isCleared ? "Aldrete Score ≥ 9: Cleared for Ward Transfer" : "PACU record saved (Monitoring in progress)");
      afterSectionSave();
    } catch (err) {
      console.error(err);
      showToast("Failed to save PACU record", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAddVital = async () => {
    if (!canEdit) return;
    const timeStr = vTime || new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    try {
      await otSchedulingService.addPacuVital({
        caseId,
        time: timeStr,
        hr: vHr,
        bpSys: vBpSys,
        bpDia: vBpDia,
        spo2: vSpo2,
        painScore: vPain,
      });

      if (caseData) {
        caseData.progress = { ...(caseData.progress || {}), recoveryDone: true };
      }
      const storeCase = getCaseById(caseId);
      if (storeCase) {
        storeCase.progress = { ...(storeCase.progress || {}), recoveryDone: true };
      }

      showToast("PACU vital logged");
      setShowVitalForm(false);
      await fetchRecord();
    } catch (err) {
      showToast("Failed to log vital", "error");
    }
  };

  return (
    <OtSectionLayout title="PACU / Recovery Monitoring" caseData={caseData} isReadOnly={!canEdit} ownerRole={ownerRole}>
      {/* Aldrete Score Banner */}
      <div className={`mb-5 flex flex-wrap items-center justify-between rounded-xl p-4 text-white ${isCleared ? "bg-emerald-600" : "bg-amber-600"}`}>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider opacity-90">Aldrete Discharge Score</p>
          <p className="text-3xl font-extrabold">{totalScore} / 10</p>
        </div>
        <div className="flex items-center gap-2">
          {isCleared ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
              <CheckCircle2 className="h-4 w-4" /> Cleared for Ward / ICU Transfer (≥ 9)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
              <AlertCircle className="h-4 w-4" /> Monitoring Required (&lt; 9)
            </span>
          )}
        </div>
      </div>

      {/* Aldrete 5-Domain Rating Grid */}
      <h3 className="text-sm font-bold text-slate-800 mb-3">Aldrete Recovery Rating Breakdown</h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 mb-6">
        <label className="text-xs font-medium text-slate-700">
          1. Activity
          <select className={oc.input} value={act} onChange={(e) => setAct(Number(e.target.value))} disabled={!canEdit || saving}>
            <option value={2}>2 - Moves 4 extremities voluntarily/on command</option>
            <option value={1}>1 - Moves 2 extremities voluntarily/on command</option>
            <option value={0}>0 - Able to move 0 extremities</option>
          </select>
        </label>

        <label className="text-xs font-medium text-slate-700">
          2. Respiration
          <select className={oc.input} value={resp} onChange={(e) => setResp(Number(e.target.value))} disabled={!canEdit || saving}>
            <option value={2}>2 - Deep breath & cough freely</option>
            <option value={1}>1 - Dyspneic or limited breathing</option>
            <option value={0}>0 - Apneic / Ventilated</option>
          </select>
        </label>

        <label className="text-xs font-medium text-slate-700">
          3. Circulation
          <select className={oc.input} value={circ} onChange={(e) => setCirc(Number(e.target.value))} disabled={!canEdit || saving}>
            <option value={2}>2 - BP ±20% of pre-anesthetic level</option>
            <option value={1}>1 - BP ±20-50% of pre-anesthetic level</option>
            <option value={0}>0 - BP ±50% of pre-anesthetic level</option>
          </select>
        </label>

        <label className="text-xs font-medium text-slate-700">
          4. Consciousness
          <select className={oc.input} value={cons} onChange={(e) => setCons(Number(e.target.value))} disabled={!canEdit || saving}>
            <option value={2}>2 - Fully awake</option>
            <option value={1}>1 - Arousable on calling</option>
            <option value={0}>0 - Unresponsive</option>
          </select>
        </label>

        <label className="text-xs font-medium text-slate-700">
          5. Oxygen Saturation
          <select className={oc.input} value={o2} onChange={(e) => setO2(Number(e.target.value))} disabled={!canEdit || saving}>
            <option value={2}>2 - Maintains SpO2 &gt;92% on room air</option>
            <option value={1}>1 - Needs O2 inhalation to maintain SpO2 &gt;90%</option>
            <option value={0}>0 - SpO2 &lt;90% even with O2 supplement</option>
          </select>
        </label>
      </div>

      {/* Serial PACU Vitals Log */}
      <div className="border-t border-slate-200 pt-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-800">PACU Serial Vitals & Pain Log</h3>
          {canEdit && (
            <button type="button" onClick={() => setShowVitalForm(!showVitalForm)} className={`${oc.btnSecondary} text-xs inline-flex items-center gap-1`}>
              <Plus className="h-3.5 w-3.5" /> Log Recovery Vital
            </button>
          )}
        </div>

        {showVitalForm && canEdit && (
          <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-bold text-slate-700 mb-2">New PACU Vital Entry</p>
            <div className="grid gap-2 grid-cols-2 sm:grid-cols-6">
              <label className="text-[11px]">Time<input className={oc.input} placeholder="11:15 AM" value={vTime} onChange={(e) => setVTime(e.target.value)} /></label>
              <label className="text-[11px]">HR<input type="number" className={oc.input} value={vHr} onChange={(e) => setVHr(+e.target.value)} /></label>
              <label className="text-[11px]">BP Sys<input type="number" className={oc.input} value={vBpSys} onChange={(e) => setVBpSys(+e.target.value)} /></label>
              <label className="text-[11px]">BP Dia<input type="number" className={oc.input} value={vBpDia} onChange={(e) => setVBpDia(+e.target.value)} /></label>
              <label className="text-[11px]">SpO2 %<input type="number" className={oc.input} value={vSpo2} onChange={(e) => setVSpo2(+e.target.value)} /></label>
              <label className="text-[11px]">Pain (0-10)<input type="number" className={oc.input} value={vPain} onChange={(e) => setVPain(+e.target.value)} /></label>
            </div>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={handleAddVital} className={oc.btnPrimary}>Confirm Entry</button>
              <button type="button" onClick={() => setShowVitalForm(false)} className={oc.btnGhost}>Cancel</button>
            </div>
          </div>
        )}

        {record?.vitals && record.vitals.length > 0 ? (
          <div className="overflow-x-auto">
            <table className={oc.table}>
              <thead>
                <tr className={oc.tableHead}>
                  <th className="p-2">Time</th>
                  <th className="p-2">HR (bpm)</th>
                  <th className="p-2">BP (mmHg)</th>
                  <th className="p-2">SpO2 (%)</th>
                  <th className="p-2">NRS Pain Scale</th>
                </tr>
              </thead>
              <tbody>
                {record.vitals.map((v: any, idx: number) => (
                  <tr key={idx} className={oc.tableRow}>
                    <td className="p-2 font-mono text-xs">{v.time}</td>
                    <td className="p-2 font-semibold text-slate-800">{v.hr}</td>
                    <td className="p-2 font-semibold text-slate-800">{v.bpSys}/{v.bpDia}</td>
                    <td className="p-2 font-semibold text-emerald-700">{v.spo2}%</td>
                    <td className="p-2 font-semibold text-amber-700">{v.painScore} / 10</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs italic text-slate-400">No PACU vitals logged yet</p>
        )}
      </div>

      <div className="grid gap-3">
        <label className="text-xs font-medium text-slate-600">Recovery Notes</label>
        <textarea className={oc.input} rows={2} value={recoveryNotes} onChange={(e) => setRecoveryNotes(e.target.value)} disabled={!canEdit || saving} />
        <label className="text-xs font-medium text-slate-600">PACU Nurse Name</label>
        <input className={oc.input} value={nurseName} onChange={(e) => setNurseName(e.target.value)} disabled={!canEdit || saving} />
      </div>

      {canEdit && (
        <button type="button" onClick={save} disabled={saving} className={`${oc.btnPrimary} mt-5`}>
          {saving ? "Saving..." : "Save PACU Record & Score"}
        </button>
      )}
    </OtSectionLayout>
  );
}