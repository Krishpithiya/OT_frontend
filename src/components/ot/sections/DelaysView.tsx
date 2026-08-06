"use client";

import { useState, useEffect, useCallback } from "react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { OtPageHeader } from "../OtPageHeader";
import { oc } from "../otStyles";
import { Loader2 } from "lucide-react";

export function DelaysView() {
  const showToast = useOtStore((s) => s.showToast);
  const userName = "OT Coordinator";

  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState("");
  const [reason, setReason] = useState("Patient not ready");
  const [submitting, setSubmitting] = useState(false);

  const fetchCases = useCallback(async () => {
    try {
      setLoading(true);
      const data = await otSchedulingService.getTodayCasesForDelays();
      setCases(data);
    } catch (error) {
      console.error("Failed to fetch cases for delays:", error);
      showToast("Failed to load today's cases", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  const log = async () => {
    if (!selected) {
      showToast("Please select a case first", "error");
      return;
    }
    try {
      setSubmitting(true);
      await otSchedulingService.logDelay(selected, {
        reason,
        category: "Operational",
        loggedBy: userName,
        durationMins: 30,
      });
      showToast("Delay logged successfully");
      setReason("Patient not ready");
      setSelected("");
      await fetchCases(); // Refresh logs and status list
    } catch (error) {
      console.error("Failed to log delay:", error);
      showToast("Failed to log delay", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const cancel = async () => {
    if (!selected) {
      showToast("Please select a case first", "error");
      return;
    }
    try {
      setSubmitting(true);
      await otSchedulingService.cancelCase(selected, {
        reason,
        cancelledBy: userName,
      });
      showToast("Case cancelled successfully");
      setReason("Patient unfit — chest infection");
      setSelected("");
      await fetchCases(); // Refresh list
    } catch (error) {
      console.error("Failed to cancel case:", error);
      showToast("Failed to cancel case", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        <span className="ml-2 text-sm text-slate-500">Loading delay tracking board...</span>
      </div>
    );
  }

  return (
    <div className={oc.pageFull}>
      <OtPageHeader title="Delays & Cancellations" subtitle="Operational variance tracking" />
      
      <div className={`${oc.panel} mb-4 grid gap-3 sm:grid-cols-2`}>
        <label className="text-xs font-semibold text-slate-500 uppercase">
          Select Case
          <select 
            className={`${oc.input} mt-1`} 
            value={selected} 
            onChange={(e) => setSelected(e.target.value)}
            disabled={submitting}
          >
            <option value="">Select case…</option>
            {cases
              .filter((c) => c.status !== "Cancelled" && c.status !== "Completed")
              .map((c) => (
                <option key={c._id || c.caseId} value={c._id || c.caseId}>
                  {c.patientName} — {c.surgeryName} ({c.status})
                </option>
              ))
            }
          </select>
        </label>
        
        <label className="text-xs font-semibold text-slate-500 uppercase">
          Reason for delay/cancellation
          <input 
            className={`${oc.input} mt-1`} 
            value={reason} 
            onChange={(e) => setReason(e.target.value)} 
            disabled={submitting}
          />
        </label>
        
        <button 
          type="button" 
          onClick={log} 
          disabled={submitting || !selected}
          className={`${oc.btnPrimary} sm:col-span-1`}
        >
          {submitting ? <Loader2 className="mr-1 inline h-4 w-4 animate-spin" /> : null}
          Log Delay
        </button>
        
        <button 
          type="button" 
          onClick={cancel} 
          disabled={submitting || !selected}
          className={`${oc.btnGhost} border border-rose-200 text-rose-600 hover:bg-rose-50 sm:col-span-1`}
        >
          {submitting ? <Loader2 className="mr-1 inline h-4 w-4 animate-spin" /> : null}
          Cancel Case
        </button>
      </div>

      <h3 className="mb-2 text-sm font-bold text-slate-600 uppercase tracking-wide">Variance Log (Today)</h3>
      <div className="space-y-2">
        {cases.filter((c) => c.status === "Delayed" || c.status === "Cancelled" || c.delayReason).map((c) => (
          <div key={c._id || c.caseId} className={`${oc.panel} flex items-center justify-between border-l-4 ${c.status === "Cancelled" ? "border-l-rose-500" : "border-l-amber-500"}`}>
            <div>
              <p className="font-bold text-slate-800">{c.patientName}</p>
              <p className="text-xs text-slate-500">{c.surgeryName} · Room: {c.roomName || "Unassigned"}</p>
            </div>
            <div className="text-right">
              <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${c.status === "Cancelled" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}`}>
                {c.status}
              </span>
              <p className="mt-1 text-xs font-semibold text-slate-600 italic">
                {c.status === "Cancelled" ? "Cancelled" : (c.delayReason || "Delayed")}
              </p>
            </div>
          </div>
        ))}
        {cases.filter((c) => c.status === "Delayed" || c.status === "Cancelled" || c.delayReason).length === 0 && (
          <div className="rounded-lg border-2 border-dashed border-slate-200 py-8 text-center text-sm text-slate-400">
            No delays or cancellations logged today
          </div>
        )}
      </div>
    </div>
  );
}