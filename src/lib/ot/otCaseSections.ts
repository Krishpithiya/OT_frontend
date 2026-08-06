import type { OtPhase } from "@/types/ot";

/** Widgets on the OT case snapshot — perioperative modules in clinical sequence */
export type OtCaseWidgetId =
  | "readiness"
  | "consent"
  | "anaesthesia-assessment"
  | "pre-op"
  | "transport"
  | "who-sign-in"
  | "instruments"
  | "anaesthesia"
  | "who-time-out"
  | "intra-op"
  | "nursing-notes"
  | "counts"
  | "implants"
  | "specimens"
  | "who-sign-out"
  | "operative-notes"
  | "recovery"
  | "post-op-orders"
  | "transfer"
  | "charges"
  | "closure"
  | "incidents"
  | "audit";

export interface OtCaseWidgetMeta {
  id: OtCaseWidgetId;
  label: string;
  subtitle: string;
  group: "Priority" | "Pre-Operative" | "Intra-Operative" | "Post-Operative" | "Closure & Safety";
  /** 1-based step within the full perioperative pathway (for ordering validation) */
  step: number;
}

/**
 * Clinical perioperative sequence (aligned with lifecycle / WHO / stateMachine):
 *
 * 1–5   Pre-op: readiness → consent → PAC → nursing checklist → transport to OT
 * 6     WHO Sign In (before anaesthesia)
 * 7–8   Setup: CSSD trays → anaesthesia record (induction onward)
 * 9     WHO Time Out (before incision)
 * 10–14 Surgery: events, nursing notes, counts, implants, specimens
 * 15    WHO Sign Out (before leaving OT)
 * 16    Operative note (post-procedure documentation)
 * 17–20 Post-op: PACU → orders → ward/ICU transfer → billing
 * 21–23 Closure: case close → incidents → audit log
 */
export const OT_CASE_WIDGET_ORDER: OtCaseWidgetMeta[] = [
  { id: "readiness", label: "Pre-op Readiness", subtitle: "Blockers · consent · clearance · NPO", group: "Priority", step: 1 },
  { id: "consent", label: "Consent Management", subtitle: "Surgical · anaesthesia · blood", group: "Pre-Operative", step: 2 },
  { id: "anaesthesia-assessment", label: "Anaesthesia Assessment", subtitle: "PAC · ASA · clearance decision", group: "Pre-Operative", step: 3 },
  { id: "pre-op", label: "Pre-op Checklist", subtitle: "Nursing verification · site · NPO", group: "Pre-Operative", step: 4 },
  { id: "transport", label: "Patient Transport", subtitle: "Ward → OT → PACU movement", group: "Pre-Operative", step: 5 },
  { id: "who-sign-in", label: "WHO Sign In", subtitle: "Before anaesthesia induction", group: "Pre-Operative", step: 6 },
  { id: "instruments", label: "Instrument Tray Scan", subtitle: "CSSD tray traceability · setup", group: "Intra-Operative", step: 7 },
  { id: "anaesthesia", label: "Anaesthesia Record", subtitle: "Induction · airway · drugs · fluids", group: "Intra-Operative", step: 8 },
  { id: "who-time-out", label: "WHO Time Out", subtitle: "Before skin incision", group: "Intra-Operative", step: 9 },
  { id: "intra-op", label: "Intra-op Charting", subtitle: "Incision · events · milestones", group: "Intra-Operative", step: 10 },
  { id: "nursing-notes", label: "Intraop Nursing Notes", subtitle: "Scrub & circulating documentation", group: "Intra-Operative", step: 11 },
  { id: "counts", label: "Count Reconciliation", subtitle: "Initial · additional · closing counts", group: "Intra-Operative", step: 12 },
  { id: "implants", label: "Implant / Prosthesis Log", subtitle: "UDI · batch · traceability", group: "Intra-Operative", step: 13 },
  { id: "specimens", label: "Specimens", subtitle: "Collection · dispatch · pathology", group: "Intra-Operative", step: 14 },
  { id: "who-sign-out", label: "WHO Sign Out", subtitle: "Before patient leaves OT", group: "Intra-Operative", step: 15 },
  { id: "operative-notes", label: "Operative Notes", subtitle: "Procedure findings · technique · closure", group: "Intra-Operative", step: 16 },
  { id: "recovery", label: "PACU / Recovery", subtitle: "Aldrete · vitals · pain scores", group: "Post-Operative", step: 17 },
  { id: "post-op-orders", label: "Post-op Orders", subtitle: "Physician instructions · nursing care", group: "Post-Operative", step: 18 },
  { id: "transfer", label: "ICU / Ward Transfer", subtitle: "Handover · destination · escort", group: "Post-Operative", step: 19 },
  { id: "charges", label: "OT Charges", subtitle: "Auto-capture · review · billing post", group: "Post-Operative", step: 20 },
  { id: "closure", label: "Case Closure", subtitle: "Documentation · billing · sign-out blockers", group: "Closure & Safety", step: 21 },
  { id: "incidents", label: "Incidents & Overrides", subtitle: "Safety events · CAPA", group: "Closure & Safety", step: 22 },
  { id: "audit", label: "Audit Timeline", subtitle: "Immutable activity log", group: "Closure & Safety", step: 23 },
];

