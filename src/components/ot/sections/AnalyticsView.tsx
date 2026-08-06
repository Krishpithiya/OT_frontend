"use client";

import { useState, useEffect, useCallback } from "react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { OtPageHeader } from "../OtPageHeader";
import { oc } from "../otStyles";
import { Loader2 } from "lucide-react";

export function AnalyticsView() {
  const dateFilter = useOtStore((s) => s.dateFilter);
  const showToast = useOtStore((s) => s.showToast);

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const res = await otSchedulingService.getAnalytics(dateFilter);
      setData(res);
    } catch (error) {
      console.error("Failed to load analytics:", error);
      showToast("Failed to load analytics metrics", "error");
    } finally {
      setLoading(false);
    }
  }, [dateFilter, showToast]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        <span className="ml-2 text-sm text-slate-500">Computing real-time OT analytics...</span>
      </div>
    );
  }

  const kpis = data.kpis;

  return (
    <div className={oc.pageFull}>
      <OtPageHeader title="OT Analytics" subtitle="Utilization, KPIs, worklists, and optimization" />
      
      {kpis && (
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { label: "OT Utilization", value: `${kpis.otUtilizationPercent}%` },
            { label: "First Case On-Time", value: `${kpis.firstCaseOnTimePercent}%` },
            { label: "Delay Rate", value: `${kpis.delayRate}%` },
            { label: "Overrun %", value: `${kpis.overrunPercent}%` },
            { label: "Doc SLA", value: `${kpis.documentationSlaPercent}%` },
          ].map((k) => (
            <div key={k.label} className={oc.kpiTile}>
              <p className={oc.kpiLabel}>{k.label}</p>
              <p className={oc.kpiValue}>{k.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Pending Pre-op", value: data.pendingPreOp ?? 0 },
          { label: "Pending Anaesthesia", value: data.pendingAnaesthesia ?? 0 },
          { label: "Pending Op Notes", value: data.pendingOpNotes ?? 0 },
          { label: "Count Mismatches", value: data.countMismatches ?? 0 },
        ].map((w) => (
          <div key={w.label} className={oc.kpiTileAccent}>
            <p className={oc.kpiLabel}>{w.label}</p>
            <p className={oc.kpiValue}>{w.value}</p>
          </div>
        ))}
      </div>

      <div className={oc.kpiStrip}>
        <div className={oc.kpiTileAccent}>
          <p className={oc.kpiLabel}>Total Revenue Est.</p>
          <p className={oc.kpiValue}>₹{(data.totalRevenue / 100000).toFixed(1)}L</p>
        </div>
        <div className={oc.kpiTile}>
          <p className={oc.kpiLabel}>Cancellation Rate</p>
          <p className={oc.kpiValue}>{data.cancellationRate}%</p>
        </div>
        <div className={oc.kpiTile}>
          <p className={oc.kpiLabel}>Specialties</p>
          <p className={oc.kpiValue}>{data.casesBySpecialty?.length || 0}</p>
        </div>
        <div className={oc.kpiTile}>
          <p className={oc.kpiLabel}>OT Rooms</p>
          <p className={oc.kpiValue}>{data.roomUtilization?.length || 0}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={oc.panel}>
          <h3 className="mb-3 font-bold">Room Utilization (Today)</h3>
          {data.roomUtilization?.map((r: any) => (
            <div key={r.roomId} className="mb-2">
              <div className="flex justify-between text-sm">
                <span>{r.roomName}</span>
                <span className="font-bold text-[#0e3293]">{r.percent}% ({r.caseCount} cases)</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--rcv-elevated)]">
                <div className="h-full rounded-full bg-[var(--gradient-btn)]" style={{ width: `${r.percent}%` }} />
              </div>
            </div>
          ))}
          {(!data.roomUtilization || data.roomUtilization.length === 0) && (
            <p className="text-xs text-slate-400">No rooms active</p>
          )}
        </div>

        <div className={oc.panel}>
          <h3 className="mb-3 font-bold">Cases by Specialty</h3>
          {data.casesBySpecialty?.map((s: any) => (
            <div key={s.specialty} className="mb-2 flex items-center justify-between text-sm">
              <span>{s.specialty}</span>
              <span className="rounded-full bg-[#0e3293]/10 px-2 py-0.5 font-bold text-[#0e3293]">{s.count}</span>
            </div>
          ))}
          {(!data.casesBySpecialty || data.casesBySpecialty.length === 0) && (
            <p className="text-xs text-slate-400">No cases scheduled for today</p>
          )}
        </div>

        <div className={oc.panel}>
          <h3 className="mb-3 font-bold">Avg Turnaround (mins)</h3>
          {data.avgTurnaroundMins?.map((r: any) => (
            <div key={r.roomId} className="mb-2 flex justify-between text-sm">
              <span>{r.roomName}</span>
              <span className="font-bold text-slate-700">{r.mins} min</span>
            </div>
          ))}
        </div>

        <div className={oc.panel}>
          <h3 className="mb-3 font-bold">Delay Reasons</h3>
          {data.delayReasons?.map((d: any) => (
            <div key={d.reason} className="mb-2 flex justify-between text-sm">
              <span>{d.reason}</span>
              <span className="font-bold text-orange-600">{d.count}</span>
            </div>
          ))}
        </div>

        <div className={`${oc.panel} lg:col-span-2`}>
          <h3 className="mb-3 font-bold">Surgeon Case Load</h3>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {data.surgeonLoad?.map((s: any) => (
              <div key={s.surgeonName} className="rounded-lg border border-[var(--rcv-border)] p-3 text-center">
                <p className="text-xs text-[var(--rcv-text-muted)] truncate">{s.surgeonName}</p>
                <p className="text-2xl font-bold text-[#0e3293]">{s.count}</p>
              </div>
            ))}
            {(!data.surgeonLoad || data.surgeonLoad.length === 0) && (
              <p className="text-xs text-slate-400 col-span-4 text-center py-4">No surgeon load recorded today</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}