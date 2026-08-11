"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Truck,
  MapPin,
  ArrowRight,
  Lock,
  CheckCircle2,
  AlertTriangle,
  ClipboardCheck,
  UserCheck,
  Stethoscope,
  FileCheck,
  ShieldCheck,
  Activity,
  User,
  Clock,
  ChevronRight,
  Loader2,
  Check
} from "lucide-react";
import { getCaseById, getConsents, getAnaesthesiaClearance } from "@/lib/ot/mockStore";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtRefresh } from "@/lib/ot/useOtData";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { oc } from "../otStyles";

const STATUS_FLOW = ["Requested", "ChecklistPending", "InTransit", "Arrived", "Completed"] as const;

const STATUS_LABEL: Record<string, string> = {
  Requested: "Transport Requested",
  ChecklistPending: "Pre-Transport Clearance",
  InTransit: "In Transit to OT",
  Arrived: "Arrived @ OT Holding",
  Completed: "Handover Completed",
};

export interface PreTransportChecklistState {
  identityVerified: boolean;
  investigationsReady: boolean;
  surgeonOrdersCompleted: boolean;
  consentVerified: boolean;
  anesthesiaFitnessCleared: boolean;
  verifiedByNurse: string;
}

export function CaseTransportPanel({ caseId, caseData }: { caseId: string; caseData?: any }) {
  useOtRefresh(10000);
  const showToast = useOtStore((s) => s.showToast);
  const { canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const canEdit = canEditSection("transport");
  const ownerRole = getOwnerRoleName("transport");

  const c = caseData || getCaseById(caseId);

  const [transport, setTransport] = useState<any | null>(null);
  const [fromLocation, setFromLocation] = useState(c?.wardBed ?? "Ward 3B / Bed 04");
  const [toLocation, setToLocation] = useState("OT Holding Bay 1");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Pre-Transport Clinical Sequence Checklist State
  const [checklist, setChecklist] = useState<PreTransportChecklistState>({
    identityVerified: false,
    investigationsReady: false,
    surgeonOrdersCompleted: false,
    consentVerified: false,
    anesthesiaFitnessCleared: false,
    verifiedByNurse: "Sr. Nurse Mary",
  });

  // Transfer Vitals
  const [vitals, setVitals] = useState({
    bp: "120/80",
    pulse: "76",
    spo2: "98",
  });

  // Escort Staff
  const [escort, setEscort] = useState({
    nurseOrDoctorName: "Dr. Resident Kumar",
    transportAttendantName: "Attendant Ramesh",
  });

  const syncProgress = useCallback((isDone: boolean) => {
    if (c) {
      if (!c.progress) c.progress = {};
      c.progress.transportDone = isDone;
    }
    const storeCase = getCaseById(caseId);
    if (storeCase) {
      if (!storeCase.progress) storeCase.progress = {};
      storeCase.progress.transportDone = isDone;
    }
  }, [c, caseId]);

  // Auto-fill checklist based on existing consent & PAC records
  const autoEvaluateRecords = useCallback(() => {
    const existingConsents = getConsents(caseId);
    const surgicalOk = existingConsents.some((x) => x.consentType === "Surgical" && ((x as any).status === "Obtained" || (x as any).status === "Waived (Emergency)" || !!x.signedBy));
    const anaesthesiaOk = existingConsents.some((x) => x.consentType === "Anaesthesia" && ((x as any).status === "Obtained" || (x as any).status === "Waived (Emergency)" || !!x.signedBy));

    const isConsentCleared = Boolean(c?.progress?.consentSigned || (surgicalOk && anaesthesiaOk));

    const clearance = getAnaesthesiaClearance(caseId);
    const isPacCleared = Boolean(c?.progress?.pacDone || clearance?.status === "Cleared");

    setChecklist((prev) => ({
      ...prev,
      consentVerified: prev.consentVerified || isConsentCleared,
      anesthesiaFitnessCleared: prev.anesthesiaFitnessCleared || isPacCleared,
    }));
  }, [caseId, c?.progress?.consentSigned, c?.progress?.pacDone]);

  const fetchTransport = useCallback(async () => {
    try {
      setLoading(true);
      const list = await otSchedulingService.getTransports();
      if (list && Array.isArray(list)) {
        const found = list.find((t: any) => t.caseId === caseId || t.caseNumber === caseId);
        if (found) {
          setTransport(found);
          if (found.preTransportChecklist) {
            setChecklist((prev) => ({
              ...prev,
              ...found.preTransportChecklist,
            }));
          }
          if (found.transferVitals) {
            setVitals({
              bp: found.transferVitals.bp || "120/80",
              pulse: found.transferVitals.pulse ? String(found.transferVitals.pulse) : "76",
              spo2: found.transferVitals.spo2 ? String(found.transferVitals.spo2) : "98",
            });
          }
          if (found.escortStaff) {
            setEscort({
              nurseOrDoctorName: found.escortStaff.nurseOrDoctorName || "Dr. Resident Kumar",
              transportAttendantName: found.escortStaff.transportAttendantName || "Attendant Ramesh",
            });
          }
          if (found.status === "Completed" || found.status === "Arrived") {
            syncProgress(true);
          }
        }
      }
      autoEvaluateRecords();
    } catch (err) {
      console.warn("Failed to load transport from API:", err);
    } finally {
      setLoading(false);
    }
  }, [caseId, syncProgress, autoEvaluateRecords]);

  useEffect(() => {
    fetchTransport();
  }, [fetchTransport]);

  if (!c) return null;

  const isChecklistAllCleared =
    checklist.identityVerified &&
    checklist.investigationsReady &&
    checklist.surgeonOrdersCompleted &&
    checklist.consentVerified &&
    checklist.anesthesiaFitnessCleared;

  const requestTransport = async () => {
    if (!canEdit) return;
    try {
      setSubmitting(true);
      const payloadExtra = {
        preTransportChecklist: checklist,
        transferVitals: {
          bp: vitals.bp,
          pulse: Number(vitals.pulse) || 76,
          spo2: Number(vitals.spo2) || 98,
        },
        escortStaff: escort,
      };
      const res = await otSchedulingService.createTransport(caseId, fromLocation, toLocation, checklist.verifiedByNurse || "Ward Nurse", payloadExtra);
      setTransport(res);
      showToast("Patient Transport request & pre-dispatch checklist initiated");
      await fetchTransport();
    } catch (err) {
      console.error("Failed to request transport:", err);
      showToast("Failed to request transport", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const saveChecklistAndVitals = async () => {
    if (!canEdit || !transport) return;
    try {
      setSubmitting(true);
      const tid = transport.transportId || transport._id;
      const targetStatus = isChecklistAllCleared && transport.status === "Requested" ? "ChecklistPending" : transport.status;

      const res = await otSchedulingService.updateTransportStatus(tid, targetStatus, undefined, {
        preTransportChecklist: checklist,
        transferVitals: {
          bp: vitals.bp,
          pulse: Number(vitals.pulse) || 76,
          spo2: Number(vitals.spo2) || 98,
        },
        escortStaff: escort,
      });

      setTransport(res || { ...transport, status: targetStatus, preTransportChecklist: checklist });
      showToast("Pre-transport clinical checklist & vitals updated");
    } catch (err) {
      console.error("Failed to update transport checklist:", err);
      showToast("Failed to update transport checklist", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const updateStatusExplicitly = async (targetStatus: string) => {
    if (!canEdit || !transport) return;
    if (targetStatus === "InTransit" && !isChecklistAllCleared) {
      showToast("Cannot dispatch patient! All 5 pre-transport clinical checks must be verified first.", "error");
      return;
    }

    try {
      setSubmitting(true);
      const tid = transport.transportId || transport._id;
      const res = await otSchedulingService.updateTransportStatus(tid, targetStatus, undefined, {
        preTransportChecklist: checklist,
        transferVitals: {
          bp: vitals.bp,
          pulse: Number(vitals.pulse) || 76,
          spo2: Number(vitals.spo2) || 98,
        },
        escortStaff: escort,
      });

      setTransport(res || { ...transport, status: targetStatus });
      const isDone = targetStatus === "Completed" || targetStatus === "Arrived";
      syncProgress(isDone);
      showToast(`Transport stage advanced → ${STATUS_LABEL[targetStatus] || targetStatus}`);
    } catch (err) {
      console.error("Failed to advance transport stage:", err);
      showToast("Failed to update transport stage", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const stepIdx = transport ? STATUS_FLOW.indexOf(transport.status as typeof STATUS_FLOW[number]) : -1;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
        <span className="ml-2 text-sm text-slate-500 font-medium">Loading clinical transport sequence...</span>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {!canEdit && (
        <div className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
          <Lock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
          <span>Read-Only Mode (Editable by <strong>{ownerRole}</strong>)</span>
        </div>
      )}

      {/* Route & Progress Stepper Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700">
              <Truck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Patient OT Transport & Clinical Dispatch</h3>
              <p className="text-xs text-slate-500">
                Route: <strong>{fromLocation}</strong> → <strong>{toLocation}</strong>
              </p>
            </div>
          </div>

          {transport && (
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                transport.status === "Completed" || transport.status === "Arrived"
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                  : transport.status === "InTransit"
                  ? "bg-blue-100 text-blue-800 border border-blue-200"
                  : "bg-amber-100 text-amber-800 border border-amber-200"
              }`}
            >
              {STATUS_LABEL[transport.status] || transport.status}
            </span>
          )}
        </div>

        {/* Stage Timeline */}
        {transport && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
            {STATUS_FLOW.map((s, idx) => {
              const isCurrent = idx === stepIdx;
              const isPassed = idx <= stepIdx;

              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => canEdit && updateStatusExplicitly(s)}
                  disabled={!canEdit || submitting}
                  className={`p-2 rounded-lg border text-left transition-all ${
                    isCurrent
                      ? "border-indigo-600 bg-indigo-50/90 text-indigo-900 ring-2 ring-indigo-500/20 font-bold"
                      : isPassed
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900 font-semibold"
                      : "border-slate-200 bg-slate-50 text-slate-400 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono">Step 0{idx + 1}</span>
                    {isPassed ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Clock className="h-3.5 w-3.5 opacity-40" />}
                  </div>
                  <div className="text-xs mt-1 truncate">{STATUS_LABEL[s]}</div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 5-STEP PRE-TRANSPORT CLINICAL CHECKLIST */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-indigo-600" />
            Pre-Transport Clinical Clearance Checklist (5-Step Sequence)
          </h4>
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded ${
              isChecklistAllCleared ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
            }`}
          >
            {isChecklistAllCleared ? "5 / 5 Cleared for Transit" : "Clearing Requirements..."}
          </span>
        </div>

        <div className="space-y-2.5">
          {/* STEP 1: IDENTITY CHECK */}
          <label className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50/70 hover:bg-slate-50 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={checklist.identityVerified}
              onChange={(e) => setChecklist({ ...checklist, identityVerified: e.target.checked })}
              disabled={!canEdit || submitting}
              className="mt-1 rounded text-indigo-600 focus:ring-indigo-500"
            />
            <div className="text-xs">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <UserCheck className="h-4 w-4 text-indigo-600" />
                1. Patient Identity Check (2 Identifiers Verified)
              </span>
              <p className="text-slate-500 mt-0.5">
                Confirmed Patient Full Name ({c.patientName}) & UHID ({c.uhid}) against barcode wristband attached on patient's arm.
              </p>
            </div>
          </label>

          {/* STEP 2: INVESTIGATIONS FOLLOW-UP */}
          <label className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50/70 hover:bg-slate-50 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={checklist.investigationsReady}
              onChange={(e) => setChecklist({ ...checklist, investigationsReady: e.target.checked })}
              disabled={!canEdit || submitting}
              className="mt-1 rounded text-indigo-600 focus:ring-indigo-500"
            />
            <div className="text-xs">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <FileCheck className="h-4 w-4 text-indigo-600" />
                2. Follow-up of All Investigations & Reports
              </span>
              <p className="text-slate-500 mt-0.5">
                Verified availability of CBC/Blood reports, ECG, Chest X-Ray/CT imaging films, and blood cross-match reservation in file.
              </p>
            </div>
          </label>

          {/* STEP 3: SURGEON'S PRE-OP ORDERS */}
          <label className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50/70 hover:bg-slate-50 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={checklist.surgeonOrdersCompleted}
              onChange={(e) => setChecklist({ ...checklist, surgeonOrdersCompleted: e.target.checked })}
              disabled={!canEdit || submitting}
              className="mt-1 rounded text-indigo-600 focus:ring-indigo-500"
            />
            <div className="text-xs">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                3. Follow-up of Surgeon's Pre-Op Orders
              </span>
              <p className="text-slate-500 mt-0.5">
                Surgical site marked & verified, NPO (Fasting hours) confirmed, pre-op skin preparation & morning medications administered.
              </p>
            </div>
          </label>

          {/* STEP 4: CONSENT CHECK */}
          <label className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50/70 hover:bg-slate-50 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={checklist.consentVerified}
              onChange={(e) => setChecklist({ ...checklist, consentVerified: e.target.checked })}
              disabled={!canEdit || submitting}
              className="mt-1 rounded text-indigo-600 focus:ring-indigo-500"
            />
            <div className="text-xs">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-indigo-600" />
                4. Consent Check (Surgical & Anaesthesia Consents)
              </span>
              <p className="text-slate-500 mt-0.5">
                Confirmed legally binding Surgical and Anaesthesia consent forms are signed, witnessed, and attached to patient chart.
              </p>
            </div>
          </label>

          {/* STEP 5: ANAESTHESIA FITNESS CLEARANCE */}
          <label className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50/70 hover:bg-slate-50 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={checklist.anesthesiaFitnessCleared}
              onChange={(e) => setChecklist({ ...checklist, anesthesiaFitnessCleared: e.target.checked })}
              disabled={!canEdit || submitting}
              className="mt-1 rounded text-indigo-600 focus:ring-indigo-500"
            />
            <div className="text-xs">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <Stethoscope className="h-4 w-4 text-indigo-600" />
                5. Follow-up of Anaesthesia Fitness (PAC Clearance)
              </span>
              <p className="text-slate-500 mt-0.5">
                Anaesthesia pre-op evaluation completed by doctor; patient declared "Cleared for Surgery" with documented ASA Grade.
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* TRANSFER VITALS & ESCORT STAFF DETAILS */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Transfer Vitals */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
            <Activity className="h-4 w-4 text-indigo-600" />
            Pre-Transfer Vitals (Recorded at Ward Dispatch)
          </h4>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div>
              <label className="font-semibold text-slate-600 block mb-1">Blood Pressure</label>
              <input
                className={oc.input}
                placeholder="120/80"
                value={vitals.bp}
                onChange={(e) => setVitals({ ...vitals, bp: e.target.value })}
                disabled={!canEdit || submitting}
              />
            </div>
            <div>
              <label className="font-semibold text-slate-600 block mb-1">Pulse (bpm)</label>
              <input
                type="number"
                className={oc.input}
                placeholder="76"
                value={vitals.pulse}
                onChange={(e) => setVitals({ ...vitals, pulse: e.target.value })}
                disabled={!canEdit || submitting}
              />
            </div>
            <div>
              <label className="font-semibold text-slate-600 block mb-1">SpO2 (%)</label>
              <input
                type="number"
                className={oc.input}
                placeholder="98"
                value={vitals.spo2}
                onChange={(e) => setVitals({ ...vitals, spo2: e.target.value })}
                disabled={!canEdit || submitting}
              />
            </div>
          </div>
        </div>

        {/* Escort Details */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
            <User className="h-4 w-4 text-indigo-600" />
            Transfer Escort Staff & Verifying Nurse
          </h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label className="font-semibold text-slate-600 block mb-1">Ward Nurse / Doctor Escort</label>
              <input
                className={oc.input}
                placeholder="Escort Nurse Name"
                value={escort.nurseOrDoctorName}
                onChange={(e) => setEscort({ ...escort, nurseOrDoctorName: e.target.value })}
                disabled={!canEdit || submitting}
              />
            </div>
            <div>
              <label className="font-semibold text-slate-600 block mb-1">Transport Attendant / Orderly</label>
              <input
                className={oc.input}
                placeholder="Attendant Name"
                value={escort.transportAttendantName}
                onChange={(e) => setEscort({ ...escort, transportAttendantName: e.target.value })}
                disabled={!canEdit || submitting}
              />
            </div>
          </div>
        </div>
      </div>

      {/* DISPATCH ACTION & GATEKEEPER BANNER */}
      {canEdit && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          {!isChecklistAllCleared ? (
            <div className="flex items-center gap-2 text-amber-800 text-xs font-semibold">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
              <span>Verify all 5 checklist requirements above to enable Patient Dispatch to OT.</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-emerald-800 text-xs font-semibold">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Clinical Dispatch Requirements Cleared! Ready to initiate transit.</span>
            </div>
          )}

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {!transport ? (
              <button
                type="button"
                onClick={requestTransport}
                disabled={submitting}
                className={`${oc.btnPrimary} w-full sm:w-auto flex items-center justify-center gap-1.5`}
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Truck className="h-4 w-4" />}
                Initiate Patient Transport
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={saveChecklistAndVitals}
                  disabled={submitting}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 w-full sm:w-auto"
                >
                  Save Checklist Updates
                </button>

                {transport.status !== "Completed" && (
                  <button
                    type="button"
                    onClick={() => updateStatusExplicitly("InTransit")}
                    disabled={submitting || !isChecklistAllCleared}
                    className={`rounded-lg px-4 py-2 text-xs font-bold text-white flex items-center justify-center gap-1.5 w-full sm:w-auto transition-all ${
                      isChecklistAllCleared ? "bg-indigo-600 hover:bg-indigo-700 shadow-sm" : "bg-slate-300 cursor-not-allowed"
                    }`}
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                    Dispatch Patient (Mark In Transit)
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
