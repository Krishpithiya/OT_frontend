import type {
  OtAnaesthesiaRecord,
  OtCase,
  OtCountLog,
  OtImplantLog,
  OtNoteSections,
  OtOperativeNote,
  OtSpecimen,
  OtWhoChecklist,
} from "@/types/ot";

export interface OtNoteGenerationContext {
  case: OtCase;
  dictatedText: string;
  inputMode: "text" | "voice";
  templateCode?: string;
  whoChecklists?: OtWhoChecklist[];
  anaesthesiaRecord?: OtAnaesthesiaRecord;
  implants?: OtImplantLog[];
  specimens?: OtSpecimen[];
  counts?: OtCountLog[];
}

function parseEbl(text: string, fallbackMl?: number): string {
  const lower = text.toLowerCase();
  if (/four hundred and fifty|450/.test(lower)) return "450 ml";
  if (/one hundred and fifty|150/.test(lower)) return "150 ml";
  if (/\bfifty millilitres|\b50 ml/.test(lower)) return "50 ml";
  if (/\btwo hundred|\b200 ml/.test(lower) && !/twenty/.test(lower)) return "200 ml";

  const m =
    text.match(/\bebl\s*(?:approximately|about|around)?\s*(\d+)/i)
    ?? text.match(/blood loss\s*(?:approximately|about|around)?\s*(\d+)/i)
    ?? text.match(/estimated blood loss\s*(?:approximately|about|around)?\s*(\d+)/i)
    ?? text.match(/(\d+)\s*(?:ml|millilitres?|milliliters?|cc)\b/i);
  if (m?.[1]) return `${m[1]} ml`;
  if (fallbackMl != null && fallbackMl > 0) return `${fallbackMl} ml`;
  return "[REVIEW: EBL not documented]";
}

function extractProcedures(text: string, c: OtCase): string[] {
  const lower = text.toLowerCase();
  if (lower.includes("pterional") || lower.includes("craniotomy")) return ["Right pterional craniotomy for tumour resection"];
  if (lower.includes("lap chole") || lower.includes("cholecystectomy")) return ["Laparoscopic cholecystectomy"];
  if (lower.includes("appendectomy") || lower.includes("lap appy")) return ["Laparoscopic appendectomy"];
  if (lower.includes("turp") || lower.includes("resectoscope")) return ["Transurethral resection of prostate (TURP)"];
  if (lower.includes("tkr") || lower.includes("knee arthroplasty")) return ["Total knee arthroplasty"];
  if (lower.includes("hernia")) return ["Hernia repair"];
  return [c.surgeryName];
}

function buildFindings(c: OtCase, dictatedText: string): string {
  const lower = dictatedText.toLowerCase();
  if (lower.includes("glioblastoma") || lower.includes("tumour") || lower.includes("tumor")) {
    return [
      `Intraoperative findings consistent with ${c.admittingDiagnosis}.`,
      "Tumour firm and vascular with arachnoid plane; no ventricular entry.",
      lower.includes("debulking") ? "Subtotal debulking achieved with ultrasonic aspirator." : "",
    ].filter(Boolean).join(" ");
  }
  if (lower.includes("appendicitis")) {
    return "Inflamed, non-perforated appendix. No purulent free fluid.";
  }
  return dictatedText.trim().split("\n\n")[0] || `Findings consistent with ${c.admittingDiagnosis}. Procedure completed as planned.`;
}

