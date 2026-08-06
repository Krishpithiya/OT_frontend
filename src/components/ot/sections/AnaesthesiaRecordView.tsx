"use client";

import { useState, useEffect, useCallback } from "react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { getCaseById } from "@/lib/ot/mockStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { CasePickerLanding } from "../shared/CasePickerLanding";
import { useCaseFromParams } from "../shared/useCaseFromParams";
import { OtSectionLayout } from "../shared/OtSectionLayout";
import { CaseSummaryCard } from "../shared/CaseSummaryCard";
import { oc } from "../otStyles";
import { Loader2, Plus } from "lucide-react";

export function AnaesthesiaRecordView({ caseId: propCaseId }: { caseId?: string }) {
  const { caseId: paramCaseId, caseData } = useCaseFromParams();
  const caseId = propCaseId || paramCaseId;
  const showToast = useOtStore((s) => s.showToast);
  const { isEmbeddedSection, afterSectionSave } = useOtCaseSectionNav();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [record, setRecord] = useState<any>(null);

  const [form, setForm] = useState({
    asaGrade: "II",
    airwayAssessment: "Mallampati II",
    fastingStatus: "NPO since midnight",
    inductionAgents: "Propofol 150mg, Fentanyl 100mcg",
    maintenanceAgents: "Sevoflurane 2%",
    muscleRelaxants: "Rocuronium 50mg",
    airwayDevice: "ETT",
    ettSize: "7.5",
    cormackLehane: "Grade I",
    fluidsInMl: 1000,
    fluidsOutMl: 200,
    bloodLossMl: 100,
    urineOutputMl: 150,
    emergenceNotes: "Smooth emergence, extubated in OT",
    pacuHandover: "Vitals stable, maintain O2 at 2L/min",
  });

  // New Vital Form state
  const [showVitalForm, setShowVitalForm] = useState(false);
  const [vTime, setVTime] = useState("");
  const [vHr, setVHr] = useState(75);
  const [vBpSys, setVBpSys] = useState(120);
  const [vBpDia, setVBpDia] = useState(80);
  const [vSpo2, setVSpo2] = useState(99);
  const [vEtco2, setVEtco2] = useState(35);

  const fetchRecord = useCallback(async () => {
    if (!caseId) return;
    try {
      setLoading(true);
      const data = await otSchedulingService.getAnaesthesiaRecord(caseId);
      if (data) {
        setRecord(data);
        setForm({
          asaGrade: data.asaGrade || "II",
          airwayAssessment: data.airwayAssessment || "",
          fastingStatus: data.fastingStatus || "NPO since midnight",
          inductionAgents: data.inductionAgents || "",
          maintenanceAgents: data.maintenanceAgents || "",
          muscleRelaxants: data.muscleRelaxants || "",
          airwayDevice: data.airwayDevice || "ETT",
          ettSize: data.ettSize || "7.5",
          cormackLehane: data.cormackLehane || "Grade I",
          fluidsInMl: data.fluidsInMl || 0,
          fluidsOutMl: data.fluidsOutMl || 0,
          bloodLossMl: data.bloodLossMl || 0,
          urineOutputMl: data.urineOutputMl || 0,
          emergenceNotes: data.emergenceNotes || "",
          pacuHandover: data.pacuHandover || "",
        });
      }
    } catch (err) {
      console.error("Failed to load anaesthesia record:", err);
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    fetchRecord();
  }, [fetchRecord]);

  if (!caseId) return <CasePickerLanding title="Anaesthesia Record" basePath="/ot/anaesthesia" />;
  if (loading) return <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /><span className="ml-2 text-sm text-slate-500">Loading record...</span></div>;

  const save = async () => {
    try {
      setSaving(true);
      await otSchedulingService.saveAnaesthesiaRecord({
        caseId,
        ...form,
        administeredBy: "Attending Anaesthetist",
      });

      if (caseData) {
        if (!caseData.progress) caseData.progress = {};
        caseData.progress.anaesthesiaDone = true;
      }
      const storeCase = getCaseById(caseId);
      if (storeCase) {
        if (!storeCase.progress) storeCase.progress = {};
        storeCase.progress.anaesthesiaDone = true;
      }

      showToast("Anaesthesia record saved & completed");
      afterSectionSave();
    } catch (err) {
      console.error(err);
      showToast("Failed to save record", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAddVital = async () => {
    const timeStr = vTime || new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    try {
      await otSchedulingService.addAnaesthesiaVital({
        caseId,
        time: timeStr,
        hr: vHr,
        bpSys: vBpSys,
        bpDia: vBpDia,
        spo2: vSpo2,
        etco2: vEtco2,
      });
      showToast("Vital entry logged");
      setShowVitalForm(false);
      await fetchRecord();
    } catch (err) {
      showToast("Failed to log vital", "error");
    }
  };

  const fields = [
    ["asaGrade", "ASA Grade"], ["airwayAssessment", "Airway Assessment"], ["fastingStatus", "Fasting Status"],
    ["inductionAgents", "Induction Agents"], ["maintenanceAgents", "Maintenance"], ["muscleRelaxants", "Muscle Relaxants"],
    ["airwayDevice", "Airway Device"], ["ettSize", "ETT Size"], ["cormackLehane", "Cormack-Lehane"],
  ] as const;

  const formPanel = (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map(([key, label]) => (
          <div key={key}>
            <label className="text-xs font-medium text-[var(--rcv-text-muted)]">{label}</label>
            <input className={oc.input} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </div>
        ))}
        {(["fluidsInMl", "fluidsOutMl", "bloodLossMl", "urineOutputMl"] as const).map((key) => (
          <div key={key}>
            <label className="text-xs font-medium text-[var(--rcv-text-muted)]">{key}</label>
            <input type="number" className={oc.input} value={form[key]} onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) })} />
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-3">
        <label className="text-xs font-medium text-slate-600">Emergence Notes</label>
        <textarea className={oc.input} rows={2} placeholder="Emergence notes" value={form.emergenceNotes} onChange={(e) => setForm({ ...form, emergenceNotes: e.target.value })} />
        <label className="text-xs font-medium text-slate-600">PACU Handover Notes</label>
        <textarea className={oc.input} rows={2} placeholder="PACU handover" value={form.pacuHandover} onChange={(e) => setForm({ ...form, pacuHandover: e.target.value })} />
      </div>

      {/* Intraop Vitals Table & Log Form */}
      <div className="mt-6 border-t border-slate-200 pt-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-800">Intraop Vitals Log</h3>
          <button type="button" onClick={() => setShowVitalForm(!showVitalForm)} className={`${oc.btnSecondary} text-xs inline-flex items-center gap-1`}>
            <Plus className="h-3.5 w-3.5" /> Log Vitals
          </button>
        </div>

        {showVitalForm && (
          <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-bold text-slate-700 mb-2">New Vital Entry</p>
            <div className="grid gap-2 grid-cols-2 sm:grid-cols-6">
              <label className="text-[11px]">Time<input className={oc.input} placeholder="10:15 AM" value={vTime} onChange={(e) => setVTime(e.target.value)} /></label>
              <label className="text-[11px]">HR<input type="number" className={oc.input} value={vHr} onChange={(e) => setVHr(+e.target.value)} /></label>
              <label className="text-[11px]">BP Sys<input type="number" className={oc.input} value={vBpSys} onChange={(e) => setVBpSys(+e.target.value)} /></label>
              <label className="text-[11px]">BP Dia<input type="number" className={oc.input} value={vBpDia} onChange={(e) => setVBpDia(+e.target.value)} /></label>
              <label className="text-[11px]">SpO2 %<input type="number" className={oc.input} value={vSpo2} onChange={(e) => setVSpo2(+e.target.value)} /></label>
              <label className="text-[11px]">EtCO2<input type="number" className={oc.input} value={vEtco2} onChange={(e) => setVEtco2(+e.target.value)} /></label>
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
                  <th className="p-2">EtCO2</th>
                </tr>
              </thead>
              <tbody>
                {record.vitals.map((v: any, idx: number) => (
                  <tr key={idx} className={oc.tableRow}>
                    <td className="p-2 font-mono text-xs">{v.time}</td>
                    <td className="p-2 font-semibold text-slate-800">{v.hr}</td>
                    <td className="p-2 font-semibold text-slate-800">{v.bpSys}/{v.bpDia}</td>
                    <td className="p-2 font-semibold text-emerald-700">{v.spo2}%</td>
                    <td className="p-2">{v.etco2}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs italic text-slate-400">No intraop vitals logged yet</p>
        )}
      </div>

      <button type="button" onClick={save} disabled={saving} className={`${oc.btnPrimary} mt-6`}>
        {saving ? "Saving..." : "Save & Complete Record"}
      </button>
    </>
  );

  if (isEmbeddedSection) {
    return (
      <OtSectionLayout title="Anaesthesia Record" caseData={caseData}>
        {formPanel}
      </OtSectionLayout>
    );
  }

  return (
    <div className={oc.pageFull}>
      {caseData && <CaseSummaryCard c={caseData} />}
      <div className={`${oc.panel} mt-4`}>
        <h2 className="mb-4 text-lg font-bold">Anaesthesia Record</h2>
        {formPanel}
      </div>
    </div>
  );
}