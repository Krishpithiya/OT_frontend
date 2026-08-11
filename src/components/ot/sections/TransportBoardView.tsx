"use client";

import { useState, useEffect, useCallback } from "react";
import { Loader2 } from "lucide-react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { OtPageHeader } from "../OtPageHeader";
import { oc } from "../otStyles";

const STATUS_FLOW = ["Requested", "ChecklistPending", "InTransit", "Arrived", "Completed"] as const;

const STATUS_LABEL: Record<string, string> = {
  Requested: "Requested",
  ChecklistPending: "Checklist Clearance",
  InTransit: "In Transit",
  Arrived: "Arrived OT",
  Completed: "Completed",
};

export function TransportBoardView() {
  const dateFilter = useOtStore((s) => s.dateFilter);
  const showToast = useOtStore((s) => s.showToast);

  const [transports, setTransports] = useState<any[]>([]);
  const [cases, setCases] = useState<any[]>([]);
  const [newCaseId, setNewCaseId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [transportsData, casesData] = await Promise.all([
        otSchedulingService.getTransports(),
        otSchedulingService.getCasesForDate(dateFilter),
      ]);
      setTransports(transportsData || []);
      setCases(casesData || []);
    } catch (error) {
      console.error("Failed to fetch transport data:", error);
      showToast("Failed to load transport details", "error");
    } finally {
      setLoading(false);
    }
  }, [dateFilter, showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Request new transport
  const requestTransport = async () => {
    if (!newCaseId) return;
    try {
      setSubmitting(true);
      const c = cases.find((x) => (x.caseId || x._id) === newCaseId);
      const fromLoc = c?.wardBed || "Ward 3B";
      await otSchedulingService.createTransport(
        newCaseId,
        fromLoc,
        "OT Holding Bay",
        "Ward Nurse"
      );
      showToast("Patient Transport requested");
      setNewCaseId("");
      await fetchData();
    } catch (error) {
      console.error("Failed to request transport:", error);
      showToast("Failed to request transport", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Advance state
  const advance = async (transportId: string, current: string) => {
    const idx = STATUS_FLOW.indexOf(current as typeof STATUS_FLOW[number]);
    if (idx < STATUS_FLOW.length - 1) {
      try {
        const nextStatus = STATUS_FLOW[idx + 1];
        await otSchedulingService.updateTransportStatus(transportId, nextStatus);
        showToast(`Transport stage → ${STATUS_LABEL[nextStatus] || nextStatus}`);
        await fetchData();
      } catch (error) {
        console.error("Failed to update status:", error);
        showToast("Failed to update transport status", "error");
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--rcv-text-muted)]" />
        <span className="ml-2 text-sm text-[var(--rcv-text-muted)]">Loading transports...</span>
      </div>
    );
  }

  return (
    <div className={oc.pageFull}>
      <OtPageHeader title="Patient Transport Board" subtitle="Clinical Pre-Transport Clearance & Dispatch (Ward → OT Holding → PACU)" />

      <div className={`${oc.panel} mb-4 flex flex-wrap items-center gap-3`}>
        <select
          className={oc.input}
          value={newCaseId}
          onChange={(e) => setNewCaseId(e.target.value)}
          disabled={submitting}
        >
          <option value="">Select surgical case for transport…</option>
          {cases.map((c) => (
            <option key={c._id || c.caseId} value={c._id || c.caseId}>
              {c.patientName} — {c.surgeryName} ({c.roomName || "No Room"})
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={requestTransport}
          disabled={!newCaseId || submitting}
          className={oc.btnPrimary}
        >
          {submitting ? <Loader2 className="mr-1 inline h-4 w-4 animate-spin" /> : null}
          Request Transport
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {transports.map((t) => {
          const c = cases.find((x) => (x._id === t.caseId) || (x.caseNumber === t.caseNumber) || (x.caseId === t.caseId));
          const patientName = c?.patientName || t.patientName || "Patient";
          const transportId = t._id || t.transportId || t.transportNumber;
          const chk = t.preTransportChecklist;
          const clearedCount = chk ? [chk.identityVerified, chk.investigationsReady, chk.surgeonOrdersCompleted, chk.consentVerified, chk.anesthesiaFitnessCleared].filter(Boolean).length : 0;

          return (
            <div key={transportId} className={`${oc.panel} space-y-3`}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-bold text-slate-900">{patientName}</p>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">{t.fromLocation} → {t.toLocation}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                      {STATUS_LABEL[t.status] || t.status}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      Checklist: {clearedCount}/5 Cleared
                    </span>
                  </div>
                </div>

                {t.status === "Completed" ? (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                    Handover Completed
                  </span>
                ) : null}
              </div>

              {t.status !== "Completed" && (
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-400">Escort: {t.escortStaff?.nurseOrDoctorName || "Nurse Escort"}</span>
                  <button
                    type="button"
                    onClick={() => advance(transportId, t.status)}
                    className={oc.btnSmPrimary}
                  >
                    Advance to {STATUS_LABEL[STATUS_FLOW[STATUS_FLOW.indexOf(t.status) + 1] ?? "Completed"]}
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {transports.length === 0 && (
          <div className="sm:col-span-2 text-center py-12 text-sm text-[var(--rcv-text-muted)]">
            No active patient transport requests
          </div>
        )}
      </div>
    </div>
  );
}