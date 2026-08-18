"use client";

import { useEffect, useState, useCallback } from "react";
import { Loader2 } from "lucide-react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { OtPageHeader } from "../OtPageHeader";
import { oc } from "../otStyles";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function BlockManagementView() {
  const showToast = useOtStore((s) => s.showToast);
  const role = useOtStore((s) => s.role);
  const canEdit = role === "OT Coordinator" || role === "Surgeon" || role === "OT Manager" || role === "Admin";

  const [blocks, setBlocks] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [blocksData, roomsData, staffData] = await Promise.all([
        otSchedulingService.getRoomBlocks(),
        otSchedulingService.getRooms(),
        otSchedulingService.getStaff(),
      ]);
      setBlocks(blocksData);
      setRooms(roomsData);
      setStaff(staffData);
    } catch (error) {
      console.error("Failed to load block management data:", error);
      showToast("Failed to load block management data", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Filter surgeons out from the staff list
  const surgeons = staff.filter((s) => s.role === "Surgeon");

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--rcv-text-muted)]" />
        <span className="ml-2 text-sm text-[var(--rcv-text-muted)]">Loading blocks...</span>
      </div>
    );
  }

  return (
    <div className={oc.pageFull}>
      <OtPageHeader title="OT Block Management" subtitle="Surgeon block times by room and day" />
      
      {!canEdit && (
        <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
          🔒 Read-Only Mode (Editable by <strong>OT Coordinator or Surgeon</strong>)
        </div>
      )}
      
      {blocks.length === 0 ? (
        <div className={`${oc.panel} py-12 text-center text-[var(--rcv-text-muted)]`}>
          No surgeon blocks registered.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {blocks.map((b) => (
            <div key={b._id || b.blockId} className={oc.panel}>
              <p className="font-bold">{b.surgeonName}</p>
              <p className="text-sm text-[var(--rcv-text-muted)]">
                {rooms.find((r) => (r.roomId || r._id) === b.roomId)?.name ?? b.roomName ?? b.roomId}
              </p>
              <p className="mt-2 text-sm">{DAYS[b.dayOfWeek]} · {b.startTime} – {b.endTime}</p>
              {b.notes && <p className="mt-1 text-xs text-[var(--rcv-text-muted)]">{b.notes}</p>}
              <p className="mt-2 text-xs">Effective from {b.effectiveFrom}{b.effectiveTo ? ` to ${b.effectiveTo}` : " (ongoing)"}</p>
            </div>
          ))}
        </div>
      )}

      <div className={`${oc.panel} mt-4`}>
        <p className="text-sm font-semibold">Registered Surgeons</p>
        <ul className="mt-2 space-y-1 text-sm text-[var(--rcv-text-muted)]">
          {surgeons.map((s) => (
            <li key={s._id || s.surgeonId}>{s.name} — {s.specialization || s.department || "Surgeon"}</li>
          ))}
          {surgeons.length === 0 && <li>No surgeons registered. Run seed script.</li>}
        </ul>
      </div>
    </div>
  );
}