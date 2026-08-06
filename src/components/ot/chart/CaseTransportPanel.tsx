"use client";

import { useState, useEffect, useCallback } from "react";
import { Truck, MapPin, ArrowRight } from "lucide-react";
import { getCaseById } from "@/lib/ot/mockStore";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtRefresh } from "@/lib/ot/useOtData";
import { useOtStore } from "@/store/otStore";
import { oc } from "../otStyles";
import { Loader2 } from "lucide-react";

const STATUS_FLOW = ["Requested", "InTransit", "Arrived", "Completed"] as const;

const STATUS_LABEL: Record<string, string> = {
  Requested: "Requested",
  InTransit: "In transit",
  Arrived: "Arrived at OT",
  Completed: "Completed",
};

export function CaseTransportPanel({ caseId, caseData }: { caseId: string; caseData?: any }) {
  useOtRefresh(10000);
  const showToast = useOtStore((s) => s.showToast);
  const c = caseData || getCaseById(caseId);

  const [transport, setTransport] = useState<any | null>(null);
  const [fromLocation, setFromLocation] = useState(c?.wardBed ?? "Ward 3B / Bed 04");
  const [toLocation, setToLocation] = useState("OT Room 1");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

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

  const fetchTransport = useCallback(async () => {
    try {
      setLoading(true);
      const list = await otSchedulingService.getTransports();
      if (list && Array.isArray(list)) {
        const found = list.find((t: any) => t.caseId === caseId || t.caseNumber === caseId);
        if (found) {
          setTransport(found);
          if (found.status === "Completed" || found.status === "Arrived") {
            syncProgress(true);
          }
        }
      }
    } catch (err) {
      console.warn("Failed to load transport from API:", err);
    } finally {
      setLoading(false);
    }
  }, [caseId, syncProgress]);

  useEffect(() => {
    fetchTransport();
  }, [fetchTransport]);

  if (!c) return null;

  const requestTransport = async () => {
    try {
      setSubmitting(true);
      const res = await otSchedulingService.createTransport(caseId, fromLocation, toLocation, "Ward Nurse");
      setTransport(res);
      showToast("Transport requested in MongoDB");
      await fetchTransport();
    } catch (err) {
      console.error("Failed to request transport:", err);
      showToast("Failed to request transport", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const setExplicitStatus = async (targetStatus: string) => {
    if (!transport) return;
    try {
      setSubmitting(true);
      const tid = transport.transportId || transport._id;
      const res = await otSchedulingService.updateTransportStatus(tid, targetStatus);
      setTransport(res || { ...transport, status: targetStatus });

      const isDone = targetStatus === "Completed" || targetStatus === "Arrived";
      syncProgress(isDone);

      showToast(`Transport status → ${STATUS_LABEL[targetStatus] || targetStatus}`);
    } catch (err) {
      console.error("Failed to update transport status:", err);
      showToast("Failed to update transport status", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const advance = async () => {
    if (!transport) return;
    const idx = STATUS_FLOW.indexOf(transport.status as typeof STATUS_FLOW[number]);
    if (idx < STATUS_FLOW.length - 1) {
      const nextStatus = STATUS_FLOW[idx + 1];
      await setExplicitStatus(nextStatus);
    }
  };

  const stepIdx = transport ? STATUS_FLOW.indexOf(transport.status as typeof STATUS_FLOW[number]) : -1;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
        <span className="ml-2 text-sm text-slate-500">Loading transport details...</span>
      </div>
    );
  }

  return (
    <div className="ot-transport-panel">
      {transport ? (
        <>
          <div className="ot-transport-route">
            <div className="ot-transport-point">
              <MapPin className="h-4 w-4" />
              <div>
                <p className="ot-transport-point-label">From</p>
                <p className="ot-transport-point-value">{transport.fromLocation}</p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-[#0e3293]" aria-hidden />
            <div className="ot-transport-point">
              <Truck className="h-4 w-4" />
              <div>
                <p className="ot-transport-point-label">To</p>
                <p className="ot-transport-point-value">{transport.toLocation}</p>
              </div>
            </div>
          </div>

          <div className="ot-transport-steps">
            {STATUS_FLOW.map((s, i) => (
              <button
                key={s}
                type="button"
                onClick={() => setExplicitStatus(s)}
                disabled={submitting}
                className={`ot-transport-step cursor-pointer hover:opacity-80 ${i <= stepIdx ? "ot-transport-step-done" : ""} ${i === stepIdx ? "ot-transport-step-current" : ""}`}
              >
                <span className="ot-transport-step-dot" />
                <span>{STATUS_LABEL[s]}</span>
              </button>
            ))}
          </div>

          {transport.delayReason && (
            <p className="ot-transport-delay">Delay: {transport.delayReason}</p>
          )}

          {transport.status !== "Completed" ? (
            <button type="button" onClick={advance} disabled={submitting} className={oc.btnPrimary}>
              {submitting ? <Loader2 className="mr-1 inline h-4 w-4 animate-spin" /> : null}
              Mark as {STATUS_LABEL[STATUS_FLOW[stepIdx + 1] ?? "Completed"]}
            </button>
          ) : (
            <div className="mt-3 rounded-lg bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-800 border border-emerald-200">
              ✓ Patient Transport Completed & Recorded in MongoDB
            </div>
          )}
        </>
      ) : (
        <div className="ot-transport-request">
          <p className="ot-transport-request-title">Request patient transport</p>
          <p className="ot-transport-request-sub">Coordinate ward → OT holding area</p>
          <div className="ot-transport-request-fields">
            <label>
              From
              <input className={oc.input} value={fromLocation} onChange={(e) => setFromLocation(e.target.value)} disabled={submitting} />
            </label>
            <label>
              To
              <input className={oc.input} value={toLocation} onChange={(e) => setToLocation(e.target.value)} disabled={submitting} />
            </label>
          </div>
          <button type="button" onClick={requestTransport} disabled={submitting} className={oc.btnPrimary}>
            {submitting ? <Loader2 className="mr-1 inline h-4 w-4 animate-spin" /> : null}
            Request Transport
          </button>
        </div>
      )}
    </div>
  );
}
