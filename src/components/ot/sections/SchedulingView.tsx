"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Plus, Loader2 } from "lucide-react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { OtPageHeader } from "../OtPageHeader";
import { oc, specialtyClass } from "../otStyles";
import { BookingDrawer } from "../BookingDrawer";

const SLOTS: string[] = [];
for (let h = 7; h <= 21; h++) {
  SLOTS.push(`${String(h).padStart(2, "0")}:00`);
  SLOTS.push(`${String(h).padStart(2, "0")}:30`);
}
SLOTS.push("22:00");

function timeToMins(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function caseInSlot(c: { startTime: string; endTime: string }, slot: string) {
  const s = timeToMins(slot);
  return timeToMins(c.startTime) <= s && s < timeToMins(c.endTime);
}

type ViewMode = "day" | "room";

export function SchedulingView() {
  const dateFilter = useOtStore((s) => s.dateFilter);
  const setDateFilter = useOtStore((s) => s.setDateFilter);
  const showToast = useOtStore((s) => s.showToast);
  const role = useOtStore((s) => s.role);
  const canEdit = role === "OT Coordinator" || role === "OT Manager" || role === "Admin";

  const [view, setView] = useState<ViewMode>("day");
  const [rooms, setRooms] = useState<any[]>([]);
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Grid booking drawer states
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | undefined>(undefined);
  const [selectedRoomId, setSelectedRoomId] = useState<string | undefined>(undefined);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [roomsData, casesData] = await Promise.all([
        otSchedulingService.getRooms(),
        otSchedulingService.getCasesForDate(dateFilter),
      ]);
      setRooms(roomsData);
      setCases(casesData);
    } catch (error) {
      console.error("Failed to fetch scheduling data:", error);
      showToast("Failed to load scheduling data", "error");
    } finally {
      setLoading(false);
    }
  }, [dateFilter, showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const shiftDate = (days: number) => {
    const d = new Date(dateFilter);
    d.setDate(d.getDate() + days);
    setDateFilter(d.toISOString().slice(0, 10));
  };

  const handleCellClick = (slot: string, roomId: string) => {
    if (!canEdit) return;
    setSelectedSlot(slot);
    setSelectedRoomId(roomId);
    setDrawerOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--rcv-text-muted)]" />
        <span className="ml-2 text-sm text-[var(--rcv-text-muted)]">Loading schedule...</span>
      </div>
    );
  }

  return (
    <div className={oc.pageFull}>
      <OtPageHeader
        title="OT Scheduling"
        subtitle="Book surgeries, manage daily plan, resolve conflicts"
        actions={
          <>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => shiftDate(-1)} className={oc.btnSecondary}><ChevronLeft className="h-4 w-4" /></button>
              <button type="button" onClick={() => setDateFilter(new Date().toISOString().slice(0, 10))} className={oc.btnSecondary}>Today</button>
              <button type="button" onClick={() => shiftDate(1)} className={oc.btnSecondary}><ChevronRight className="h-4 w-4" /></button>
            </div>
            {(["day", "room"] as ViewMode[]).map((v) => (
              <button key={v} type="button" onClick={() => setView(v)} className={view === v ? oc.tabActive : oc.tabInactive}>
                {v === "day" ? "Day" : "Room-wise"}
              </button>
            ))}
          </>
        }
      />

      {!canEdit && (
        <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
          🔒 Read-Only Mode (Editable by <strong>OT Coordinator</strong>)
        </div>
      )}

      <p className="mb-4 text-sm text-[var(--rcv-text-muted)]">
        Date: <strong>{dateFilter}</strong> · {cases.length} case{cases.length !== 1 ? "s" : ""} · {rooms.length} room{rooms.length !== 1 ? "s" : ""}
      </p>

      {view === "day" && (
        <div className={`${oc.panel} overflow-x-auto`}>
          <table className="w-full min-w-[900px] border-collapse text-xs">
            <thead>
              <tr>
                <th className="border border-[var(--rcv-border)] bg-[var(--rcv-elevated)] p-2 text-left">Time</th>
                {rooms.map((r: any) => (
                  <th key={r.roomId || r._id} className="border border-[var(--rcv-border)] bg-[var(--rcv-elevated)] p-2 text-center font-bold">{r.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SLOTS.map((slot) => (
                <tr key={slot}>
                  <td className="border border-[var(--rcv-border)] p-1 font-mono text-[var(--rcv-text-muted)]">{slot}</td>
                  {rooms.map((room: any) => {
                    const rid = room.roomId || room._id;
                    const cellCases = cases.filter((c: any) => (c.roomId === rid) && caseInSlot(c, slot));
                    const c = cellCases[0];
                    const isStart = c && c.startTime === slot;
                    if (c && !isStart) return <td key={rid} className="border border-[var(--rcv-border)]" />;
                    return (
                      <td key={rid} className="border border-[var(--rcv-border)] p-0.5 align-top">
                        {c ? (
                          <div
                            onClick={() => window.location.href = `/ot/cases/${c.caseId}`}
                            className={`w-full rounded-md p-1.5 text-left text-[10px] font-semibold cursor-pointer transition-transform hover:scale-[1.02] ${specialtyClass(c.specialty)}`}
                            style={{ minHeight: `${Math.max(1, Math.ceil((c.estimatedDurationMins || 60) / 30)) * 2.5}rem` }}
                          >
                            <p className="truncate">{c.patientName}</p>
                            <p className="truncate opacity-80">{c.surgeryName}</p>
                            <p className="opacity-70">{c.primarySurgeonName || "—"}</p>
                          </div>
                        ) : (
                          <div 
                            onClick={() => handleCellClick(slot, rid)}
                            className="h-full w-full min-h-[2.5rem] cursor-pointer hover:bg-blue-50/50 flex items-center justify-center group"
                          >
                            <Plus className="h-4 w-4 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {view === "room" && (
        <div className="space-y-3">
          {rooms.map((room: any) => {
            const rid = room.roomId || room._id;
            const roomCases = cases.filter((c: any) => c.roomId === rid);
            return (
              <details key={rid} className={oc.panel} open>
                <summary className="cursor-pointer font-bold">{room.name} — {roomCases.length} cases · {room.status}</summary>
                <ul className="mt-3 space-y-2">
                  {roomCases.length === 0 && (
                    <li className="text-sm text-[var(--rcv-text-muted)]">No cases scheduled</li>
                  )}
                  {roomCases.map((c: any) => (
                    <li 
                      key={c._id || c.caseId} 
                      onClick={() => window.location.href = `/ot/cases/${c.caseId}`}
                      className={`flex items-center justify-between rounded-lg p-2 text-sm cursor-pointer hover:opacity-90 ${specialtyClass(c.specialty)}`}
                    >
                      <span>{c.startTime} — {c.patientName} — {c.surgeryName}</span>
                      <span className="text-xs opacity-80">{c.status}</span>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </div>
      )}

      <BookingDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          fetchData(); // Refresh grid after booking!
        }}
        presetDate={dateFilter}
        presetTime={selectedSlot}
        presetRoom={selectedRoomId}
      />
    </div>
  );
}