const VALID_IDS = new Set(OT_CASE_WIDGET_ORDER.map((w) => w.id));

export function isValidCaseWidget(id: string | null): id is OtCaseWidgetId {
  return id != null && VALID_IDS.has(id as OtCaseWidgetId);
}

export function caseSectionLabel(id: OtCaseWidgetId): string {
  return OT_CASE_WIDGET_ORDER.find((w) => w.id === id)?.label ?? "Case section";
}

/** Phase stepper links — maps display phase to the primary module at that stage */
export const PHASE_SECTION: Record<OtPhase, OtCaseWidgetId> = {
  "Pre-op": "readiness",
  "Sign In": "who-sign-in",
  "Time Out": "who-time-out",
  Surgery: "intra-op",
  "Sign Out": "who-sign-out",
  Recovery: "recovery",
  Completed: "closure",
};

/** Quick-jump chips in context panel — key milestones in clinical order */
export const OT_QUICK_SECTIONS: { id: OtCaseWidgetId; label: string }[] = [
  { id: "readiness", label: "Readiness" },
  { id: "consent", label: "Consent" },
  { id: "who-sign-in", label: "Sign In" },
  { id: "who-time-out", label: "Time Out" },
  { id: "intra-op", label: "Surgery" },
  { id: "who-sign-out", label: "Sign Out" },
  { id: "operative-notes", label: "Op Note" },
  { id: "recovery", label: "PACU" },
  { id: "closure", label: "Closure" },
];

/** Map legacy module routes to case hub sections */
export const LEGACY_ROUTE_SECTION: Record<string, OtCaseWidgetId> = {
  "/ot/readiness": "readiness",
  "/ot/consent": "consent",
  "/ot/anaesthesia-assessment": "anaesthesia-assessment",
  "/ot/pre-op": "pre-op",
  "/ot/transport": "transport",
  "/ot/who/sign-in": "who-sign-in",
  "/ot/instruments": "instruments",
  "/ot/anaesthesia": "anaesthesia",
  "/ot/who/time-out": "who-time-out",
  "/ot/intra-op": "intra-op",
  "/ot/nursing-notes": "nursing-notes",
  "/ot/counts": "counts",
  "/ot/implants": "implants",
  "/ot/specimens": "specimens",
  "/ot/who/sign-out": "who-sign-out",
  "/ot/operative-notes": "operative-notes",
  "/ot/recovery": "recovery",
  "/ot/post-op-orders": "post-op-orders",
  "/ot/transfer": "transfer",
  "/ot/charges": "charges",
  "/ot/incidents": "incidents",
  "/ot/audit": "audit",
};

export function caseHubSectionUrl(caseId: string, section: OtCaseWidgetId): string {
  return `/ot/cases/${caseId}?section=${section}`;
}

/** Groups in clinical order (not alphabetical) */
export const OT_CASE_WIDGET_GROUPS = [
  "Priority",
  "Pre-Operative",
  "Intra-Operative",
  "Post-Operative",
  "Closure & Safety",
] as const;

export function widgetsForGroup(group: (typeof OT_CASE_WIDGET_GROUPS)[number]): OtCaseWidgetMeta[] {
  return OT_CASE_WIDGET_ORDER.filter((w) => w.group === group);
}
