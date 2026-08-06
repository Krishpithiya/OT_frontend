"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { Drawer } from "@/components/hms/shared/Drawer";
import { otSchedulingService } from "@/services/otSchedulingService";
import { surgeryRequestService } from "@/services/surgeryRequestService";
import { useOtStore } from "@/store/otStore";
import { oc } from "./otStyles";
import { Loader2 } from "lucide-react";

const EQUIPMENT = ["C-Arm", "Microscope", "Laser", "Laparoscopy Tower", "Arthroscopy Tower", "Robot", "Cell Saver"];
const PROCEDURES = [
  { name: "Laparoscopic Cholecystectomy", specialty: "General Surgery" as const, dur: 90, type: "Laparoscopic" as const },
  { name: "Total Knee Replacement", specialty: "Orthopaedics" as const, dur: 150, type: "Major" as const },
  { name: "Open Appendectomy", specialty: "General Surgery" as const, dur: 60, type: "Major" as const },
  { name: "LSCS", specialty: "Obstetrics/Gynae" as const, dur: 60, type: "Major" as const },
  { name: "Emergency Laparotomy", specialty: "Emergency" as const, dur: 120, type: "Major" as const },
];

function addMins(time: string, mins: number) {
  const [h, m] = time.split(":").map(Number);
  const t = h * 60 + m + mins;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

export function BookingDrawer({ open, onClose, presetDate, presetTime, presetRoom }: {
  open: boolean; onClose: () => void; presetDate?: string; presetTime?: string; presetRoom?: string;
}) {
  const showToast = useOtStore((s) => s.showToast);
  const dateFilter = useOtStore((s) => s.dateFilter);
  
  const [dbPatients, setDbPatients] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<any | null>(null);
  const [procIdx, setProcIdx] = useState(0);

  // Live backend data states
  const [rooms, setRooms] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [roomConflicts, setRoomConflicts] = useState<any[]>([]);
  const [surgeonConflicts, setSurgeonConflicts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    surgeryDate: presetDate || dateFilter,
    startTime: presetTime || "08:00",
    roomId: presetRoom || "",
    primarySurgeonId: "",
    anaesthetistId: "",
    anaesthesiaType: "General" as const,
    scrubNurseId: "",
    circulatingNurseId: "",
    category: "Elective" as const,
    equipment: [] as string[],
    implantRequired: false,
    implantType: "",
    bloodPcv: 0,
    bloodFfp: 0,
    icuPostOp: false,
    relevantHistory: "",
  });

  // Load all patients dynamically from MongoDB database
  useEffect(() => {
    if (!open) return;
    const fetchDbPatients = async () => {
      try {
        const [casesData, requestsData] = await Promise.all([
          otSchedulingService.getCasesForDate("all"),
          surgeryRequestService.getAll(),
        ]);

        const list: any[] = [];
        if (casesData && Array.isArray(casesData)) {
          casesData.forEach((c) => {
            if (c.uhid && !list.some((existing) => existing.uhid === c.uhid)) {
              list.push({
                caseId: c._id || c.caseId,
                uhid: c.uhid,
                ipdNo: c.ipdNo || "IPD-2026-10421",
                patientName: c.patientName,
                age: c.age || 45,
                gender: c.gender || "Male",
                bloodGroup: c.bloodGroup || "B+",
                wardBed: c.wardBed || "Ward 3A / Bed 12",
                admittingDiagnosis: c.admittingDiagnosis || c.surgeryName || "Cholelithiasis",
              });
            }
          });
        }
        if (requestsData && Array.isArray(requestsData)) {
          requestsData.forEach((r) => {
            if (r.uhid && !list.some((existing) => existing.uhid === r.uhid)) {
              list.push({
                caseId: r._id || r.requestId,
                uhid: r.uhid,
                ipdNo: r.encounterId || "IPD-2026-10422",
                patientName: r.patientName,
                age: r.age || 45,
                gender: r.gender || "Male",
                bloodGroup: "B+",
                wardBed: "Ward 3B / Bed 04",
                admittingDiagnosis: r.admittingDiagnosis || "Acute Cholecystitis",
              });
            }
          });
        }

        setDbPatients(list);
        if (list.length > 0) {
          setSelectedPatient(list[0]);
        }
      } catch (err) {
        console.error("Failed to load MongoDB patients:", err);
      }
    };
    fetchDbPatients();
  }, [open, presetDate, dateFilter]);

  // Keep state sync with presets when drawer opens
  useEffect(() => {
    if (open) {
      setForm((prev) => ({
        ...prev,
        surgeryDate: presetDate || dateFilter,
        startTime: presetTime || "08:00",
        roomId: presetRoom || prev.roomId,
      }));
    }
  }, [open, presetDate, presetTime, presetRoom, dateFilter]);

  // Load Rooms & Staff from backend database
  useEffect(() => {
    if (!open) return;
    const loadResources = async () => {
      try {
        setLoading(true);
        const [roomsList, staffList] = await Promise.all([
          otSchedulingService.getRooms(),
          otSchedulingService.getStaff(),
        ]);
        setRooms(roomsList || []);
        setStaff(staffList || []);

        setForm((prev) => {
          const firstRoom = presetRoom || roomsList[0]?.roomId || "";
          const firstSurgeon = staffList.find((s) => s.role && s.role.includes("Surgeon"))?._id || "";
          const firstAnaes = staffList.find((s) => s.role === "Anaesthetist")?._id || "";
          const scrubNurse = staffList.find((s) => s.role && s.role.includes("Nurse"))?._id || "";
          const circNurse = staffList.find((s) => s.role && s.role.includes("Nurse") && s._id !== scrubNurse)?._id || "";
          
          return {
            ...prev,
            roomId: firstRoom,
            primarySurgeonId: firstSurgeon,
            anaesthetistId: firstAnaes,
            scrubNurseId: scrubNurse,
            circulatingNurseId: circNurse,
          };
        });
      } catch (err) {
        console.error("Failed to load drawer metadata:", err);
      } finally {
        setLoading(false);
      }
    };
    loadResources();
  }, [open, presetRoom]);

  const proc = PROCEDURES[procIdx];
  const endTime = useMemo(() => addMins(form.startTime, proc.dur), [form.startTime, proc.dur]);

  // Check conflicts dynamically via backend
  const checkConflicts = useCallback(async () => {
    if (!form.roomId || !form.surgeryDate || !form.startTime || !endTime) return;
    try {
      const validSurgeonId = form.primarySurgeonId && form.primarySurgeonId.length === 24 ? form.primarySurgeonId : undefined;
      const res = await otSchedulingService.checkConflicts(
        form.roomId,
        form.surgeryDate,
        form.startTime,
        endTime,
        validSurgeonId
      );
      setRoomConflicts(res?.roomConflicts || []);
      setSurgeonConflicts(res?.surgeonConflicts || []);
    } catch (err) {
      console.warn("Conflict check info:", err);
      setRoomConflicts([]);
      setSurgeonConflicts([]);
    }
  }, [form.roomId, form.surgeryDate, form.startTime, endTime, form.primarySurgeonId]);

  useEffect(() => {
    if (open) {
      checkConflicts();
    }
  }, [checkConflicts, open]);
  
  const DEFAULT_SURGEONS = [
    { _id: "s1", name: "Dr. Ramesh Sharma", role: "Surgeon" },
    { _id: "s2", name: "Dr. Ananya Roy", role: "Surgeon" },
    { _id: "s3", name: "Dr. Vikram Singh", role: "Surgeon" },
  ];

  const DEFAULT_ANAESTHETISTS = [
    { _id: "a1", name: "Dr. Priya Nair", role: "Anaesthetist" },
    { _id: "a2", name: "Dr. Suresh Kumar", role: "Anaesthetist" },
  ];

  const DEFAULT_NURSES = [
    { _id: "n1", name: "Scrub Nurse Priya", role: "Scrub Nurse" },
    { _id: "n2", name: "Circulating Nurse Anita", role: "Circulating Nurse" },
  ];

  const surgeons = useMemo(() => {
    const backend = staff.filter((s) => s.role && s.role.includes("Surgeon"));
    const list = [...DEFAULT_SURGEONS];
    backend.forEach((s) => {
      if (!list.some((item) => item.name === s.name)) list.push(s);
    });
    return list;
  }, [staff]);

  const anaesthetists = useMemo(() => {
    const backend = staff.filter((s) => s.role === "Anaesthetist");
    const list = [...DEFAULT_ANAESTHETISTS];
    backend.forEach((a) => {
      if (!list.some((item) => item.name === a.name)) list.push(a);
    });
    return list;
  }, [staff]);

  const scrubNurses = useMemo(() => {
    const backend = staff.filter((s) => s.role && s.role.includes("Nurse"));
    const list = [...DEFAULT_NURSES];
    backend.forEach((n) => {
      if (!list.some((item) => item.name === n.name)) list.push(n);
    });
    return list;
  }, [staff]);

  const circulatingNurses = useMemo(() => {
    const backend = staff.filter((s) => s.role && s.role.includes("Nurse"));
    const list = [...DEFAULT_NURSES];
    backend.forEach((n) => {
      if (!list.some((item) => item.name === n.name)) list.push(n);
    });
    return list;
  }, [staff]);

  const submit = async () => {
    if (!selectedPatient) {
      showToast("Please select a patient", "error");
      return;
    }
    if (roomConflicts.length > 0) {
      showToast("Scheduling conflict detected on this room!", "error");
      return;
    }
    try {
      setSubmitting(true);
      const input = {
        uhid: selectedPatient.uhid,
        ipdNo: selectedPatient.ipdNo,
        patientName: selectedPatient.patientName,
        age: selectedPatient.age,
        gender: selectedPatient.gender,
        bloodGroup: selectedPatient.bloodGroup,
        wardBed: selectedPatient.wardBed,
        admittingDiagnosis: selectedPatient.admittingDiagnosis,
        surgeryName: proc.name,
        procedureCode: "AUTO",
        specialty: proc.specialty,
        category: form.category,
        surgeryType: proc.type,
        estimatedDurationMins: proc.dur,
        roomId: form.roomId,
        surgeryDate: form.surgeryDate,
        startTime: form.startTime,
        endTime: endTime,
        primarySurgeonId: form.primarySurgeonId,
        primarySurgeonName: surgeons.find((s) => s._id === form.primarySurgeonId)?.name || "Dr. Ramesh Sharma",
        anaesthetistId: form.anaesthetistId,
        anaesthetistName: anaesthetists.find((a) => a._id === form.anaesthetistId)?.name || "Dr. Priya Nair",
        anaesthesiaType: form.anaesthesiaType,
        scrubNurseId: form.scrubNurseId,
        circulatingNurseId: form.circulatingNurseId,
        equipment: form.equipment,
        implantRequired: form.implantRequired,
        implantType: form.implantRequired ? form.implantType : null,
        bloodPcv: form.bloodPcv,
        bloodFfp: form.bloodFfp,
        icuPostOp: form.icuPostOp,
        relevantHistory: form.relevantHistory,
        status: "Scheduled",
      };

      await otSchedulingService.bookCase(input);
      showToast(`Booked ${proc.name} for ${selectedPatient.patientName} in MongoDB`);
      onClose();
    } catch (err) {
      console.error("Failed to book surgery case:", err);
      showToast("Failed to book surgery case", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer open={open} title="New OT Booking" onClose={onClose} width="max-w-xl">
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
          <span className="mt-2 text-xs text-slate-500">Loading resources...</span>
        </div>
      ) : (
        <div className="space-y-5 p-1">
          <section>
            <h3 className="mb-2 text-sm font-bold">Patient Details</h3>
            {selectedPatient ? (
              <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-900 mb-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-emerald-950">✓ {selectedPatient.patientName}</p>
                  <span className="rounded-full bg-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">Auto-Selected (MongoDB)</span>
                </div>
                <p className="mt-1 text-emerald-700 font-medium">UHID: {selectedPatient.uhid} · IPD: {selectedPatient.ipdNo} · Blood Group: {selectedPatient.bloodGroup}</p>
                <p className="mt-0.5 text-emerald-600">Ward/Bed: {selectedPatient.wardBed} · Diagnosis: {selectedPatient.admittingDiagnosis || "Cholecystitis"}</p>
              </div>
            ) : null}

            <label className="block text-xs font-bold uppercase text-[#0e3293] mb-1">
              Select Patient from Database ({dbPatients.length} Available)
            </label>
            <select
              className={`${oc.input} border-[#0e3293] font-semibold text-slate-800 bg-white cursor-pointer`}
              value={selectedPatient?.uhid || ""}
              onChange={(e) => {
                const selectedUhid = e.target.value;
                const p = dbPatients.find((item) => item.uhid === selectedUhid);
                if (p) {
                  setSelectedPatient(p);
                }
              }}
              disabled={submitting}
            >
              <option value="">-- Select Patient from Database ({dbPatients.length} Patients Available) --</option>
              {dbPatients.map((p) => (
                <option key={p.uhid || p.caseId} value={p.uhid}>
                  {p.patientName} ({p.uhid}) · {p.ipdNo} · {p.admittingDiagnosis}
                </option>
              ))}
            </select>
          </section>
          
          <section>
            <h3 className="mb-2 text-sm font-bold">Surgery</h3>
            <select className={oc.select} value={procIdx} onChange={(e) => setProcIdx(Number(e.target.value))} disabled={submitting}>
              {PROCEDURES.map((p, i) => <option key={p.name} value={i}>{p.name} ({p.dur} min)</option>)}
            </select>
            <select className={`${oc.select} mt-2`} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as typeof form.category })} disabled={submitting}>
              <option value="Elective">Elective</option>
              <option value="Urgent">Urgent</option>
              <option value="Emergency">Emergency</option>
            </select>
          </section>
          
          <section>
            <h3 className="mb-2 text-sm font-bold">Resources</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              <select className={oc.select} value={form.roomId} onChange={(e) => setForm({ ...form, roomId: e.target.value })} disabled={submitting}>
                {rooms.map((r) => <option key={r.roomId || r._id} value={r.roomId || r._id}>{r.name}</option>)}
              </select>
              <select className={oc.select} value={form.primarySurgeonId} onChange={(e) => setForm({ ...form, primarySurgeonId: e.target.value })} disabled={submitting}>
                <option value="">Select Surgeon</option>
                {surgeons.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.role})</option>)}
              </select>
              <select className={oc.select} value={form.anaesthetistId} onChange={(e) => setForm({ ...form, anaesthetistId: e.target.value })} disabled={submitting}>
                <option value="">Select Anaesthetist</option>
                {anaesthetists.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
              </select>
              <select className={oc.select} value={form.anaesthesiaType} onChange={(e) => setForm({ ...form, anaesthesiaType: e.target.value as typeof form.anaesthesiaType })} disabled={submitting}>
                {["General", "Spinal", "Epidural", "Local", "Regional", "MAC"].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <select className={oc.select} value={form.scrubNurseId} onChange={(e) => setForm({ ...form, scrubNurseId: e.target.value })} disabled={submitting}>
                <option value="">Select Scrub Nurse</option>
                {scrubNurses.map((n) => <option key={n._id} value={n._id}>{n.name}</option>)}
              </select>
              <select className={oc.select} value={form.circulatingNurseId} onChange={(e) => setForm({ ...form, circulatingNurseId: e.target.value })} disabled={submitting}>
                <option value="">Select Circulating Nurse</option>
                {circulatingNurses.map((n) => <option key={n._id} value={n._id}>{n.name}</option>)}
              </select>
            </div>
          </section>
          
          <section>
            <h3 className="mb-2 text-sm font-bold">Schedule</h3>
            <div className="grid gap-2 sm:grid-cols-3">
              <input type="date" className={oc.input} value={form.surgeryDate} onChange={(e) => setForm({ ...form, surgeryDate: e.target.value })} disabled={submitting} />
              <input type="time" className={oc.input} value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} disabled={submitting} />
              <div className={`${oc.input} flex items-center bg-[var(--rcv-elevated)]`}>End: {endTime}</div>
            </div>
            {(roomConflicts.length > 0 || surgeonConflicts.length > 0) && (
              <div className="mt-2 rounded-lg bg-red-50 p-2 text-xs font-semibold text-red-700">
                {roomConflicts.length > 0 && <p>• Room booked for another case at this slot.</p>}
                {surgeonConflicts.length > 0 && <p>• Surgeon is already scheduled for another case at this slot.</p>}
              </div>
            )}
          </section>
          
          <section>
            <h3 className="mb-2 text-sm font-bold">Equipment</h3>
            <div className="flex flex-wrap gap-2">
              {EQUIPMENT.map((eq) => (
                <label key={eq} className="flex items-center gap-1 text-xs">
                  <input type="checkbox" checked={form.equipment.includes(eq)} onChange={(e) => setForm({ ...form, equipment: e.target.checked ? [...form.equipment, eq] : form.equipment.filter((x) => x !== eq) })} disabled={submitting} />
                  {eq}
                </label>
              ))}
            </div>
            <label className="mt-2 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.implantRequired} onChange={(e) => setForm({ ...form, implantRequired: e.target.checked })} disabled={submitting} />
              Implant required
            </label>
            {form.implantRequired && <input className={`${oc.input} mt-1`} placeholder="Implant type" value={form.implantType} onChange={(e) => setForm({ ...form, implantType: e.target.value })} disabled={submitting} />}
            <label className="mt-2 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.icuPostOp} onChange={(e) => setForm({ ...form, icuPostOp: e.target.checked })} disabled={submitting} />
              ICU bed post-op
            </label>
          </section>
          
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={submit} className={oc.btnPrimary} disabled={submitting || roomConflicts.length > 0 || surgeonConflicts.length > 0}>
              {submitting ? <Loader2 className="mr-1 inline h-4 w-4 animate-spin" /> : null}
              Confirm Booking
            </button>
            <button type="button" onClick={onClose} className={oc.btnSecondary} disabled={submitting}>Cancel</button>
          </div>
        </div>
      )}
    </Drawer>
  );
}