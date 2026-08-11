"use client";

import { useState, useEffect } from "react";
import { getIntraOpEvents, logIntraOpEvent, getCaseById } from "@/lib/ot/mockStore";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtRefresh } from "@/lib/ot/useOtData";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { WhoChecklistForm } from "../shared/WhoChecklistForm";
import { oc } from "../otStyles";
import { Clock, Lock } from "lucide-react";

export function IntraOpChartingView({ caseId }: { caseId: string }) {
  useOtRefresh();
  const showToast = useOtStore((s) => s.showToast);
  const { afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const canEdit = canEditSection("intra-op");
  const ownerRole = getOwnerRoleName("intra-op");

  const [activeTab, setActiveTab] = useState<"timings" | "signin" | "timeout" | "signout" | "events">("timings");
  const events = getIntraOpEvents(caseId);
  const c = getCaseById(caseId);

  // Dedicated Intra-op Timings State
  const [incisionTime, setIncisionTime] = useState("");
  const [surgeryEndTime, setSurgeryEndTime] = useState("");
  const [anaesthesiaEndTime, setAnaesthesiaEndTime] = useState("");
  const [historyList, setHistoryList] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);

  const [desc, setDesc] = useState("");
  const [eventType, setEventType] = useState<"incision" | "closure" | "critical_event" | "antibiotic">("incision");

  useEffect(() => {
    async function loadCaseTimings() {
      if (!caseId) return;
      try {
        const data = await otSchedulingService.getCaseById(caseId);
        if (data) {
          setIncisionTime(data.incisionTime || "09:15");
          setSurgeryEndTime(data.surgeryEndTime || "10:30");
          setAnaesthesiaEndTime(data.anaesthesiaEndTime || "10:40");
          setHistoryList(data.intraOpTimingsHistory || []);
        }
      } catch (err) {
        console.warn("Failed to load case timings from DB:", err);
      }
    }
    loadCaseTimings();
  }, [caseId]);

  const saveTimings = async () => {
    if (!canEdit) return;
    try {
      setSaving(true);
      const res = await otSchedulingService.saveIntraOpTimings(caseId, {
        incisionTime,
        surgeryEndTime,
        anaesthesiaEndTime,
        savedBy: "Surgeon",
      });

      if (res) {
        setHistoryList(res.intraOpTimingsHistory || []);
      }

      logIntraOpEvent(caseId, "incision", `Incision Time: ${incisionTime}`, "Surgeon");
      logIntraOpEvent(caseId, "closure", `Surgery End: ${surgeryEndTime}, Anaesthesia End: ${anaesthesiaEndTime}`, "Surgeon");

      if (c) {
        if (!c.progress) c.progress = {};
        c.progress.intraOpDone = true;
      }

      const storeCase = getCaseById(caseId);
      if (storeCase) {
        if (!storeCase.progress) storeCase.progress = {};
        storeCase.progress.intraOpDone = true;
      }

      showToast("Intra-op timings saved to MongoDB & history recorded");
      afterSectionSave();
    } catch (err) {
      console.error(err);
      showToast("Failed to save timings to MongoDB", "error");
    } finally {
      setSaving(false);
    }
  };

  const log = () => {
    if (!canEdit) return;
    const result = logIntraOpEvent(caseId, eventType, desc || eventType, "Surgeon");
    if (!result.ok) { showToast(result.error ?? "Blocked", "error"); return; }
    showToast("Event logged");
    setDesc("");
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab("timings")}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${activeTab === "timings" ? "bg-[#0e3293] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
        >
          1. Intra-op Timings
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("signin")}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${activeTab === "signin" ? "bg-[#0e3293] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
        >
          2. WHO Sign In
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("timeout")}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${activeTab === "timeout" ? "bg-[#0e3293] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
        >
          3. WHO Time Out
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("signout")}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${activeTab === "signout" ? "bg-[#0e3293] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
        >
          4. WHO Sign Out
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("events")}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${activeTab === "events" ? "bg-[#0e3293] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
        >
          5. Event Log
        </button>
      </div>

      {activeTab === "timings" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#0e3293] flex items-center gap-2">
                <Clock className="h-5 w-5" /> Intraoperative Timings
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Record key surgical timestamps for patient {c?.patientName || "—"}</p>
            </div>
            {!canEdit && (
              <div className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                <Lock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                <span>Read-Only Mode (Editable by <strong>{ownerRole}</strong>)</span>
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-xs">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Incision Time</label>
              <input
                type="text"
                className={oc.input}
                value={incisionTime}
                onChange={(e) => setIncisionTime(e.target.value)}
                placeholder="09:15"
                disabled={!canEdit || saving}
              />
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-xs">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Surgery End</label>
              <input
                type="text"
                className={oc.input}
                value={surgeryEndTime}
                onChange={(e) => setSurgeryEndTime(e.target.value)}
                placeholder="10:30"
                disabled={!canEdit || saving}
              />
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-xs">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Anaesthesia End</label>
              <input
                type="text"
                className={oc.input}
                value={anaesthesiaEndTime}
                onChange={(e) => setAnaesthesiaEndTime(e.target.value)}
                placeholder="10:40"
                disabled={!canEdit || saving}
              />
            </div>
          </div>

          {canEdit && (
            <button
              type="button"
              onClick={saveTimings}
              disabled={saving}
              className={oc.btnPrimary}
            >
              {saving ? "Saving to Database..." : "Save Intra-op Timings"}
            </button>
          )}

          {/* Timings Log History Section */}
          <div className="mt-6 pt-4 border-t border-slate-200">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-slate-400" /> Recorded Timings History
            </h3>
            {historyList.length === 0 ? (
              <div className="rounded-lg border-2 border-dashed border-slate-200 py-4 text-center text-xs text-slate-400">
                No timing history logged yet. Click save above to record timestamps.
              </div>
            ) : (
              <div className="space-y-2">
                {historyList.map((item: any, idx: number) => (
                  <div key={idx} className={`${oc.panel} border-l-4 border-l-[#0e3293] bg-blue-50/30 text-xs`}>
                    <div className="flex items-center justify-between font-bold text-slate-800">
                      <span>Incision: <strong className="text-[#0e3293]">{item.incisionTime || "—"}</strong> · Surgery End: <strong className="text-[#0e3293]">{item.surgeryEndTime || "—"}</strong> · Anaesthesia End: <strong className="text-[#0e3293]">{item.anaesthesiaEndTime || "—"}</strong></span>
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[9px] font-bold text-blue-800 uppercase">
                        Recorded
                      </span>
                    </div>
                    <div className="mt-1 text-[10px] text-slate-400">
                      Saved by <strong>{item.savedBy || "Surgeon"}</strong> · {item.savedAt ? new Date(item.savedAt).toLocaleString() : "Just now"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "signin" && (
        <WhoChecklistForm caseId={caseId} type="SignIn" title="WHO Sign In (Before Anaesthesia)" />
      )}

      {activeTab === "timeout" && (
        <WhoChecklistForm caseId={caseId} type="TimeOut" title="WHO Time Out (Before Incision)" />
      )}

      {activeTab === "signout" && (
        <WhoChecklistForm caseId={caseId} type="SignOut" title="WHO Sign Out (Before OT Exit)" />
      )}

      {activeTab === "events" && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-bold">Intra-op Event Charting</h2>
            {!canEdit && (
              <div className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                <Lock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                <span>Read-Only Mode (Editable by <strong>{ownerRole}</strong>)</span>
              </div>
            )}
          </div>
          <p className="mb-3 text-sm text-[var(--rcv-text-muted)]">{c?.surgeryName} · Lifecycle: {c?.lifecycleState ?? "—"}</p>
          {canEdit && (
            <div className="mb-4 flex flex-wrap gap-2">
              <select className={oc.input} value={eventType} onChange={(e) => setEventType(e.target.value as typeof eventType)}>
                <option value="incision">Incision</option>
                <option value="closure">Closure</option>
                <option value="critical_event">Critical Event</option>
                <option value="antibiotic">Antibiotic Given</option>
                <option value="tourniquet">Tourniquet</option>
              </select>
              <input className={oc.input} placeholder="Description…" value={desc} onChange={(e) => setDesc(e.target.value)} />
              <button type="button" onClick={log} className={oc.btnPrimary}>Log Event</button>
            </div>
          )}
          <div className="space-y-2">
            {events.map((e) => (
              <div key={e.eventId} className={`${oc.panel} text-sm`}>
                <span className="font-semibold uppercase text-xs text-[var(--rcv-text-muted)]">{e.eventType}</span>
                <p>{e.description}</p>
                <p className="text-xs text-[var(--rcv-text-muted)]">{new Date(e.recordedAt).toLocaleString()} — {e.recordedBy}</p>
              </div>
            ))}
            {events.length === 0 && <p className="text-sm text-[var(--rcv-text-muted)]">No events logged yet</p>}
          </div>
        </div>
      )}
    </div>
  );
}
