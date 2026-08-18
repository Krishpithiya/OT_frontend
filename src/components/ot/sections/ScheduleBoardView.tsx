"use client";

import { useState, useEffect, useCallback } from "react";
import { RefreshCw, Loader2 } from "lucide-react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { OtStatusBadge } from "../shared/OtStatusBadge";
import { oc } from "../otStyles";

function getNextDateStr(baseDateStr: string) {
  if (!baseDateStr) return new Date().toISOString().slice(0, 10);
  const parts = baseDateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return new Date().toISOString().slice(0, 10);
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const ROOM_STATUS_CLASS: Record<string, string> = {
  Available: "bg-emerald-500 text-white",
  Occupied: "bg-red-500 text-white",
  Turnover: "bg-amber-500 text-white",
  Closed: "bg-slate-400 text-white",
};

export function ScheduleBoardView() {
  const dateFilter = useOtStore((s) => s.dateFilter);
  const [tab, setTab] = useState<"today" | "tomorrow">("today");
  const [rooms, setRooms] = useState<any[]>([]);
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(() => new Date());

  const selectedDate = dateFilter || new Date().toISOString().slice(0, 10);
  const date = tab === "today" ? selectedDate : getNextDateStr(selectedDate);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [roomsData, casesData] = await Promise.all([
        otSchedulingService.getRooms(),
        otSchedulingService.getCasesForDate(date),
      ]);
      setRooms(roomsData || []);
      setCases(casesData || []);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Failed to fetch schedule board data:", error);
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Live Auto-Refresh every 20 seconds for the command center display
  useEffect(() => {
    const interval = setInterval(() => {
      fetchData();
    }, 20000);
    return () => clearInterval(interval);
  }, [fetchData]);

  // Compute summary values locally
  const summary = {
    total: cases.length,
    inProgress: cases.filter((c) => ["In OT", "Prep in Progress", "Closing"].includes(c.status)).length,
    completed: cases.filter((c) => c.status === "Completed").length,
    pending: cases.filter((c) => ["Scheduled", "Waiting"].includes(c.status)).length,
    delayed: cases.filter((c) => c.status === "Delayed").length,
  };

  return (
    <div className={oc.pageFull}>
      {/* High-contrast clean white header card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h1 className="text-xl font-bold text-[#0e3293]">OT Live Schedule Board</h1>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">Command center view — {date}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-slate-500">
              Last updated: {lastUpdated.toLocaleTimeString("en-IN")}
            </span>
            <button
              type="button"
              onClick={fetchData}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
          </div>
        </div>

        {/* Stat badges */}
        <div className="flex flex-wrap gap-2">
          {[
            { label: "Total", val: summary.total, cls: "bg-blue-50 text-[#0e3293] border-blue-200" },
            { label: "In Progress", val: summary.inProgress, cls: "bg-amber-50 text-amber-800 border-amber-200" },
            { label: "Completed", val: summary.completed, cls: "bg-emerald-50 text-emerald-800 border-emerald-200" },
            { label: "Pending", val: summary.pending, cls: "bg-slate-100 text-slate-700 border-slate-200" },
            { label: "Delayed", val: summary.delayed, cls: "bg-orange-50 text-orange-800 border-orange-200" },
          ].map((p) => (
            <span key={p.label} className={`rounded-full border px-3 py-1 text-xs font-bold ${p.cls}`}>
              {p.label}: {p.val}
            </span>
          ))}
        </div>

        {/* Room availability badges */}
        <div className="flex flex-wrap gap-2 pt-1">
          {rooms.map((r) => (
            <span key={r._id || r.roomId} className={`rounded-full px-3 py-1 text-xs font-bold shadow-xs ${ROOM_STATUS_CLASS[r.status] || "bg-slate-400 text-white"}`}>
              {r.name}: {r.status}
            </span>
          ))}
        </div>
      </div>

      {/* Main Schedule Table Panel */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex gap-2 border-b border-slate-100 pb-3">
          <button type="button" onClick={() => setTab("today")} className={tab === "today" ? oc.tabActive : oc.tabInactive}>SELECTED DATE</button>
          <button type="button" onClick={() => setTab("tomorrow")} className={tab === "tomorrow" ? oc.tabActive : oc.tabInactive}>NEXT DAY</button>
        </div>

        {loading && cases.length === 0 ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-[var(--rcv-text-muted)]" />
            <span className="ml-2 text-sm text-[var(--rcv-text-muted)]">Loading board...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-sm">
              <thead>
                <tr className="border-b-2 border-slate-200 text-left text-xs font-bold uppercase text-slate-500 bg-slate-50">
                  <th className="p-3">OT Room</th>
                  <th className="p-3">Patient</th>
                  <th className="p-3">UHID</th>
                  <th className="p-3">Surgery</th>
                  <th className="p-3">Surgeon</th>
                  <th className="p-3">Start</th>
                  <th className="p-3">Duration</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {cases.map((c) => (
                  <tr
                    key={c._id || c.caseId}
                    className={`border-b border-slate-100 transition hover:bg-slate-50/80 ${c.category === "Emergency" ? "border-l-4 border-l-red-500" : ""}`}
                  >
                    <td className="p-3 font-bold text-[#0e3293]">{c.roomName}</td>
                    <td className="p-3 font-semibold text-slate-800">
                      {c.patientName}
                      {c.category === "Emergency" && <span className="ml-2 rounded bg-red-600 px-1.5 py-0.5 text-[9px] font-bold text-white">EMERGENCY</span>}
                    </td>
                    <td className="p-3 font-mono text-xs text-slate-500">{c.uhid}</td>
                    <td className="p-3 font-medium text-slate-700">{c.surgeryName}</td>
                    <td className="p-3 text-slate-700">{c.primarySurgeonName || "—"}</td>
                    <td className="p-3 font-mono font-medium text-slate-700">{c.startTime}</td>
                    <td className="p-3 text-slate-700">{c.estimatedDurationMins}m</td>
                    <td className="p-3"><OtStatusBadge status={c.status} large /></td>
                  </tr>
                ))}
                {cases.length === 0 && (
                  <tr><td colSpan={8} className="p-8 text-center text-slate-400">No surgeries scheduled</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}