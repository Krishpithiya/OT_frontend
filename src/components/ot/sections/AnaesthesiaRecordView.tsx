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
import {
  Loader2,
  Plus,
  Lock,
  FileSearch,
  Stethoscope,
  HeartPulse,
  Activity,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  UserCheck,
  Trash2,
  ShieldCheck,
  Check
} from "lucide-react";

export interface ReferralItem {
  id?: string;
  specialty: string;
  clearanceStatus: "Cleared" | "HighRiskCleared" | "Conditional" | "Deferred";
  clearedByDoctor: string;
  clinicalInstructions: string;
}

export function AnaesthesiaRecordView({ caseId: propCaseId }: { caseId?: string }) {
  const { caseId: paramCaseId, caseData } = useCaseFromParams();
  const caseId = propCaseId || paramCaseId;
  const showToast = useOtStore((s) => s.showToast);
  const { isEmbeddedSection, afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const canEdit = canEditSection("anaesthesia");
  const ownerRole = getOwnerRoleName("anaesthesia");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [record, setRecord] = useState<any>(null);

  // Active Tab
  const [activeTab, setActiveTab] = useState<"investigations" | "intraop" | "vitals">("investigations");

  // Preserved Intraop & Emergence Form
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

  // NEW: Investigation Review State
  const [investigations, setInvestigations] = useState({
    hematologyNotes: "Hb: 12.8 g/dL, Platelets: 240,000/mcL, PT/INR: 1.0 (Normal Coagulation)",
    biochemistryNotes: "K+: 4.1 mmol/L, Na+: 138 mmol/L, Creatinine: 0.9 mg/dL, Fasting Sugar: 110 mg/dL",
    ecgFindings: "12-Lead ECG: Normal Sinus Rhythm (HR 74 bpm, No ST-T changes)",
    echoLvefPercent: "60",
    echoNotes: "2D Echo: LVEF 60%, Good LV Systolic Function, No RWMA or Valvular Lesions",
    chestXrayNotes: "Chest X-Ray: Clear lung fields, Normal cardiothoracic ratio",
    bloodCrossMatchStatus: "2 Units PRBC cross-matched and reserved in Blood Bank",
  });

  // NEW: Specialty Referrals List State
  const [referrals, setReferrals] = useState<ReferralItem[]>([
    {
      specialty: "Cardiology",
      clearanceStatus: "Cleared",
      clearedByDoctor: "Dr. A. K. Mehta (Cardiologist)",
      clinicalInstructions: "Fit for GA. Continue Beta-Blocker on morning of surgery. Maintain MAP > 65 mmHg.",
    },
    {
      specialty: "Pulmonology",
      clearanceStatus: "Cleared",
      clearedByDoctor: "Dr. S. Roy (Pulmonologist)",
      clinicalInstructions: "Fit for GA with ETT. Give Duolin nebulization 30 mins prior to induction.",
    },
  ]);

  // New Referral Entry Modal/Form State
  const [showAddReferral, setShowAddReferral] = useState(false);
  const [refSpecialty, setRefSpecialty] = useState("Cardiology");
  const [refStatus, setRefStatus] = useState<"Cleared" | "HighRiskCleared" | "Conditional" | "Deferred">("Cleared");
  const [refDoctor, setRefDoctor] = useState("Dr. Specialist");
  const [refNotes, setRefNotes] = useState("");

  // Intraop Vitals Form State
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

        if (data.investigationReview) {
          setInvestigations({
            hematologyNotes: data.investigationReview.hematologyNotes || "",
            biochemistryNotes: data.investigationReview.biochemistryNotes || "",
            ecgFindings: data.investigationReview.ecgFindings || "",
            echoLvefPercent: data.investigationReview.echoLvefPercent ? String(data.investigationReview.echoLvefPercent) : "60",
            echoNotes: data.investigationReview.echoNotes || "",
            chestXrayNotes: data.investigationReview.chestXrayNotes || "",
            bloodCrossMatchStatus: data.investigationReview.bloodCrossMatchStatus || "",
          });
        }

        if (data.referralReviews && Array.isArray(data.referralReviews) && data.referralReviews.length > 0) {
          setReferrals(data.referralReviews);
        }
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
  if (loading)
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        <span className="ml-2 text-sm text-slate-500 font-medium">Loading Anaesthesia Record & Reviews...</span>
      </div>
    );

  const handleAddReferral = () => {
    if (!refSpecialty || !refDoctor) {
      showToast("Specialty and Doctor Name are required", "error");
      return;
    }
    const newRef: ReferralItem = {
      specialty: refSpecialty,
      clearanceStatus: refStatus,
      clearedByDoctor: refDoctor,
      clinicalInstructions: refNotes,
    };
    setReferrals([...referrals, newRef]);
    setShowAddReferral(false);
    setRefNotes("");
    showToast(`${refSpecialty} referral clearance recorded`);
  };

  const handleRemoveReferral = (index: number) => {
    setReferrals(referrals.filter((_, i) => i !== index));
  };

  const save = async () => {
    if (!canEdit) return;
    try {
      setSaving(true);
      const payload = {
        caseId,
        ...form,
        investigationReview: {
          ...investigations,
          echoLvefPercent: Number(investigations.echoLvefPercent) || 60,
          reviewedBy: "Attending Anaesthetist",
          reviewedAt: new Date().toISOString(),
        },
        referralReviews: referrals,
        administeredBy: "Attending Anaesthetist",
      };

      await otSchedulingService.saveAnaesthesiaRecord(payload);

      if (caseData) {
        if (!caseData.progress) caseData.progress = {};
        caseData.progress.anaesthesiaDone = true;
      }
      const storeCase = getCaseById(caseId);
      if (storeCase) {
        if (!storeCase.progress) storeCase.progress = {};
        storeCase.progress.anaesthesiaDone = true;
      }

      showToast("Anaesthesia Record & Specialty Reviews saved successfully");
      afterSectionSave();
    } catch (err) {
      console.error(err);
      showToast("Failed to save anaesthesia record", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAddVital = async () => {
    if (!canEdit) return;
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
    ["asaGrade", "ASA Physical Status"], ["airwayAssessment", "Airway Assessment"], ["fastingStatus", "Fasting Status"],
    ["inductionAgents", "Induction Agents"], ["maintenanceAgents", "Maintenance"], ["muscleRelaxants", "Muscle Relaxants"],
    ["airwayDevice", "Airway Device"], ["ettSize", "ETT Size"], ["cormackLehane", "Cormack-Lehane Grade"],
  ] as const;

  const formPanel = (
    <div className="space-y-6">
      {/* 3-Tab Navigation Bar */}
      <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1.5 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab("investigations")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg transition-all ${
            activeTab === "investigations"
              ? "bg-white text-indigo-700 font-bold shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <FileSearch className="h-4 w-4" />
          1. Investigation & Specialty Referral Reviews
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("intraop")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg transition-all ${
            activeTab === "intraop"
              ? "bg-white text-indigo-700 font-bold shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Stethoscope className="h-4 w-4" />
          2. Intraoperative Anaesthesia Management
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("vitals")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg transition-all ${
            activeTab === "vitals"
              ? "bg-white text-indigo-700 font-bold shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Activity className="h-4 w-4" />
          3. Intraop Vitals Logger & Emergence
        </button>
      </div>

      {/* TAB 1: INVESTIGATION REVIEW & SPECIALTY REFERRAL CLEARANCE */}
      {activeTab === "investigations" && (
        <div className="space-y-6">
          {/* SECTION A: DIAGNOSTIC INVESTIGATION REVIEW */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
              <FileSearch className="h-4 w-4 text-indigo-600" />
              Pre-Anaesthetic Diagnostic Investigation Review
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Hematology & Coagulation Profile (Hb, Platelets, PT/INR)
                </label>
                <textarea
                  className={oc.input}
                  rows={2}
                  value={investigations.hematologyNotes}
                  onChange={(e) => setInvestigations({ ...investigations, hematologyNotes: e.target.value })}
                  disabled={!canEdit || saving}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Biochemistry, Electrolytes & Sugar (Na/K, Creatinine, Sugar)
                </label>
                <textarea
                  className={oc.input}
                  rows={2}
                  value={investigations.biochemistryNotes}
                  onChange={(e) => setInvestigations({ ...investigations, biochemistryNotes: e.target.value })}
                  disabled={!canEdit || saving}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  12-Lead ECG Findings
                </label>
                <input
                  className={oc.input}
                  value={investigations.ecgFindings}
                  onChange={(e) => setInvestigations({ ...investigations, ecgFindings: e.target.value })}
                  disabled={!canEdit || saving}
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-1">
                  <label className="text-xs font-bold text-slate-700 block mb-1">2D Echo LVEF %</label>
                  <input
                    type="number"
                    className={oc.input}
                    placeholder="60"
                    value={investigations.echoLvefPercent}
                    onChange={(e) => setInvestigations({ ...investigations, echoLvefPercent: e.target.value })}
                    disabled={!canEdit || saving}
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-slate-700 block mb-1">Echo Valvular/RWMA Findings</label>
                  <input
                    className={oc.input}
                    value={investigations.echoNotes}
                    onChange={(e) => setInvestigations({ ...investigations, echoNotes: e.target.value })}
                    disabled={!canEdit || saving}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Chest X-Ray / Diagnostic Imaging Notes
                </label>
                <input
                  className={oc.input}
                  value={investigations.chestXrayNotes}
                  onChange={(e) => setInvestigations({ ...investigations, chestXrayNotes: e.target.value })}
                  disabled={!canEdit || saving}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Blood Bank Cross-Match & Reserve Status
                </label>
                <input
                  className={oc.input}
                  value={investigations.bloodCrossMatchStatus}
                  onChange={(e) => setInvestigations({ ...investigations, bloodCrossMatchStatus: e.target.value })}
                  disabled={!canEdit || saving}
                />
              </div>
            </div>
          </div>

          {/* SECTION B: SPECIALTY REFERRAL CLEARANCES */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <HeartPulse className="h-4 w-4 text-indigo-600" />
                Specialty Referral Clearances (Cardiac, Pulmonary, Endocrine, Nephrology)
              </h3>

              {canEdit && (
                <button
                  type="button"
                  onClick={() => setShowAddReferral(true)}
                  className="inline-flex items-center gap-1 rounded bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Specialty Clearance
                </button>
              )}
            </div>

            {/* ADD REFERRAL FORM MODAL / CARD */}
            {showAddReferral && canEdit && (
              <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 p-4 space-y-3">
                <p className="text-xs font-bold text-indigo-900">Record New Specialty Referral Clearance</p>
                <div className="grid gap-3 sm:grid-cols-3 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Specialty</label>
                    <select
                      className={oc.input}
                      value={refSpecialty}
                      onChange={(e) => setRefSpecialty(e.target.value)}
                    >
                      <option value="Cardiology">Cardiology (Cardiac)</option>
                      <option value="Pulmonology">Pulmonology (Respiratory)</option>
                      <option value="Endocrinology">Endocrinology (Diabetes/Thyroid)</option>
                      <option value="Nephrology">Nephrology (Renal)</option>
                      <option value="Neurology">Neurology</option>
                      <option value="Other">Other Specialty</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Clearance Status</label>
                    <select
                      className={oc.input}
                      value={refStatus}
                      onChange={(e) => setRefStatus(e.target.value as any)}
                    >
                      <option value="Cleared">Cleared for Surgery</option>
                      <option value="HighRiskCleared">Cleared with High Risk</option>
                      <option value="Conditional">Conditional Clearance</option>
                      <option value="Deferred">Deferred / Not Fit</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Consultant Doctor Name</label>
                    <input
                      className={oc.input}
                      placeholder="e.g. Dr. Mehta (Cardiologist)"
                      value={refDoctor}
                      onChange={(e) => setRefDoctor(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Clinical Instructions & Intra-Op Advice</label>
                  <textarea
                    rows={2}
                    className={oc.input}
                    placeholder="Specific intra-op management advice, drug bridging, or monitoring instructions..."
                    value={refNotes}
                    onChange={(e) => setRefNotes(e.target.value)}
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button type="button" onClick={() => setShowAddReferral(false)} className="rounded bg-white px-3 py-1 text-xs border text-slate-600">
                    Cancel
                  </button>
                  <button type="button" onClick={handleAddReferral} className="rounded bg-indigo-600 px-3 py-1 text-xs font-bold text-white">
                    Save Clearance
                  </button>
                </div>
              </div>
            )}

            {/* REFERRALS LIST */}
            <div className="grid gap-3 sm:grid-cols-2">
              {referrals.map((ref, idx) => (
                <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2 relative">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-indigo-600" />
                      {ref.specialty} Referral Clearance
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          ref.clearanceStatus === "Cleared"
                            ? "bg-emerald-100 text-emerald-800"
                            : ref.clearanceStatus === "HighRiskCleared"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {ref.clearanceStatus}
                      </span>
                      {canEdit && (
                        <button type="button" onClick={() => handleRemoveReferral(idx)} className="text-slate-400 hover:text-rose-600">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs font-medium text-slate-700">Cleared By: {ref.clearedByDoctor || "Consultant"}</p>
                  <p className="text-xs text-slate-600 bg-white p-2 rounded border border-slate-100 italic">
                    "{ref.clinicalInstructions || "No specific intra-op advice."}"
                  </p>
                </div>
              ))}

              {referrals.length === 0 && (
                <div className="sm:col-span-2 text-center py-6 text-xs text-slate-400 italic">
                  No specialty referral clearances recorded yet. Click "Add Specialty Clearance" above if applicable.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INTRAOPERATIVE MANAGEMENT (PRESERVED) */}
      {activeTab === "intraop" && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">
            Intraoperative Anaesthesia & Airway Management
          </h3>

          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            {fields.map(([key, label]) => (
              <div key={key}>
                <label className="font-semibold text-slate-700 block mb-1">{label}</label>
                <input className={oc.input} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} disabled={!canEdit || saving} />
              </div>
            ))}
            {(["fluidsInMl", "fluidsOutMl", "bloodLossMl", "urineOutputMl"] as const).map((key) => (
              <div key={key}>
                <label className="font-semibold text-slate-700 block mb-1">{key}</label>
                <input type="number" className={oc.input} value={form[key]} onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) })} disabled={!canEdit || saving} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: VITALS LOGGER & EMERGENCE (PRESERVED) */}
      {activeTab === "vitals" && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">
              Emergence & PACU Handover Notes
            </h3>
            <div className="grid gap-3">
              <label className="text-xs font-semibold text-slate-700">Emergence Notes</label>
              <textarea className={oc.input} rows={2} placeholder="Emergence notes" value={form.emergenceNotes} onChange={(e) => setForm({ ...form, emergenceNotes: e.target.value })} disabled={!canEdit || saving} />
              <label className="text-xs font-semibold text-slate-700">PACU Handover Notes</label>
              <textarea className={oc.input} rows={2} placeholder="PACU handover" value={form.pacuHandover} onChange={(e) => setForm({ ...form, pacuHandover: e.target.value })} disabled={!canEdit || saving} />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Activity className="h-4 w-4 text-indigo-600" />
                Intraoperative Vitals Log
              </h3>
              {canEdit && (
                <button type="button" onClick={() => setShowVitalForm(!showVitalForm)} className={`${oc.btnSecondary} text-xs inline-flex items-center gap-1`}>
                  <Plus className="h-3.5 w-3.5" /> Log Vitals Entry
                </button>
              )}
            </div>

            {showVitalForm && canEdit && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-2">
                <p className="font-bold text-slate-700">New Intraop Vital Entry</p>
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
        </div>
      )}

      {/* Save Button Footer */}
      {canEdit && (
        <div className="flex justify-end pt-3">
          <button type="button" onClick={save} disabled={saving} className={`${oc.btnPrimary} flex items-center gap-1.5`}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            Save & Complete Anaesthesia Record
          </button>
        </div>
      )}
    </div>
  );

  if (isEmbeddedSection) {
    return (
      <OtSectionLayout title="Anaesthesia Record & Reviews" caseData={caseData} isReadOnly={!canEdit} ownerRole={ownerRole}>
        {formPanel}
      </OtSectionLayout>
    );
  }

  return (
    <div className={oc.pageFull}>
      {caseData && <CaseSummaryCard c={caseData} />}
      <div className={`${oc.panel} mt-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-lg font-bold">Anaesthesia Record & Specialty Reviews</h2>
          {!canEdit && (
            <div className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
              <Lock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              <span>Read-Only Mode (Editable by <strong>{ownerRole}</strong>)</span>
            </div>
          )}
        </div>
        {formPanel}
      </div>
    </div>
  );
}