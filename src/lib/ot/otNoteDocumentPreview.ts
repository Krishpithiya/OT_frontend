import type { OtCase, OtNoteSections, OtOperativeNote } from "@/types/ot";
import { noteToPlainText, type OtNoteDocumentMeta } from "./mockOtNoteAi";

/** ACS / WHO / JCI aligned operative report section labels */
export const OPERATIVE_REPORT_STANDARD = {
  framework: "ACS Operative Report · WHO Surgical Safety Checklist · JCI MM.03.01.01",
  requiredElements: [
    "Pre-operative and post-operative diagnosis",
    "Procedure performed with operative codes",
    "Indication and intraoperative findings",
    "Description of procedure (operative technique)",
    "Anaesthesia type and anaesthetist",
    "Estimated blood loss, specimens, implants, drains",
    "Complications (or explicit none)",
    "Condition at end of procedure and disposition",
    "Post-operative plan and surgeon attestation",
  ],
};

export interface OpNoteFieldRow {
  label: string;
  value: string;
  mono?: boolean;
}

export interface OpNoteClinicalSection {
  id: string;
  title: string;
  /** Standard label used in hospital EMR exports */
  standardRef: string;
  narrative?: string;
  items?: string[];
}

export interface DetailedOpNoteDocument {
  meta: {
    hospital: string;
    department: string;
    documentTitle: string;
    documentSubtitle: string;
    standardsRef: string;
    documentNo: string;
    caseId: string;
    noteId: string;
    version: number;
    status: string;
    generatedAt: string;
    entryMode: "Manual" | "AI-assisted";
    inputMode?: "Voice dictation" | "Typed text";
    aiModel?: string;
  };
  patientStrip: OpNoteFieldRow[];
  operativeSession: OpNoteFieldRow[];
  clinicalSections: OpNoteClinicalSection[];
  verbatimAppendix?: {
    title: string;
    text: string;
    captureMethod: string;
  };
  supplementary: OpNoteFieldRow[];
  signature: OpNoteFieldRow[];
  plainText: string;
}

function row(label: string, value: string | null | undefined, mono?: boolean): OpNoteFieldRow {
  return { label, value: value?.trim() ? value : "—", mono };
}

function listItems(items: string[]): string[] {
  const cleaned = items.filter((s) => s.trim() && s.trim().toLowerCase() !== "none");
  return cleaned.length ? cleaned : ["None"];
}

function clinical(
  id: string,
  title: string,
  standardRef: string,
  content: { narrative?: string; items?: string[] },
): OpNoteClinicalSection {
  return { id, title, standardRef, ...content };
}

