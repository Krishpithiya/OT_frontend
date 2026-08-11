"use client";

import { useState, useEffect, useCallback } from "react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { getCaseById } from "@/lib/ot/mockStore";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { useCaseFromParams } from "../shared/useCaseFromParams";
import { CasePickerLanding } from "../shared/CasePickerLanding";
import { OtPageHeader } from "../OtPageHeader";
import { oc } from "../otStyles";
import { Loader2, CheckCircle2, Lock } from "lucide-react";
import type { IncidentSeverity } from "@/types/ot";

export function IncidentsView({ caseId: propCaseId }: { caseId?: string }) {
  const { caseId: paramCaseId, caseData } = useCaseFromParams();
  const caseId = propCaseId || paramCaseId;
  const showToast = useOtStore((s) => s.showToast);
  const { afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const canEdit = canEditSection("incidents");
  const ownerRole = getOwnerRoleName("incidents");
  
  const [incidents, setIncidents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("Equipment failure");
  const [severity, setSeverity] = useState<IncidentSeverity>("Medium");
  const [desc, setDesc] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchIncidents = useCallback(async () => {
    try {
      setLoading(true);
      const data = await otSchedulingService.getIncidents(caseId || undefined);
      setIncidents(data ?? []);
    } catch (error) {
      console.error("Failed to load incidents:", error);
      showToast("Failed to load incidents list", "error");
    } finally {
      setLoading(false);
    }
  }, [caseId, showToast]);

  useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents]);

  const report = async () => {
    if (!canEdit || !caseId) return;
    if (!desc.trim()) {
      showToast("Please describe the incident details", "error");
      return;
    }
    try {
      setSubmitting(true);
      const blocksClosure = severity === "Critical" || severity === "High";
      await otSchedulingService.raiseIncident(caseId, {
        category,
        severity,
        description: desc,
        loggedBy: "OT Nurse",
        blocksClosure,
      });

      if (caseData) {
        caseData.progress = { ...(caseData.progress || {}), incidentsDone: true };
      }
      const storeCase = getCaseById(caseId);
      if (storeCase) {
        storeCase.progress = { ...(storeCase.progress || {}), incidentsDone: true };
      }

      showToast("Incident reported successfully");
      setDesc("");
      await fetchIncidents();
      afterSectionSave();
    } catch (error) {
      console.error("Failed to report incident:", error);
      showToast("Failed to report incident", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClearNoIncidents = async () => {
    if (!canEdit || !caseId) return;
    try {
      setSubmitting(true);
      await otSchedulingService.confirmZeroIncidents(caseId);

      if (caseData) {
        caseData.progress = { ...(caseData.progress || {}), incidentsDone: true };
      }
      const storeCase = getCaseById(caseId);
      if (storeCase) {
        storeCase.progress = { ...(storeCase.progress || {}), incidentsDone: true };
      }

      showToast("Safety review confirmed — Zero Incidents recorded in MongoDB");
      await fetchIncidents();
      afterSectionSave();
    } catch (err) {
      console.error("Failed to confirm zero incidents:", err);
      showToast("Failed to confirm zero incidents", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && incidents.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        <span className="ml-2 text-sm text-slate-500">Loading incident records...</span>
      </div>
    );
  }

  if (!caseId) {
    return (
      <div className={oc.pageFull}>
        <OtPageHeader title="Incident Reports" subtitle="Safety events and variances" />
        <CasePickerLanding title="Select case for incident" basePath="/ot/incidents" />
        <div className="mt-6">
          <h2 className="mb-2 text-sm font-bold text-slate-600 uppercase tracking-wide">All Quality Incidents</h2>
          <IncidentList incidents={incidents} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2 className="text-base font-bold text-slate-700">Incident Report — Case ID: {caseId}</h2>
        {!canEdit && (
          <div className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
            <Lock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
            <span>Read-Only Mode (Editable by <strong>{ownerRole}</strong>)</span>
          </div>
        )}
      </div>

      {/* Zero Incident Confirmation Banner */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <p className="font-bold">No Adverse Incidents Occurred (Optional Section)</p>
            <p className="text-[11px] opacity-90">Incidents are only logged if an unexpected safety variance or override occurs.</p>
          </div>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={handleClearNoIncidents}
            disabled={submitting}
            className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-800"
          >
            Confirm Zero Incidents &amp; Complete
          </button>
        )}
      </div>

      <div className={`${oc.panel} mb-4 grid gap-3 sm:grid-cols-2`}>
        <label className="text-xs font-semibold text-slate-500 uppercase">
          Category
          <select 
            className={`${oc.input} mt-1`} 
            value={category} 
            onChange={(e) => setCategory(e.target.value)}
            disabled={!canEdit || submitting}
          >
            {["Wrong site warning", "Count mismatch", "Equipment failure", "Delayed antibiotic", "OT overrun", "Emergency bypass", "Transfer delay"].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        
        <label className="text-xs font-semibold text-slate-500 uppercase">
          Severity
          <select 
            className={`${oc.input} mt-1`} 
            value={severity} 
            onChange={(e) => setSeverity(e.target.value as IncidentSeverity)}
            disabled={!canEdit || submitting}
          >
            <option value="Critical">Critical (Blocks Closure)</option>
            <option value="High">High (Blocks Closure)</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </label>
        
        <label className="sm:col-span-2 text-xs font-semibold text-slate-500 uppercase">
          Incident Details / Description
          <textarea 
            className={`${oc.input} mt-1`} 
            rows={3} 
            placeholder="Describe what occurred, immediate actions taken, and status..." 
            value={desc} 
            onChange={(e) => setDesc(e.target.value)} 
            disabled={!canEdit || submitting}
          />
        </label>
        
        {canEdit && (
          <button 
            type="button" 
            onClick={report} 
            disabled={submitting || !desc.trim()}
            className={`${oc.btnPrimary} sm:col-span-2`}
          >
            {submitting ? <Loader2 className="mr-1 inline h-4 w-4 animate-spin" /> : null}
            Report Incident
          </button>
        )}
      </div>

      <h3 className="mb-2 text-sm font-bold text-slate-600 uppercase tracking-wide">Case Incident History</h3>
      <IncidentList incidents={incidents} />
    </div>
  );
}

function IncidentList({ incidents }: { incidents: any[] }) {
  if (!incidents.length) {
    return (
      <div className="rounded-lg border-2 border-dashed border-slate-200 py-6 text-center text-xs text-slate-400">
        No quality incidents logged
      </div>
    );
  }

  const severityTone = (sev: string) => {
    switch (sev) {
      case "Critical": return "bg-rose-100 text-rose-800 border-rose-200";
      case "High": return "bg-orange-100 text-orange-800 border-orange-200";
      case "Medium": return "bg-amber-100 text-amber-800 border-amber-200";
      default: return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="space-y-2">
      {incidents.map((i) => (
        <div
          key={i._id || i.incidentId}
          className={`${oc.panel} border-l-4 ${
            i.category === "Zero Incidents Confirmed"
              ? "border-l-emerald-500 bg-emerald-50/40"
              : i.blocksClosure && !i.reviewedAt
              ? "border-l-rose-500"
              : "border-l-slate-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <p className={`font-bold ${i.category === "Zero Incidents Confirmed" ? "text-emerald-800 flex items-center gap-1.5" : "text-slate-800"}`}>
              {i.category === "Zero Incidents Confirmed" && <CheckCircle2 className="h-4 w-4 text-emerald-600 inline" />}
              {i.category}
            </p>
            <span className={`rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase ${i.category === "Zero Incidents Confirmed" ? "bg-emerald-100 text-emerald-800 border-emerald-200" : severityTone(i.severity)}`}>
              {i.severity}
            </span>
          </div>
          {i.patientName && (
            <p className="text-[10px] font-semibold text-slate-400 uppercase mt-0.5">
              Patient: {i.patientName} ({i.caseNumber})
            </p>
          )}
          <p className="text-sm text-slate-600 mt-2">{i.description}</p>
          <div className="mt-3 flex flex-wrap items-center justify-between text-[10px] text-slate-400 border-t border-slate-100 pt-2">
            <span>Reported by: <strong>{i.loggedBy}</strong> · {new Date(i.loggedAt).toLocaleString()}</span>
            {i.blocksClosure && !i.reviewedAt && (
              <span className="font-bold text-rose-600 uppercase tracking-wide animate-pulse">
                ⚠️ Blocks case closure
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}