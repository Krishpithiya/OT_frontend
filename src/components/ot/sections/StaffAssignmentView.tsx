"use client";

import { useState, useEffect, useCallback } from "react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { OtPageHeader } from "../OtPageHeader";
import { oc } from "../otStyles";
import { Loader2, Plus, X, Users } from "lucide-react";

const SHIFTS = ["Morning", "Afternoon", "Night"] as const;
const ASSIGNABLE_ROLES = ["Surgeon", "Anaesthetist", "OT Nurse", "Scrub Nurse", "Circulating Nurse", "OT Technician"] as const;

export function StaffAssignmentView() {
  const dateFilter = useOtStore((s) => s.dateFilter);
  const showToast = useOtStore((s) => s.showToast);
  const role = useOtStore((s) => s.role);
  const canEdit = role === "OT Coordinator" || role === "OT Nurse" || role === "OT Manager" || role === "Admin";

  const [assignments, setAssignments] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [formShift, setFormShift] = useState<string>("Morning");
  const [formRoomId, setFormRoomId] = useState<string>("");
  const [formStaffName, setFormStaffName] = useState("");
  const [formStaffRole, setFormStaffRole] = useState<string>("OT Nurse");
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [assignData, roomData] = await Promise.all([
        otSchedulingService.getStaffAssignments(dateFilter),
        otSchedulingService.getRooms(),
      ]);
      setAssignments(assignData);
      setRooms(roomData);
    } catch (err) {
      console.error("Failed to load staff assignments:", err);
    } finally {
      setLoading(false);
    }
  }, [dateFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAssign = async () => {
    if (!formStaffName || !formStaffRole) {
      showToast("Staff name and role are required", "error");
      return;
    }
    try {
      setSaving(true);
      await otSchedulingService.assignStaff({
        date: dateFilter,
        shift: formShift,
        roomId: formRoomId || undefined,
        staffName: formStaffName,
        staffRole: formStaffRole,
      });
      showToast("Staff assigned successfully");
      setFormStaffName("");
      setShowForm(false);
      await fetchData();
    } catch (err) {
      console.error(err);
      showToast("Failed to assign staff", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await otSchedulingService.removeStaffAssignment(id);
      showToast("Assignment removed");
      await fetchData();
    } catch (err) {
      showToast("Failed to remove", "error");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        <span className="ml-2 text-sm text-slate-500">Loading staff roster...</span>
      </div>
    );
  }

  return (
    <div className={oc.pageFull}>
      <OtPageHeader
        title="Staff / Team Assignment"
        subtitle={`Duty roster for ${dateFilter} — assign surgeons, anaesthetists, and nurses to OT rooms per shift`}
        actions={
          canEdit ? (
            <button type="button" onClick={() => setShowForm(!showForm)} className={`${oc.btnPrimary} inline-flex items-center gap-1.5`}>
              <Plus className="h-4 w-4" />
              Assign Staff
            </button>
          ) : undefined
        }
      />

      {!canEdit && (
        <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
          🔒 Read-Only Mode (Editable by <strong>OT Coordinator or OT Nurse</strong>)
        </div>
      )}

      {/* Assignment Form */}
      {showForm && (
        <div className={`${oc.panel} mt-4 border border-[#0e3293]/20 p-4`}>
          <h3 className="text-sm font-bold text-slate-800 mb-3">New Staff Assignment</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="text-xs font-semibold text-slate-500 mb-1 block">Shift *</label>
              <select className={oc.select} value={formShift} onChange={(e) => setFormShift(e.target.value)}>
                {SHIFTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 mb-1 block">OT Room</label>
              <select className={oc.select} value={formRoomId} onChange={(e) => setFormRoomId(e.target.value)}>
                <option value="">-- Unassigned --</option>
                {rooms.map((r: any) => <option key={r._id} value={r._id}>{r.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 mb-1 block">Staff Name *</label>
              <input className={oc.input} placeholder="e.g. Dr. Sharma" value={formStaffName} onChange={(e) => setFormStaffName(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 mb-1 block">Role *</label>
              <select className={oc.select} value={formStaffRole} onChange={(e) => setFormStaffRole(e.target.value)}>
                {ASSIGNABLE_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={handleAssign} disabled={saving} className={oc.btnPrimary}>
              {saving ? "Saving..." : "Confirm Assignment"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className={oc.btnGhost}>Cancel</button>
          </div>
        </div>
      )}

      {/* Roster Grid — one table per shift */}
      {SHIFTS.map((shift) => {
        const shiftAssignments = assignments.filter((a) => a.shift === shift);
        return (
          <div key={shift} className="mt-6">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-600 mb-2 flex items-center gap-2">
              <Users className="h-4 w-4 text-[#0e3293]" />
              {shift} Shift
              <span className="text-xs font-normal text-slate-400">({shiftAssignments.length} assignments)</span>
            </h3>
            {shiftAssignments.length === 0 ? (
              <p className="text-xs text-slate-400 italic ml-6">No staff assigned for this shift yet</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase tracking-wider">
                      <th className="p-2.5">Staff Name</th>
                      <th className="p-2.5">Role</th>
                      <th className="p-2.5">OT Room</th>
                      <th className="p-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {shiftAssignments.map((a: any) => (
                      <tr key={a._id} className="hover:bg-slate-50/50">
                        <td className="p-2.5 font-bold text-slate-900">{a.staffName}</td>
                        <td className="p-2.5">
                          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#0e3293]">
                            {a.staffRole}
                          </span>
                        </td>
                        <td className="p-2.5 text-slate-600">{a.roomName || "Unassigned"}</td>
                        <td className="p-2.5 text-right">
                          <button type="button" onClick={() => handleRemove(a._id)} className="text-red-500 hover:text-red-700">
                            <X className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}