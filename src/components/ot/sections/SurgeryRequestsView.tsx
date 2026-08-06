"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Plus, CheckCircle, Clock, Loader2, Calendar } from "lucide-react";
import { surgeryRequestService } from "@/services/surgeryRequestService";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { OtPageHeader } from "../OtPageHeader";
import { oc } from "../otStyles";
import type { SurgeryRequest, SurgeryRequestStatus } from "@/types/ot";

const STATUS_COLORS: Record<string, string> = {
  Draft: "ot-badge-muted", Submitted: "ot-badge-info", Approved: "ot-badge-success",
  Scheduled: "ot-badge-success", Rejected: "ot-badge-danger", OnHold: "ot-badge-warn",
  Completed: "ot-badge-muted", Cancelled: "ot-badge-danger", UnderReview: "ot-badge-warn",
};

export function SurgeryRequestsView() {
  const showToast = useOtStore((s) => s.showToast);
  const dateFilter = useOtStore((s) => s.dateFilter);
  const role = useOtStore((s) => s.role);
  const isCoordinator = role === "OT Coordinator" || role === "OT Manager";

  const [requests, setRequests] = useState<SurgeryRequest[]>([]);
  const [dbPatients, setDbPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showAllDates, setShowAllDates] = useState(false);

  const [form, setForm] = useState({
    uhid: "", patientName: "", age: 45, gender: "Male", admittingDiagnosis: "",
    procedureName: "", specialty: "General Surgery" as const, urgency: "Elective" as const,
    pathway: "ipd" as const, notes: "",
    implantAnticipated: false, icuRequired: false, bloodRequired: false, bloodPcv: 2,
  });

  // Load all MongoDB database patients for the dropdown
  useEffect(() => {
    const loadDbPatients = async () => {
      try {
        const cases = await otSchedulingService.getCasesForDate("");
        if (cases && Array.isArray(cases)) {
          const map = new Map();
          cases.forEach((c: any) => {
            if (c.uhid && !map.has(c.uhid)) {
              map.set(c.uhid, {
                uhid: c.uhid,
                patientName: c.patientName,
                admittingDiagnosis: c.admittingDiagnosis || c.surgeryName || "Cholelithiasis",
                procedureName: c.surgeryName || "Laparoscopic Cholecystectomy",
                age: c.age || 45,
                gender: c.gender || "Male",
              });
            }
          });
          setDbPatients(Array.from(map.values()));
        }
      } catch (err) {
        console.error("Failed to load MongoDB patients:", err);
      }
    };
    loadDbPatients();
  }, []);

  // Fetch requests from API
  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      const data = await surgeryRequestService.getAll();
      setRequests(data || []);
    } catch (error) {
      console.error("Failed to fetch surgery requests:", error);
      showToast("Failed to load requests", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // Filter requests by header dateFilter unless user chooses to view all dates
  const displayedRequests = requests.filter((r) => {
    if (showAllDates || !dateFilter) return true;
    const reqDateStr = (r as any).createdAt || (r as any).requestedDate;
    if (!reqDateStr) return true;
    const dateOnly = new Date(reqDateStr).toISOString().slice(0, 10);
    return dateOnly === dateFilter;
  });

  // Create request via API
  const submit = async () => {
    if (!form.uhid || !form.patientName || !form.procedureName) {
      showToast("Fill required fields", "error");
      return;
    }
    try {
      setSubmitting(true);
      await surgeryRequestService.create({
        uhid: form.uhid, encounterId: `ENC-${Date.now()}`, encounterType: "IPD",
        patientName: form.patientName, age: form.age, gender: form.gender,
        admittingDiagnosis: form.admittingDiagnosis || form.procedureName,
        plannedProcedures: [{ name: form.procedureName, code: "AUTO" }],
        specialty: form.specialty, urgency: form.urgency, pathway: form.pathway,
        requestedBy: "DOC-001", requestedByName: "Dr. Surgeon",
        implantAnticipated: form.implantAnticipated,
        icuRequired: form.icuRequired,
        bloodRequired: form.bloodRequired,
        notes: form.notes,
      });
      showToast("Surgery request submitted to MongoDB");
      setShowForm(false);
      setForm({
        uhid: "", patientName: "", age: 45, gender: "Male", admittingDiagnosis: "",
        procedureName: "", specialty: "General Surgery", urgency: "Elective",
        pathway: "ipd", notes: "",
        implantAnticipated: false, icuRequired: false, bloodRequired: false, bloodPcv: 2,
      });
      await fetchRequests();
    } catch (error) {
      console.error("Failed to create request:", error);
      showToast("Failed to submit request", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Update status via API
  const setStatus = async (id: string, status: SurgeryRequestStatus) => {
    try {
      await surgeryRequestService.updateStatus(id, status);
      showToast(`Request ${status}`);
      await fetchRequests();
    } catch (error) {
      console.error("Failed to update status:", error);
      showToast("Failed to update status", "error");
    }
  };

  return (
    <div className={oc.pageFull}>
      <OtPageHeader
        title="Surgery Requests"
        subtitle="Formal surgical intent before OT booking"
        actions={(
          <button type="button" onClick={() => setShowForm(!showForm)} className={oc.btnPrimary}>
            <Plus className="mr-1 inline h-4 w-4" /> New Request
          </button>
        )}
      />

      {/* Date Filter Status Banner */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-[#0e3293]" />
          <span>
            Filter: <strong>{showAllDates ? "All Dates" : dateFilter || "Selected Date"}</strong> ({displayedRequests.length} requests)
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowAllDates(!showAllDates)}
          className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          {showAllDates ? "Filter by Header Date" : "Show All Dates"}
        </button>
      </div>

      {showForm && (
        <div className={`${oc.panel} mb-5 grid gap-3 sm:grid-cols-2`}>
          <div className="sm:col-span-2 rounded-lg border border-blue-200 bg-blue-50 p-3">
            <label className="block text-xs font-bold uppercase text-[#0e3293] mb-1">Select Patient from Database</label>
            <select
              className={`${oc.input} border-[#0e3293] font-semibold text-slate-800 bg-white`}
              onChange={(e) => {
                const selectedUhid = e.target.value;
                const p = dbPatients.find((item) => item.uhid === selectedUhid);
                if (p) {
                  setForm({
                    ...form,
                    uhid: p.uhid,
                    patientName: p.patientName,
                    admittingDiagnosis: p.admittingDiagnosis,
                    procedureName: p.procedureName,
                    age: p.age,
                    gender: p.gender,
                  });
                }
              }}
            >
              <option value="">-- Select Patient from Database ({dbPatients.length} Patients Available) --</option>
              {dbPatients.map((p) => (
                <option key={p.uhid} value={p.uhid}>
                  {p.patientName} ({p.uhid}) · {p.admittingDiagnosis}
                </option>
              ))}
            </select>
          </div>

          {(["uhid", "patientName", "admittingDiagnosis", "procedureName", "notes"] as const).map((f) => (
            <label key={f} className="block text-sm">
              <span className="mb-1 block text-xs font-medium uppercase text-[var(--rcv-text-muted)]">{f}</span>
              <input className={oc.input} value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })} />
            </label>
          ))}
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium uppercase text-[var(--rcv-text-muted)]">Urgency</span>
            <select className={oc.input} value={form.urgency} onChange={(e) => setForm({ ...form, urgency: e.target.value as typeof form.urgency })}>
              <option value="Elective">Elective</option>
              <option value="Urgent">Urgent</option>
              <option value="Emergency">Emergency</option>
            </select>
          </label>

          <div className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-bold text-slate-800 mb-2">Pre-Op Resource Requirements</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <label className="flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.implantAnticipated}
                  onChange={(e) => setForm({ ...form, implantAnticipated: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-[#0e3293]"
                />
                Implant Anticipated
              </label>
              <label className="flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.icuRequired}
                  onChange={(e) => setForm({ ...form, icuRequired: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-[#0e3293]"
                />
                ICU Bed Reservation
              </label>
              <label className="flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.bloodRequired}
                  onChange={(e) => setForm({ ...form, bloodRequired: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-[#0e3293]"
                />
                Blood Products Required (2 Units PCV)
              </label>
            </div>
          </div>
          <div className="sm:col-span-2 flex gap-2">
            <button type="button" onClick={submit} disabled={submitting} className={oc.btnPrimary}>
              {submitting ? <Loader2 className="mr-1 inline h-4 w-4 animate-spin" /> : null}
              Submit Request
            </button>
            <button type="button" onClick={() => setShowForm(false)} className={oc.btnGhost}>Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--rcv-text-muted)]" />
          <span className="ml-2 text-sm text-[var(--rcv-text-muted)]">Loading requests...</span>
        </div>
      ) : displayedRequests.length === 0 ? (
        <div className="py-12 text-center text-sm text-[var(--rcv-text-muted)]">
          No surgery requests found for {dateFilter || "selected date"}.
          <div className="mt-2">
            <button
              type="button"
              onClick={() => setShowAllDates(true)}
              className="text-xs font-semibold text-[#0e3293] underline hover:text-blue-800"
            >
              Show all surgery requests across all dates
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {displayedRequests.map((r) => (
            <div key={r.requestId || (r as any)._id} className={oc.panel}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold">
                    {r.patientName} <span className="text-sm font-normal text-[var(--rcv-text-muted)]">({r.uhid})</span>
                  </p>
                  <p className="text-sm">{r.plannedProcedures?.map((p) => p.name).join(", ")}</p>
                  <p className="mt-1 text-xs text-[var(--rcv-text-muted)]">
                    {r.specialty} · {r.urgency} · {r.pathway} · Requested: {new Date((r as any).createdAt || Date.now()).toLocaleDateString("en-IN")}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_COLORS[r.status] ?? ""}`}>
                  {r.status === "Submitted" ? "Submitted (Pending Scheduling)" : r.status}
                </span>
              </div>

              {/* Action Buttons for OT Coordinator vs Read-only Status for Clinicians */}
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                {isCoordinator ? (
                  <>
                    {r.status === "Submitted" && (
                      <>
                        <button type="button" onClick={() => setStatus((r as any)._id || r.requestId, "Approved")} className={oc.btnSmPrimary}>
                          <CheckCircle className="mr-1 inline h-3 w-3" /> Approve Request
                        </button>
                        <button type="button" onClick={() => setStatus((r as any)._id || r.requestId, "OnHold")} className={oc.btnSmGhost}>
                          <Clock className="mr-1 inline h-3 w-3" /> Hold
                        </button>
                      </>
                    )}
                    {r.status === "Approved" && !r.caseId && (
                      <Link href="/ot/scheduling" className={oc.btnSmPrimary}>
                        Schedule in OT ➔
                      </Link>
                    )}
                    {r.caseId && (
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded">
                        ✓ Scheduled as Case {r.caseId}
                      </span>
                    )}
                  </>
                ) : (
                  <div className="text-xs text-slate-600 font-medium">
                    {r.status === "Submitted" && (
                      <span className="inline-flex items-center gap-1.5 text-amber-800 bg-amber-50 px-3 py-1 rounded-lg border border-amber-300 font-semibold">
                        <Clock className="h-3.5 w-3.5 text-amber-600" /> Pending Scheduling — Awaiting OT Coordinator Review
                      </span>
                    )}
                    {r.status === "Approved" && !r.caseId && (
                      <span className="inline-flex items-center gap-1.5 text-blue-800 bg-blue-50 px-3 py-1 rounded-lg border border-blue-300 font-semibold">
                        <CheckCircle className="h-3.5 w-3.5 text-blue-600" /> Approved — Ready for OT Room Scheduling
                      </span>
                    )}
                    {r.caseId && (
                      <span className="inline-flex items-center gap-1.5 text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-300 font-semibold">
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-600" /> Scheduled in OT
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}