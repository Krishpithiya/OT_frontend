"use client";

import { useState, useEffect, useCallback } from "react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { getCaseById } from "@/lib/ot/mockStore";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { CasePickerLanding } from "../shared/CasePickerLanding";
import { useCaseFromParams } from "../shared/useCaseFromParams";
import { OtSectionLayout } from "../shared/OtSectionLayout";
import { oc } from "../otStyles";
import { Loader2 } from "lucide-react";

export function NursingNotesView({ caseId: propCaseId }: { caseId?: string }) {
  const { caseId: paramCaseId, caseData } = useCaseFromParams();
  const caseId = propCaseId || paramCaseId;
  const showToast = useOtStore((s) => s.showToast);
  const { afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const canEdit = canEditSection("nursing-notes");
  const ownerRole = getOwnerRoleName("nursing-notes");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    patientPosition: "Supine",
    cauteryPadSite: "Right Thigh",
    skinPrepSolution: "Betadine + Alcohol",
    tourniquetUsed: false,
    tourniquetPressure: 250,
    tourniquetInflatableTime: "09:30 AM",
    tourniquetDeflatableTime: "10:45 AM",
    notesText: "Patient positioned comfortably, pressure points padded, skin prep applied.",
    nurseName: "OT Nurse Priya",
  });

  const fetchNotes = useCallback(async () => {
    if (!caseId) return;
    try {
      setLoading(true);
      const data = await otSchedulingService.getNursingNotes(caseId);
      if (data) {
        setForm({
          patientPosition: data.patientPosition || "Supine",
          cauteryPadSite: data.cauteryPadSite || "Right Thigh",
          skinPrepSolution: data.skinPrepSolution || "Betadine + Alcohol",
          tourniquetUsed: Boolean(data.tourniquetUsed),
          tourniquetPressure: data.tourniquetPressure || 0,
          tourniquetInflatableTime: data.tourniquetInflatableTime || "",
          tourniquetDeflatableTime: data.tourniquetDeflatableTime || "",
          notesText: data.notesText || "",
          nurseName: data.nurseName || "OT Nurse",
        });

        if (caseData) {
          caseData.progress = { ...(caseData.progress || {}), nursingNotesDone: true };
        }
        const storeCase = getCaseById(caseId);
        if (storeCase) {
          storeCase.progress = { ...(storeCase.progress || {}), nursingNotesDone: true };
        }
      }
    } catch (err) {
      console.error("Failed to load nursing notes:", err);
    } finally {
      setLoading(false);
    }
  }, [caseId, caseData]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  if (!caseId) return <CasePickerLanding title="Intraop Nursing Notes" basePath="/ot/nursing-notes" />;
  if (loading) return <div className="flex items-center justify-center py-12"><Loader2 className="h-5 w-5 animate-spin text-slate-400" /><span className="ml-2 text-sm text-slate-500">Loading nursing notes...</span></div>;

  const save = async () => {
    if (!canEdit) return;
    try {
      setSaving(true);
      await otSchedulingService.saveNursingNotes({
        caseId,
        ...form,
      });

      if (caseData) {
        caseData.progress = { ...(caseData.progress || {}), nursingNotesDone: true };
      }
      const storeCase = getCaseById(caseId);
      if (storeCase) {
        storeCase.progress = { ...(storeCase.progress || {}), nursingNotesDone: true };
      }

      showToast("Nursing notes saved to MongoDB");
      afterSectionSave();
    } catch (err) {
      console.error(err);
      showToast("Failed to save nursing notes", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <OtSectionLayout title="Intraop Nursing Notes" caseData={caseData} isReadOnly={!canEdit} ownerRole={ownerRole}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-xs font-medium text-[var(--rcv-text-muted)]">Patient Position</label>
          <select
            className={oc.input}
            value={form.patientPosition}
            onChange={(e) => setForm({ ...form, patientPosition: e.target.value })}
            disabled={!canEdit || saving}
          >
            <option value="Supine">Supine</option>
            <option value="Prone">Prone</option>
            <option value="Lithotomy">Lithotomy</option>
            <option value="Lateral Right">Lateral Right</option>
            <option value="Lateral Left">Lateral Left</option>
            <option value="Fowler">Fowler / Semi-Fowler</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-medium text-[var(--rcv-text-muted)]">Electrosurgical Cautery Pad Site</label>
          <select
            className={oc.input}
            value={form.cauteryPadSite}
            onChange={(e) => setForm({ ...form, cauteryPadSite: e.target.value })}
            disabled={!canEdit || saving}
          >
            <option value="Right Thigh">Right Thigh</option>
            <option value="Left Thigh">Left Thigh</option>
            <option value="Right Calf">Right Calf</option>
            <option value="Left Calf">Left Calf</option>
            <option value="Right Buttock">Right Buttock</option>
            <option value="Left Buttock">Left Buttock</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs font-medium text-[var(--rcv-text-muted)]">Skin Prep Solution</label>
          <input
            className={oc.input}
            value={form.skinPrepSolution}
            onChange={(e) => setForm({ ...form, skinPrepSolution: e.target.value })}
            disabled={!canEdit || saving}
          />
        </div>

        <div className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="tourniquetUsed"
              checked={form.tourniquetUsed}
              onChange={(e) => setForm({ ...form, tourniquetUsed: e.target.checked })}
              disabled={!canEdit || saving}
              className="h-4 w-4 rounded border-slate-300 text-[#0e3293]"
            />
            <label htmlFor="tourniquetUsed" className="text-xs font-bold text-slate-800">
              Tourniquet Applied
            </label>
          </div>

          {form.tourniquetUsed && (
            <div className="mt-3 grid gap-2 grid-cols-1 sm:grid-cols-3">
              <div>
                <label className="text-[11px] font-medium text-slate-600">Pressure (mmHg)</label>
                <input
                  type="number"
                  className={oc.input}
                  value={form.tourniquetPressure}
                  onChange={(e) => setForm({ ...form, tourniquetPressure: Number(e.target.value) })}
                  disabled={!canEdit || saving}
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-slate-600">Inflation Time</label>
                <input
                  className={oc.input}
                  placeholder="09:30 AM"
                  value={form.tourniquetInflatableTime}
                  onChange={(e) => setForm({ ...form, tourniquetInflatableTime: e.target.value })}
                  disabled={!canEdit || saving}
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-slate-600">Deflation Time</label>
                <input
                  className={oc.input}
                  placeholder="10:45 AM"
                  value={form.tourniquetDeflatableTime}
                  onChange={(e) => setForm({ ...form, tourniquetDeflatableTime: e.target.value })}
                  disabled={!canEdit || saving}
                />
              </div>
            </div>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs font-medium text-[var(--rcv-text-muted)]">Nursing Notes & Clinical Observations</label>
          <textarea
            className={oc.input}
            rows={3}
            value={form.notesText}
            onChange={(e) => setForm({ ...form, notesText: e.target.value })}
            disabled={!canEdit || saving}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs font-medium text-[var(--rcv-text-muted)]">Documented By (Nurse Name)</label>
          <input
            className={oc.input}
            value={form.nurseName}
            onChange={(e) => setForm({ ...form, nurseName: e.target.value })}
            disabled={!canEdit || saving}
          />
        </div>
      </div>

      {canEdit && (
        <button type="button" onClick={save} disabled={saving} className={`${oc.btnPrimary} mt-4`}>
          {saving ? "Saving..." : "Save Nursing Notes"}
        </button>
      )}
    </OtSectionLayout>
  );
}
