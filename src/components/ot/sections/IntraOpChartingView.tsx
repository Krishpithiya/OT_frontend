"use client";

import { useState, useEffect, useCallback } from "react";
import { getIntraOpEvents, logIntraOpEvent, getCaseById } from "@/lib/ot/mockStore";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtRefresh } from "@/lib/ot/useOtData";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { oc } from "../otStyles";
import { Clock, Lock, ListOrdered, Camera, UploadCloud, Trash2, Play, Eye, X, Loader2 } from "lucide-react";

export function IntraOpChartingView({ caseId }: { caseId: string }) {
  useOtRefresh();
  const showToast = useOtStore((s) => s.showToast);
  const activeRole = useOtStore((s) => s.role);
  const { afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const canEdit = canEditSection("intra-op");
  const ownerRole = getOwnerRoleName("intra-op");

  const [activeTab, setActiveTab] = useState<"timings" | "events" | "media">("timings");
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

  // Media Tab State
  const [mediaList, setMediaList] = useState<any[]>([]);
  const [loadingMedia, setLoadingMedia] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState("Intra-op View");
  const [previewMedia, setPreviewMedia] = useState<any | null>(null);

  const fetchCaseMedia = useCallback(async () => {
    if (!caseId) return;
    try {
      setLoadingMedia(true);
      const data = await otSchedulingService.getIntraOpMedia(caseId);
      setMediaList(data || []);
    } catch (err) {
      console.warn("Failed to load case media:", err);
    } finally {
      setLoadingMedia(false);
    }
  }, [caseId]);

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
    fetchCaseMedia();
  }, [caseId, fetchCaseMedia]);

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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !caseId) return;

    try {
      setUploading(true);
      const isVideo = file.type.startsWith("video/");
      const mediaType = isVideo ? "video" : "image";

      // 1. Request Cloudinary Signature from Backend
      const sigData = await otSchedulingService.getCloudinarySignature();

      if (sigData && sigData.signature) {
        // 2. Direct Signed Upload to Cloudinary CDN
        const formData = new FormData();
        formData.append("file", file);
        formData.append("api_key", sigData.apiKey);
        formData.append("timestamp", sigData.timestamp.toString());
        formData.append("signature", sigData.signature);
        formData.append("folder", sigData.folder);

        const uploadUrl = `https://api.cloudinary.com/v1_1/${sigData.cloudName}/${mediaType}/upload`;
        const cloudRes = await fetch(uploadUrl, { method: "POST", body: formData });
        const cloudJson = await cloudRes.json();

        if (cloudJson.secure_url) {
          // 3. Save Metadata to OT_backend MongoDB
          const updated = await otSchedulingService.addIntraOpMedia(caseId, {
            publicId: cloudJson.public_id,
            url: cloudJson.secure_url,
            thumbnailUrl: cloudJson.thumbnail_url || cloudJson.secure_url,
            mediaType,
            caption: caption || file.name,
            category,
            uploadedBy: activeRole || "Surgeon",
          });
          setMediaList(updated || []);
          showToast(`${mediaType === "video" ? "Surgical Video" : "Surgical Photo"} uploaded to Cloudinary & saved to MongoDB!`);
        } else {
          throw new Error(cloudJson.error?.message || "Cloudinary upload failed");
        }
      } else {
        // Local Fallback Preview if Cloudinary keys not set up in backend .env yet
        const fakeUrl = URL.createObjectURL(file);
        const updated = await otSchedulingService.addIntraOpMedia(caseId, {
          publicId: `local_${Date.now()}`,
          url: fakeUrl,
          thumbnailUrl: fakeUrl,
          mediaType,
          caption: caption || file.name,
          category,
          uploadedBy: activeRole || "Surgeon",
        });
        setMediaList(updated || []);
        showToast("Uploaded photo preview saved locally");
      }

      setCaption("");
    } catch (err: any) {
      console.error("Upload error:", err);
      showToast(err.message || "Failed to upload file to Cloudinary", "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDeleteMedia = async (mediaId: string) => {
    if (!caseId || !canEdit) return;
    try {
      const updated = await otSchedulingService.deleteIntraOpMedia(caseId, mediaId);
      setMediaList(updated || []);
      showToast("Media removed successfully");
    } catch (err) {
      console.error("Delete media error:", err);
      showToast("Failed to delete media", "error");
    }
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab("timings")}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${activeTab === "timings" ? "bg-[#0e3293] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
        >
          <Clock className="h-3.5 w-3.5" /> 1. Intra-op Timings
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("events")}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${activeTab === "events" ? "bg-[#0e3293] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
        >
          <ListOrdered className="h-3.5 w-3.5" /> 2. Event Log
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("media")}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${activeTab === "media" ? "bg-[#0e3293] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
        >
          <Camera className="h-3.5 w-3.5" /> 3. Media & Snapshots ({mediaList.length})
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

      {/* Media & Snapshots Tab */}
      {activeTab === "media" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#0e3293] flex items-center gap-2">
                <Camera className="h-5 w-5" /> Intraoperative Photos &amp; Video Clips
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">High-resolution surgical photo documentation &amp; laparoscopic videos</p>
            </div>
            {!canEdit && (
              <div className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                <Lock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                <span>Read-Only Mode (Editable by <strong>{ownerRole}</strong>)</span>
              </div>
            )}
          </div>

          {/* Upload Form Box */}
          {canEdit && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-4">
              <div className="grid gap-3 sm:grid-cols-3 mb-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Caption / Description</label>
                  <input
                    className={oc.input}
                    placeholder="e.g. Gallbladder bed dissection / Pre-excision site"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    disabled={uploading}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Category</label>
                  <select
                    className={oc.input}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    disabled={uploading}
                  >
                    <option value="Site Prep">Site Prep</option>
                    <option value="Intra-op View">Intra-op View</option>
                    <option value="Specimen">Specimen Excision</option>
                    <option value="Closure">Wound Closure</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
                <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg bg-[#0e3293] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0a2570]">
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
                  <span>{uploading ? "Uploading to Cloudinary..." : "Upload Photo or Video Clip"}</span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={handleFileUpload}
                    disabled={uploading}
                  />
                </label>
                <span className="text-[11px] text-slate-400">Supported: .JPG, .PNG, .WEBP, .MP4, .MOV (Auto-optimized via Cloudinary CDN)</span>
              </div>
            </div>
          )}

          {/* Media Gallery Grid */}
          {loadingMedia ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
              <span className="ml-2 text-sm text-slate-500">Loading surgical media...</span>
            </div>
          ) : mediaList.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-slate-200 py-10 text-center">
              <Camera className="mx-auto h-8 w-8 text-slate-300 mb-2" />
              <p className="text-sm font-bold text-slate-600">No intra-operative media uploaded yet</p>
              <p className="text-xs text-slate-400 mt-1">Upload surgical snapshots or video clips to archive in patient chart</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {mediaList.map((item) => (
                <div key={item._id || item.publicId} className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition hover:shadow-md">
                  <div className="relative aspect-video bg-slate-900 overflow-hidden flex items-center justify-center">
                    {item.mediaType === "video" ? (
                      <div className="relative w-full h-full flex items-center justify-center bg-black">
                        <video src={item.url} className="w-full h-full object-cover opacity-80" />
                        <button
                          type="button"
                          onClick={() => setPreviewMedia(item)}
                          className="absolute rounded-full bg-white/30 p-3 text-white backdrop-blur-xs transition group-hover:scale-110 hover:bg-white/50"
                        >
                          <Play className="h-6 w-6 fill-white" />
                        </button>
                      </div>
                    ) : (
                      <img
                        src={item.url}
                        alt={item.caption || "Intra-op photo"}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    )}
                    <span className="absolute top-2 left-2 rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                      {item.category || "Intra-op"}
                    </span>
                  </div>

                  <div className="p-3">
                    <p className="text-xs font-bold text-slate-800 truncate">{item.caption || "Intra-operative Snapshot"}</p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Uploaded by <strong>{item.uploadedBy || "Surgeon"}</strong> · {new Date(item.uploadedAt || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2">
                      <button
                        type="button"
                        onClick={() => setPreviewMedia(item)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#0e3293] hover:underline"
                      >
                        <Eye className="h-3.5 w-3.5" /> View {item.mediaType === "video" ? "Video" : "Photo"}
                      </button>

                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => handleDeleteMedia(item._id || item.publicId)}
                          className="text-slate-400 hover:text-red-600 transition"
                          title="Delete media"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Lightbox / Video Preview Modal */}
          {previewMedia && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
              <div className="relative max-w-4xl w-full rounded-2xl bg-slate-900 p-4 text-white overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                  <div>
                    <h3 className="text-sm font-bold">{previewMedia.caption || "Intra-op Media Preview"}</h3>
                    <p className="text-xs text-slate-400">{previewMedia.category} · Uploaded by {previewMedia.uploadedBy}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewMedia(null)}
                    className="rounded-full bg-slate-800 p-1.5 text-slate-400 hover:bg-slate-700 hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="flex items-center justify-center max-h-[70vh] overflow-hidden rounded-lg bg-black">
                  {previewMedia.mediaType === "video" ? (
                    <video src={previewMedia.url} controls autoPlay className="max-h-[70vh] w-full rounded-lg" />
                  ) : (
                    <img src={previewMedia.url} alt="Surgical Media" className="max-h-[70vh] object-contain rounded-lg" />
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
