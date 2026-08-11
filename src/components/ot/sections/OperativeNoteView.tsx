"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { Lock, Printer, FileText, ChevronDown, Loader2 } from "lucide-react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { buildDetailedOpNoteDocument } from "@/lib/ot/otNoteDocumentPreview";
import { getCaseById } from "@/lib/ot/mockStore";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { OtNotePdfPreviewModal } from "./OtNotePdfPreviewModal";
import { oc } from "../otStyles";
import type { OtNoteSections } from "@/types/ot";

type FieldDef = {
  key: keyof OtNoteSections;
  label: string;
  isArray?: boolean;
  multiline?: boolean;
  span?: "full";
  rows?: number;
};

const MANUAL_GROUPS: { id: string; title: string; defaultOpen?: boolean; fields: FieldDef[] }[] = [
  {
    id: "dx",
    title: "Diagnosis & procedure",
    defaultOpen: true,
    fields: [
      { key: "preOperativeDiagnosis", label: "Pre-op diagnosis", isArray: true, rows: 2 },
      { key: "postOperativeDiagnosis", label: "Post-op diagnosis", isArray: true, rows: 2 },
      { key: "procedurePerformed", label: "Procedure(s)", isArray: true, rows: 2, span: "full" },
      { key: "indication", label: "Indication", span: "full" },
    ],
  },
  {
    id: "intra",
    title: "Intraoperative",
    defaultOpen: true,
    fields: [
      { key: "findings", label: "Findings", multiline: true, rows: 2, span: "full" },
      { key: "techniqueNarrative", label: "Technique", multiline: true, rows: 3, span: "full" },
      { key: "anesthesiaType", label: "Anaesthesia" },
      { key: "estimatedBloodLoss", label: "EBL" },
    ],
  },
  {
    id: "spec",
    title: "Specimens & implants",
    fields: [
      { key: "specimens", label: "Specimens", isArray: true, rows: 2 },
      { key: "implants", label: "Implants", isArray: true, rows: 2 },
      { key: "drains", label: "Drains", span: "full" },
      { key: "complications", label: "Complications", span: "full" },
    ],
  },
  {
    id: "plan",
    title: "Closure & plan",
    fields: [
      { key: "closure", label: "Closure", span: "full" },
      { key: "postOperativePlan", label: "Post-op plan", multiline: true, rows: 2, span: "full" },
      { key: "disposition", label: "Disposition" },
    ],
  },
];

const INITIAL_SECTIONS: OtNoteSections = {
  preOperativeDiagnosis: [],
  postOperativeDiagnosis: [],
  procedurePerformed: [],
  procedureCodeSuggestions: [],
  indication: "",
  findings: "",
  techniqueNarrative: "",
  anesthesiaType: "",
  estimatedBloodLoss: "",
  specimens: [],
  implants: [],
  complications: "None",
  drains: "None",
  closure: "",
  postOperativePlan: "",
  disposition: "",
};

function fieldValue(sections: OtNoteSections, key: keyof OtNoteSections, isArray?: boolean): string {
  const v = sections[key];
  if (isArray) return (v as string[] || []).join("\n");
  return (v as string) || "";
}