export function buildDetailedOpNoteDocument(opts: {
  case: OtCase;
  sections: OtNoteSections;
  note?: OtOperativeNote;
  docMeta: OtNoteDocumentMeta;
  whoSummary?: { signIn: string; timeOut: string; signOut: string };
  bloodLossRecorded?: number | null;
}): DetailedOpNoteDocument {
  const { case: c, sections, note, docMeta, whoSummary, bloodLossRecorded } = opts;
  const current = note?.versions.find((v) => v.version === note.currentVersion);
  const now = new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  const originalText = docMeta.originalDictation?.trim() ?? "";
  const showOriginal = docMeta.includeOriginalDictation && Boolean(originalText);

  const patientStrip: OpNoteFieldRow[] = [
    row("Patient", c.patientName),
    row("UHID / MRN", c.uhid),
    row("IPD No.", c.ipdNo),
    row("Age / Sex", `${c.age} yr · ${c.gender}`),
    row("Blood group", c.bloodGroup),
    row("Ward / Bed", c.wardBed),
  ];

  const operativeSession: OpNoteFieldRow[] = [
    row("Date of operation", c.surgeryDate),
    row("Operating theatre", c.roomName),
    row("Procedure (scheduled)", c.surgeryName),
    row("Specialty", c.specialty),
    row("Start / End (planned)", `${c.startTime} – ${c.endTime}`),
    row("Start / End (actual)", `${c.actualStartTime ?? "—"} – ${c.actualEndTime ?? "—"}`),
    row("Primary surgeon", c.primarySurgeonName),
    row("Assistant surgeon", c.assistantSurgeonName),
    row("Anaesthetist", c.anaesthetistName),
    row("Scrub nurse", c.scrubNurseName),
    row("Circulating nurse", c.circulatingNurseName),
  ];

  const clinicalSections: OpNoteClinicalSection[] = [
    clinical("pre-dx", "Pre-operative Diagnosis", "ACS required element", {
      items: sections.preOperativeDiagnosis.length ? sections.preOperativeDiagnosis : ["Not documented"],
    }),
    clinical("post-dx", "Post-operative Diagnosis", "ACS required element", {
      items: sections.postOperativeDiagnosis.length ? sections.postOperativeDiagnosis : ["Not documented"],
    }),
    clinical("procedures", "Operation(s) Performed", "ACS · CPT/ICD coded", {
      items: sections.procedurePerformed,
      narrative: sections.procedureCodeSuggestions.length
        ? `Procedure code(s): ${sections.procedureCodeSuggestions.join(", ")}`
        : undefined,
    }),
    clinical("indication", "Indication", "Clinical justification for surgery", {
      narrative: sections.indication || "—",
    }),
    clinical("findings", "Operative Findings", "Intraoperative observations", {
      narrative: sections.findings || "—",
    }),
    clinical("procedure-desc", "Description of Procedure", "ACS operative narrative · primary record", {
      narrative: sections.techniqueNarrative || "Not documented.",
    }),
    clinical("anaesthesia", "Anaesthesia", "Type and provider", {
      narrative: `${sections.anesthesiaType}. Anaesthetist: ${c.anaesthetistName}.${
        bloodLossRecorded != null ? ` Anaesthesia chart EBL: ${bloodLossRecorded} ml.` : ""
      }`,
    }),
    clinical("ebl", "Estimated Blood Loss", "Documented EBL", {
      narrative: sections.estimatedBloodLoss || "—",
    }),
    clinical("specimens", "Specimens", "Pathology / histology", {
      items: listItems(sections.specimens),
    }),
    clinical("implants", "Implants & Prosthesis", "UDI / device registry", {
      items: listItems(sections.implants),
    }),
    clinical("drains", "Drains & Catheters", "Post-operative drainage", {
      narrative: sections.drains || "None",
    }),
    clinical("complications", "Complications", "Explicit documentation required", {
      narrative: sections.complications?.trim() ? sections.complications : "None.",
    }),
    clinical("closure", "Closure & Haemostasis", "Wound management", {
      narrative: sections.closure || "—",
    }),
    clinical("condition", "Condition at End of Procedure", "Patient status on leaving OR", {
      narrative: sections.complications?.toLowerCase().includes("none") || sections.complications === "None"
        ? "Haemodynamically stable. Haemostasis achieved. Counts correct."
        : "See complications above. Patient transferred under appropriate monitoring.",
    }),
    clinical("disposition", "Disposition", "Immediate post-operative destination", {
      narrative: sections.disposition || "—",
    }),
    clinical("plan", "Post-operative Plan", "Orders and monitoring", {
      narrative: sections.postOperativePlan || "—",
    }),
  ];

  const supplementary: OpNoteFieldRow[] = [];
  if (whoSummary) {
    supplementary.push(
      row("WHO Sign In", whoSummary.signIn),
      row("WHO Time Out", whoSummary.timeOut),
      row("WHO Sign Out", whoSummary.signOut),
    );
  }
  supplementary.push(
    row("Document version", note ? `v${note.currentVersion}` : "Draft"),
    row("Record status", note?.status ?? "draft"),
    row("Authorship", docMeta.aiGenerated ? "AI-assisted · surgeon attested" : "Manual entry"),
    row("Created", current?.createdAt ? new Date(current.createdAt).toLocaleString("en-IN") : "—"),
    row("Preview generated", now),
  );
  if (current?.aiModel) supplementary.push(row("AI structuring engine", current.aiModel));

  const signature: OpNoteFieldRow[] = [
    row("Surgeon of record", c.primarySurgeonName),
    row(
      "Electronic signature",
      note?.status === "finalized"
        ? `Signed — ${note.finalizedBy} · ${note.finalizedAt ? new Date(note.finalizedAt).toLocaleString("en-IN") : ""}`
        : "Pending attestation",
    ),
    row("Medical records", note?.status === "finalized" ? "Submitted to MRD archive" : "Draft — not filed"),
  ];

  return {
    meta: {
      hospital: "Medicore Multispeciality Hospital",
      department: "Department of Surgery · Perioperative Services",
      documentTitle: "Operative Report",
      documentSubtitle: "Official hospital operative record",
      standardsRef: OPERATIVE_REPORT_STANDARD.framework,
      documentNo: note?.noteId ?? `DRAFT-${c.caseId}`,
      caseId: c.caseId,
      noteId: note?.noteId ?? "—",
      version: note?.currentVersion ?? 1,
      status: note?.status ?? "draft",
      generatedAt: now,
      entryMode: docMeta.aiGenerated ? "AI-assisted" : "Manual",
      inputMode:
        docMeta.inputMode === "voice" ? "Voice dictation" : docMeta.aiGenerated ? "Typed text" : undefined,
      aiModel: current?.aiModel,
    },
    patientStrip,
    operativeSession,
    clinicalSections,
    verbatimAppendix: showOriginal
      ? {
          title: "Appendix — Surgeon Dictation (Verbatim Transcript)",
          text: originalText,
          captureMethod: docMeta.inputMode === "voice" ? "Voice dictation" : "Typed narrative",
        }
      : undefined,
    supplementary,
    signature,
    plainText: noteToPlainText(sections, docMeta),
  };
}