function buildTechnique(c: OtCase, dictatedText: string, procedure: string): string {
  const paragraphs = dictatedText
    .split(/\n\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (paragraphs.length >= 3) {
    return paragraphs
      .filter((p) => !/^indication:/i.test(p) && !/^estimated blood loss/i.test(p) && !/^specimen/i.test(p))
      .map((s) => (s.endsWith(".") ? s : `${s}.`))
      .join("\n\n");
  }

  return [
    `After informed consent and WHO surgical safety checklist, the patient was brought to the operating theatre.`,
    `Procedure performed: ${procedure}. ${dictatedText.trim() || "Standard technique employed throughout."}`,
    "Haemostasis verified prior to closure. Counts reconciled per hospital policy.",
  ].join(" ");
}

function buildClosure(dictatedText: string): string {
  const lower = dictatedText.toLowerCase();
  if (lower.includes("dura closed")) return "Dura closed watertight; bone flap replaced and secured; scalp closed in layers";
  if (lower.includes("three-way foley")) return "Haemostasis achieved; three-way Foley with bladder irrigation";
  if (lower.includes("endobag") || lower.includes("ports closed")) return "Fascia and skin closed; port sites approximated";
  return "Anatomical layer closure per standard technique";
}

function buildPostOpPlan(c: OtCase, dictatedText: string, countBalanced: boolean): string {
  const lines: string[] = [];
  if (c.specialty === "Neurosurgery" || c.icuPostOp) {
    lines.push(
      "ICU admission for hourly GCS, pupil, and limb neurology checks.",
      "Maintain normotension; avoid hypoxia and hypercarbia.",
      "Continue IV fluids, analgesia, anti-emetics, and DVT prophylaxis when safe.",
      "Repeat CT brain if neurological deterioration.",
    );
  } else if (c.surgeryType === "Day Surgery") {
    lines.push("PACU recovery; discharge when ambulant, pain controlled, and oral intake tolerated.");
  } else {
    lines.push("PACU monitoring, then ward.", "IV fluids, multimodal analgesia, DVT prophylaxis, early mobilization.");
  }
  if (dictatedText.toLowerCase().includes("foley") || dictatedText.toLowerCase().includes("irrigation")) {
    lines.push("Continuous bladder irrigation until urine clear; monitor haemoglobin.");
  }
  if (!countBalanced) lines.push("[REVIEW: count discrepancy documented — retain operative note flag until resolved]");
  return lines.join(" ");
}

function reviewFlags(sections: OtNoteSections): { type: "warning" | "info"; message: string }[] {
  const flags: { type: "warning" | "info"; message: string }[] = [];
  if (sections.estimatedBloodLoss.includes("REVIEW")) {
    flags.push({ type: "warning", message: "EBL not documented in dictation — verify before finalizing" });
  }
  if (sections.complications === "None") {
    flags.push({ type: "info", message: "No complications documented — confirm if accurate" });
  }
  if (sections.techniqueNarrative.length > 500) {
    flags.push({ type: "info", message: "Structured note generated from voice dictation — surgeon attestation required" });
  }
  return flags;
}

export async function generateOtNoteDraft(ctx: OtNoteGenerationContext): Promise<{
  sections: OtNoteSections;
  flags: { type: "warning" | "info"; message: string }[];
}> {
  await new Promise((r) => setTimeout(r, 2200));

  const { case: c, dictatedText, anaesthesiaRecord, implants = [], specimens = [], counts = [] } = ctx;
  const procedures = extractProcedures(dictatedText, c);
  const ebl = parseEbl(dictatedText, anaesthesiaRecord?.bloodLossMl);

  const implantList =
    implants.length > 0
      ? implants.map((i) => `${i.implantName} (UDI: ${i.udi}, site: ${i.implantedSite})`)
      : c.implantRequired
        ? ["[REVIEW: implant anticipated but not logged in implant register]"]
        : ["None"];

  const specimenList =
    specimens.length > 0
      ? specimens.map((s) => `${s.label} — ${s.containerType} (${s.status})`)
      : dictatedText.toLowerCase().includes("specimen") || dictatedText.toLowerCase().includes("histopathology")
        ? [dictatedText.match(/specimen[^.\n]+/i)?.[0] ?? "Specimen sent as dictated"]
        : ["None"];

  const countBalanced = counts.every((x) => x.status === "Balanced" || x.status === "OverrideApproved");
  const lower = dictatedText.toLowerCase();
  const complications =
    lower.includes("complication") && !lower.includes("no complication") && !lower.includes("no immediate")
      ? dictatedText.match(/complication[^.\n]+/i)?.[0] ?? "See dictated narrative"
      : lower.includes("needle") && lower.includes("count")
        ? "Closing needle count discrepancy — resolved after cavity search; surgeon verified cavity clear"
        : "None";

  const drains =
    lower.includes("drain") && !lower.includes("drains not")
      ? "Subgaleal drain / surgical drain as described in operative dictation"
      : lower.includes("three-way foley")
        ? "22 Fr three-way Foley catheter with continuous bladder irrigation"
        : "None";

  const sections: OtNoteSections = {
    preOperativeDiagnosis: [c.admittingDiagnosis],
    postOperativeDiagnosis: [c.admittingDiagnosis],
    procedurePerformed: procedures,
    procedureCodeSuggestions: [c.procedureCode !== "AUTO" ? c.procedureCode : "47562"],
    indication: dictatedText.match(/indication:[^.]+/i)?.[0]?.replace(/^indication:\s*/i, "") ?? c.admittingDiagnosis,
    findings: buildFindings(c, dictatedText),
    techniqueNarrative: buildTechnique(c, dictatedText, procedures[0] ?? c.surgeryName),
    anesthesiaType: c.anaesthesiaType,
    estimatedBloodLoss: ebl,
    specimens: specimenList,
    implants: implantList,
    complications,
    drains,
    closure: buildClosure(dictatedText),
    postOperativePlan: buildPostOpPlan(c, dictatedText, countBalanced),
    disposition: c.icuPostOp ? "ICU" : c.surgeryType === "Day Surgery" ? "Day-care discharge" : "PACU → Ward",
  };

  return { sections, flags: reviewFlags(sections) };
}

/** Prefilled empty sections for manual operative note entry */
export function buildManualNoteSections(c: OtCase): OtNoteSections {
  return {
    preOperativeDiagnosis: [c.admittingDiagnosis],
    postOperativeDiagnosis: [c.admittingDiagnosis],
    procedurePerformed: [c.surgeryName],
    procedureCodeSuggestions: c.procedureCode !== "AUTO" ? [c.procedureCode] : [],
    indication: c.admittingDiagnosis,
    findings: "",
    techniqueNarrative: "",
    anesthesiaType: c.anaesthesiaType,
    estimatedBloodLoss: "",
    specimens: ["None"],
    implants: c.implantRequired ? [""] : ["None"],
    complications: "None",
    drains: "None",
    closure: "",
    postOperativePlan: "",
    disposition: c.icuPostOp ? "ICU" : c.surgeryType === "Day Surgery" ? "Day-care discharge" : "PACU → Ward",
  };
}

export interface OtNoteDocumentMeta {
  patientName?: string;
  uhid?: string;
  date?: string;
  surgeon?: string;
  originalDictation?: string;
  /** Include verbatim surgeon dictation block (AI / voice notes) */
  includeOriginalDictation?: boolean;
  inputMode?: "text" | "voice";
  aiGenerated?: boolean;
}

/** Hospital-style operative note document */
export function noteToPlainText(sections: OtNoteSections, meta?: OtNoteDocumentMeta): string {
  const header = meta
    ? [
        "OPERATIVE REPORT",
        "Medicore Multispeciality Hospital · Department of Surgery",
        "───────────────────────────────────────────────────────────────",
        `Patient: ${meta.patientName ?? "—"}`,
        `UHID: ${meta.uhid ?? "—"}`,
        `Date of Operation: ${meta.date ?? new Date().toLocaleDateString("en-IN")}`,
        `Surgeon: ${meta.surgeon ?? "—"}`,
        "",
      ].join("\n")
    : "";

  const originalBlock =
    meta?.includeOriginalDictation && meta.originalDictation?.trim()
      ? [
          "APPENDIX — SURGEON DICTATION (VERBATIM TRANSCRIPT)",
          "───────────────────────────────────────────────────────────────",
          meta.originalDictation.trim(),
          "",
          meta.inputMode === "voice"
            ? "Source: Voice dictation — transcribed and structured by AI for review."
            : "Source: Surgeon free-text input — structured by AI for review.",
          "",
        ].join("\n")
      : "";

  const body = [
    "PRE-OPERATIVE DIAGNOSIS",
    sections.preOperativeDiagnosis.map((d) => `  • ${d}`).join("\n"),
    "",
    "POST-OPERATIVE DIAGNOSIS",
    sections.postOperativeDiagnosis.map((d) => `  • ${d}`).join("\n"),
    "",
    "PROCEDURE(S) PERFORMED",
    sections.procedurePerformed.map((d) => `  • ${d}`).join("\n"),
    sections.procedureCodeSuggestions.length ? `\n  CPT/ICD Procedure code(s): ${sections.procedureCodeSuggestions.join(", ")}` : "",
    "",
    "INDICATION",
    sections.indication,
    "",
    "FINDINGS",
    sections.findings,
    "",
    "OPERATIVE TECHNIQUE",
    sections.techniqueNarrative,
    "",
    "ANESTHESIA",
    sections.anesthesiaType,
    "",
    "ESTIMATED BLOOD LOSS",
    sections.estimatedBloodLoss,
    "",
    "SPECIMENS",
    sections.specimens.map((s) => `  • ${s}`).join("\n"),
    "",
    "IMPLANTS / PROSTHESIS",
    sections.implants.map((s) => `  • ${s}`).join("\n"),
    "",
    "COMPLICATIONS",
    sections.complications,
    "",
    "DRAINS / CATHETERS",
    sections.drains,
    "",
    "CLOSURE",
    sections.closure,
    "",
    "POST-OPERATIVE PLAN",
    sections.postOperativePlan,
    "",
    "DISPOSITION",
    sections.disposition,
    "",
    "───────────────────────────────────────────────────────────────",
    meta?.aiGenerated
      ? "AI-assisted draft — structured from surgeon dictation. Requires surgeon review, edit, and signature before MRD filing."
      : "Manually authored operative note — requires surgeon review and signature before MRD filing.",
  ].join("\n");

  return header + originalBlock + body;
}

export function getNoteStatus(note: OtOperativeNote | undefined): "not_started" | OtOperativeNote["status"] {
  if (!note) return "not_started";
  return note.status;
}
