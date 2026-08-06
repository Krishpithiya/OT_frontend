"use client";

import { useState, useEffect, useCallback } from "react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { CasePickerLanding } from "../shared/CasePickerLanding";
import { OtPageHeader } from "../OtPageHeader";
import { oc } from "../otStyles";
import { Loader2 } from "lucide-react";

export function AuditTimelineView({ caseId }: { caseId?: string }) {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    if (!caseId) return;
    try {
      setLoading(true);
      const data = await otSchedulingService.getAuditLogs(caseId);
      setLogs(data);
    } catch (err) {
      console.error("Failed to load audit timeline:", err);
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  if (!caseId) {
    return (
      <div className={oc.pageFull}>
        <OtPageHeader title="Audit Timeline" subtitle="Medico-legal traceability" />
        <CasePickerLanding title="Select case" basePath="/ot/audit" />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        <span className="ml-2 text-sm text-slate-500">Generating medico-legal audit timeline...</span>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-4 text-base font-bold text-slate-700">Audit Timeline — Case ID: {caseId}</h2>
      
      <div className="relative space-y-0 border-l-2 border-[#0e3293]/30 pl-4 my-6">
        {logs.length === 0 && (
          <p className="text-sm text-[var(--rcv-text-muted)] italic">No audit events logged for this case yet</p>
        )}
        
        {logs.map((a) => (
          <div key={a.auditId} className="relative mb-6 pb-2 group">
            <div className="absolute -left-[21px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-[#0e3293] shadow-sm group-hover:scale-125 transition-transform" />
            <p className="text-xs font-bold uppercase tracking-wide text-[#0e3293]">{a.action}</p>
            <p className="text-sm font-semibold text-slate-700 mt-0.5">
              Actor: <span className="text-slate-900">{a.actorName}</span> · <span className="text-xs font-normal text-slate-500">{new Date(a.timestamp).toLocaleString()}</span>
            </p>
            {a.reason && (
              <p className="mt-1 text-xs rounded bg-amber-50 p-2 border border-amber-200 text-amber-800 font-medium">
                Details: {a.reason}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function OtConfigView() {
  const showToast = useOtStore((s) => s.showToast);
  const [configs, setConfigs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingKey, setUpdatingKey] = useState<string | null>(null);

  const fetchConfigs = useCallback(async () => {
    try {
      setLoading(true);
      const data = await otSchedulingService.getConfigs();
      setConfigs(data);
    } catch (err) {
      console.error("Failed to load configs:", err);
      showToast("Failed to load OT configurations", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchConfigs();
  }, [fetchConfigs]);

  const handleToggleOption = async (key: string, currentValue: string) => {
    const newValue = currentValue === "Draft allowed" ? "Finalized required" : "Draft allowed";
    try {
      setUpdatingKey(key);
      await otSchedulingService.updateConfig(key, newValue);
      showToast("Setting updated successfully");
      await fetchConfigs();
    } catch (err) {
      console.error(err);
      showToast("Failed to update setting", "error");
    } finally {
      setUpdatingKey(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        <span className="ml-2 text-sm text-slate-500">Loading master OT configuration...</span>
      </div>
    );
  }

  return (
    <div className={oc.pageFull}>
      <OtPageHeader title="OT Configuration" subtitle="Hospital-specific rules and checklist customization" />
      <div className="grid gap-4 sm:grid-cols-2">
        {configs.map((r) => (
          <div key={r.key} className={oc.panel}>
            <div className="flex items-center justify-between">
              <p className="font-semibold text-slate-800">{r.title}</p>
              {!r.locked && (
                <button
                  type="button"
                  onClick={() => handleToggleOption(r.key, String(r.value))}
                  disabled={updatingKey === r.key}
                  className="text-xs font-bold text-[#0e3293] hover:underline"
                >
                  {updatingKey === r.key ? "Updating..." : "Toggle Rule"}
                </button>
              )}
            </div>
            <p className="text-sm font-bold text-[#0e3293] mt-1">
              {Array.isArray(r.value) ? r.value.join(", ") : String(r.value)}
            </p>
            {r.locked ? (
              <p className="mt-2 text-xs text-red-500 font-medium">🔒 Patient-safety rule (non-configurable)</p>
            ) : (
              <p className="mt-2 text-xs text-emerald-600 font-medium">⚙️ Configurable hospital rule</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}