function ManualCompactForm({ sections, isFinalized, onUpdate }: { sections: OtNoteSections; isFinalized: boolean; onUpdate: (key: keyof OtNoteSections, value: string | string[]) => void }) {
  return (
    <div className="ot-op-note-compact-groups">
      {MANUAL_GROUPS.map((group) => (
        <details key={group.id} className="ot-op-note-compact-group" open={group.defaultOpen}>
          <summary>
            {group.title}
            <ChevronDown className="h-3.5 w-3.5 opacity-50" />
          </summary>
          <div className="ot-op-note-compact-group-body">
            <div className="ot-op-note-compact-grid">
              {group.fields.map((field) => (
                <div key={field.key} className={`ot-op-note-compact-field ${field.span === "full" ? "ot-op-note-compact-grid-span-full" : ""}`}>
                  <label htmlFor={`op-${field.key}`}>{field.label}</label>
                  {field.multiline || field.isArray || (field.rows ?? 0) > 1 ? (
                    <textarea
                      id={`op-${field.key}`}
                      className={field.key === "techniqueNarrative" ? "technique" : undefined}
                      rows={field.rows ?? 2}
                      value={fieldValue(sections, field.key, field.isArray)}
                      onChange={(e) => onUpdate(field.key, field.isArray ? e.target.value.split("\n") : e.target.value)}
                      disabled={isFinalized}
                    />
                  ) : (
                    <input
                      id={`op-${field.key}`}
                      type="text"
                      value={fieldValue(sections, field.key, field.isArray)}
                      onChange={(e) => onUpdate(field.key, field.isArray ? e.target.value.split("\n") : e.target.value)}
                      disabled={isFinalized}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}

export function OperativeNoteView({ caseId }: { caseId: string }) {
  const showToast = useOtStore((s) => s.showToast);
  const { afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const canEdit = canEditSection("operative-notes");
  const ownerRole = getOwnerRoleName("operative-notes");

  const userName = "Attending Surgeon";

  const [c, setCase] = useState<any>(null);
  const [note, setNote] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [sections, setSections] = useState<OtNoteSections | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const isFinalized = note?.status === "finalized" || !canEdit;

  const fetchNoteData = useCallback(async () => {
    try {
      setLoading(true);
      const [caseData, noteData] = await Promise.all([
        otSchedulingService.getCaseById(caseId),
        otSchedulingService.getOperativeNote(caseId),
      ]);
      setCase(caseData);
      setNote(noteData);

      if (noteData) {
        if (noteData.status === "finalized") {
          if (caseData) caseData.progress = { ...(caseData.progress || {}), operativeNotesDone: true };
          const storeCase = getCaseById(caseId);
          if (storeCase) storeCase.progress = { ...(storeCase.progress || {}), operativeNotesDone: true };
        }
        const current = noteData.versions.find((v: any) => v.version === noteData.currentVersion);
        if (current) {
          setSections(current.sections || INITIAL_SECTIONS);
        }
      } else {
        setSections(INITIAL_SECTIONS);
      }
    } catch (error) {
      console.error("Failed to load operative note details:", error);
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    fetchNoteData();
  }, [fetchNoteData]);

  const docMeta = {
    patientName: c?.patientName,
    uhid: c?.uhid,
    date: c?.surgeryDate,
    surgeon: c?.primarySurgeonName,
    originalDictation: "",
    includeOriginalDictation: false,
    inputMode: "text" as const,
    aiGenerated: false,
  };

  const detailedPreviewDoc = useMemo(() => {
    if (!c || !sections) return null;
    return buildDetailedOpNoteDocument({
      case: c,
      sections,
      note,
      docMeta,
      whoSummary: { signIn: "Completed", timeOut: "Completed", signOut: "Completed" },
      bloodLossRecorded: 200,
    });
  }, [c, sections, note, docMeta]);

  const updateSection = async (key: keyof OtNoteSections, value: string | string[]) => {
    if (!canEdit || !sections) return;
    const next = { ...sections, [key]: value };
    setSections(next);
    try {
      setSaving(true);
      const updated = await otSchedulingService.saveOperativeNote(caseId, {
        sections: next,
        dictatedText: "",
        inputMode: "text",
        createdBy: userName,
        aiGenerated: false,
      });
      setNote(updated);
    } catch (error) {
      console.error("Failed to save draft:", error);
    } finally {
      setSaving(false);
    }
  };

  const finalize = async () => {
    if (!canEdit) return;
    try {
      setSaving(true);
      const res = await otSchedulingService.finalizeOperativeNote(caseId, userName);
      setNote(res);

      if (c) {
        c.progress = { ...(c.progress || {}), operativeNotesDone: true };
      }

      const storeCase = getCaseById(caseId);
      if (storeCase) {
        storeCase.progress = { ...(storeCase.progress || {}), operativeNotesDone: true };
      }

      showToast("Operative note finalized and archived to MRD");
      afterSectionSave();
    } catch (error) {
      console.error(error);
      showToast("Failed to finalize", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--rcv-text-muted)]" />
        <span className="ml-2 text-sm text-[var(--rcv-text-muted)]">Loading operative report...</span>
      </div>
    );
  }

  return (
    <div className="ot-op-note">
      <div className="ot-op-note-toolbar mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="ot-inline-module-title !mb-0">Operative Note</h2>
          <p className="text-[11px] text-[var(--rcv-text-muted)]">
            {c?.patientName} · {c?.surgeryName} {saving ? "· Saving draft..." : ""}
          </p>
        </div>
        {!canEdit && (
          <div className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
            <Lock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
            <span>Read-Only Mode (Editable by <strong>{ownerRole}</strong>)</span>
          </div>
        )}
      </div>

      {isFinalized && (
        <div className={`${oc.panel} mb-3 flex items-center gap-2 border-emerald-500/30 py-2 text-xs text-emerald-700`}>
          <Lock className="h-3.5 w-3.5 shrink-0" />
          Finalized · {note?.finalizedBy || "Surgeon"} · {note?.finalizedAt ? new Date(note.finalizedAt).toLocaleString("en-IN") : "—"}
        </div>
      )}

      {sections && (
        <ManualCompactForm sections={sections} isFinalized={isFinalized} onUpdate={updateSection} />
      )}

      {sections && (
        <>
          <button type="button" onClick={() => setPreviewOpen(true)} className="ot-op-note-pdf-open-btn mt-3">
            <span className="ot-op-note-pdf-open-icon"><FileText className="h-5 w-5" /></span>
            <span className="ot-op-note-pdf-open-text">
              <span className="ot-op-note-pdf-open-title">Preview Operative Report</span>
              <span className="ot-op-note-pdf-open-sub">ACS / WHO / JCI standard format · print-ready hospital operative record</span>
            </span>
            <Printer className="ot-op-note-pdf-open-arrow h-4 w-4 shrink-0 opacity-60" />
          </button>

          {!isFinalized && canEdit && (
            <div className="ot-op-note-compact-actions mt-3">
              <button type="button" onClick={finalize} disabled={saving} className={`${oc.btnPrimary} !py-1.5 !text-xs`}>
                <Lock className="mr-1 inline h-3.5 w-3.5" /> Finalize &amp; sign
              </button>
            </div>
          )}
        </>
      )}

      {detailedPreviewDoc && (
        <OtNotePdfPreviewModal
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
          previewDoc={detailedPreviewDoc}
          originalDictation=""
          readOnly={isFinalized}
        />
      )}
    </div>
  );
}