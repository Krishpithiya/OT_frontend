import casesSeed from "@mock/ot/ot-cases.json";
import roomsSeed from "@mock/ot/ot-rooms.json";
import surgeonsSeed from "@mock/ot/ot-surgeons.json";
import anaesthetistsSeed from "@mock/ot/ot-anaesthetists.json";
import nursesSeed from "@mock/ot/ot-nurses.json";
import instrumentsSeed from "@mock/ot/ot-instruments.json";
import implantsSeed from "@mock/ot/ot-implants.json";
import implantLogsSeed from "@mock/ot/ot-implant-logs.json";
import preOpSeed from "@mock/ot/ot-pre-op-checklists.json";
import whoSeed from "@mock/ot/ot-who-checklists.json";
import anaesthesiaSeed from "@mock/ot/ot-anaesthesia-records.json";
import nursingNotesSeed from "@mock/ot/ot-nursing-notes.json";
import recoverySeed from "@mock/ot/ot-recovery-records.json";
import chargesSeed from "@mock/ot/ot-charges.json";
import waitlistSeed from "@mock/ot/ot-waitlist.json";
import surgeryRequestsSeed from "@mock/ot/ot-surgery-requests.json";
import roomBlocksSeed from "@mock/ot/ot-room-blocks.json";
import preOpAssessmentsSeed from "@mock/ot/ot-pre-op-assessments.json";
import anaesthesiaAssessmentsSeed from "@mock/ot/ot-anaesthesia-assessments.json";
import anaesthesiaClearancesSeed from "@mock/ot/ot-anaesthesia-clearances.json";
import consentsSeed from "@mock/ot/ot-consents.json";
import countLogsSeed from "@mock/ot/ot-count-logs.json";
import specimensSeed from "@mock/ot/ot-specimens.json";
import consumablesSeed from "@mock/ot/ot-consumables.json";
import cssdLinksSeed from "@mock/ot/ot-cssd-links.json";
import intraOpEventsSeed from "@mock/ot/ot-intra-op-events.json";
import operativeNotesSeed from "@mock/ot/ot-operative-notes.json";
import pacuHandoversSeed from "@mock/ot/ot-pacu-handovers.json";
import icuTransfersSeed from "@mock/ot/ot-icu-transfers.json";
import postOpInstructionsSeed from "@mock/ot/ot-post-op-instructions.json";
import transportsSeed from "@mock/ot/ot-transports.json";
import delayLogsSeed from "@mock/ot/ot-delay-logs.json";
import cancellationLogsSeed from "@mock/ot/ot-cancellation-logs.json";
import incidentsSeed from "@mock/ot/ot-incidents.json";
import auditLogsSeed from "@mock/ot/ot-audit-logs.json";
import tasksSeed from "@mock/ot/ot-tasks.json";
import notificationsSeed from "@mock/ot/ot-notifications.json";
import integrationPostingsSeed from "@mock/ot/ot-integration-postings.json";

import type {
  OtCase, OtRoom, OtSurgeon, OtAnaesthetist, OtNurse, OtInstrument,
  OtImplantCatalog, OtImplantLog, OtPreOpChecklist, OtWhoChecklist,
  OtAnaesthesiaRecord, OtNursingNote, OtRecoveryRecord, OtCharge,
  OtWaitlistEntry, OtAnalytics, OtCaseStatus, OtPhase, WhoChecklistType,
  ChecklistItem, OtChargeLine, SurgeryRequest, OtRoomBlock,
  PreOpAssessment, AnaesthesiaAssessment, AnaesthesiaClearance, SurgeryConsent,
  OtCountLog, OtSpecimen, OtConsumableUsed, CssdTrayCaseLink, OtIntraOpEvent,
  OtOperativeNote, OtNoteVersion, PacuHandover, IcuTransfer, PostOpInstruction,
  PatientTransportRequest, DelayLog, CancellationLog, IncidentLog, AuditLogEntry,
  OtTask, OtNotification, IntegrationPosting, OtCaseLifecycleState,
  SurgeryRequestStatus, OtDayBoardCase, OtAnalyticsKpi, OtNoteSections,
} from "@/types/ot";
import { canTransition, lifecycleToPhase, lifecycleToStatus, whoCompleteTarget } from "./stateMachine";
import { validateWhoChecklist, enrichWhoItems } from "./whoEngine";
import { createAuditEntry } from "./audit";
import { generateOtNoteDraft, noteToPlainText, buildManualNoteSections } from "./mockOtNoteAi";
import {
  postOtChargesToBilling, postConsumablesToInventory, dispatchSpecimenToPathology,
  archiveNoteToMrd, linkCssdTrayToCase, requestBloodReservation,
} from "./integrations";

const STORAGE_KEY = "medicore-ot-mock-v2";

interface StoreState {
  cases: OtCase[];
  rooms: OtRoom[];
  surgeons: OtSurgeon[];
  anaesthetists: OtAnaesthetist[];
  nurses: OtNurse[];
  instruments: OtInstrument[];
  implants: OtImplantCatalog[];
  implantLogs: OtImplantLog[];
  preOpChecklists: OtPreOpChecklist[];
  whoChecklists: OtWhoChecklist[];
  anaesthesiaRecords: OtAnaesthesiaRecord[];
  nursingNotes: OtNursingNote[];
  recoveryRecords: OtRecoveryRecord[];
  charges: OtCharge[];
  waitlist: OtWaitlistEntry[];
  surgeryRequests: SurgeryRequest[];
  roomBlocks: OtRoomBlock[];
  preOpAssessments: PreOpAssessment[];
  anaesthesiaAssessments: AnaesthesiaAssessment[];
  anaesthesiaClearances: AnaesthesiaClearance[];
  consents: SurgeryConsent[];
  countLogs: OtCountLog[];
  specimens: OtSpecimen[];
  consumables: OtConsumableUsed[];
  cssdLinks: CssdTrayCaseLink[];
  intraOpEvents: OtIntraOpEvent[];
  operativeNotes: OtOperativeNote[];
  pacuHandovers: PacuHandover[];
  icuTransfers: IcuTransfer[];
  postOpInstructions: PostOpInstruction[];
  transports: PatientTransportRequest[];
  delayLogs: DelayLog[];
  cancellationLogs: CancellationLog[];
  incidents: IncidentLog[];
  auditLogs: AuditLogEntry[];
  tasks: OtTask[];
  notifications: OtNotification[];
  integrationPostings: IntegrationPosting[];
  caseSeq: number;
  noteSeq: number;
  whoSeq: number;
  implantLogSeq: number;
  requestSeq: number;
  auditSeq: number;
}

function defaults(): StoreState {
  return {
    cases: casesSeed as OtCase[],
    rooms: roomsSeed as OtRoom[],
    surgeons: surgeonsSeed as OtSurgeon[],
    anaesthetists: anaesthetistsSeed as OtAnaesthetist[],
    nurses: nursesSeed as OtNurse[],
    instruments: instrumentsSeed as OtInstrument[],
    implants: implantsSeed as OtImplantCatalog[],
    implantLogs: implantLogsSeed as OtImplantLog[],
    preOpChecklists: preOpSeed as OtPreOpChecklist[],
    whoChecklists: whoSeed as OtWhoChecklist[],
    anaesthesiaRecords: anaesthesiaSeed as OtAnaesthesiaRecord[],
    nursingNotes: nursingNotesSeed as OtNursingNote[],
    recoveryRecords: recoverySeed as OtRecoveryRecord[],
    charges: chargesSeed as OtCharge[],
    waitlist: waitlistSeed as OtWaitlistEntry[],
    surgeryRequests: surgeryRequestsSeed as SurgeryRequest[],
    roomBlocks: roomBlocksSeed as OtRoomBlock[],
    preOpAssessments: preOpAssessmentsSeed as PreOpAssessment[],
    anaesthesiaAssessments: anaesthesiaAssessmentsSeed as AnaesthesiaAssessment[],
    anaesthesiaClearances: anaesthesiaClearancesSeed as AnaesthesiaClearance[],
    consents: consentsSeed as SurgeryConsent[],
    countLogs: countLogsSeed as OtCountLog[],
    specimens: specimensSeed as OtSpecimen[],
    consumables: consumablesSeed as OtConsumableUsed[],
    cssdLinks: cssdLinksSeed as CssdTrayCaseLink[],
    intraOpEvents: intraOpEventsSeed as OtIntraOpEvent[],
    operativeNotes: operativeNotesSeed as OtOperativeNote[],
    pacuHandovers: pacuHandoversSeed as PacuHandover[],
    icuTransfers: icuTransfersSeed as IcuTransfer[],
    postOpInstructions: postOpInstructionsSeed as PostOpInstruction[],
    transports: transportsSeed as PatientTransportRequest[],
    delayLogs: delayLogsSeed as DelayLog[],
    cancellationLogs: cancellationLogsSeed as CancellationLog[],
    incidents: incidentsSeed as IncidentLog[],
    auditLogs: auditLogsSeed as AuditLogEntry[],
    tasks: tasksSeed as OtTask[],
    notifications: notificationsSeed as OtNotification[],
    integrationPostings: integrationPostingsSeed as IntegrationPosting[],
    caseSeq: 13,
    noteSeq: 20,
    whoSeq: 30,
    implantLogSeq: 5,
    requestSeq: 4,
    auditSeq: 11,
  };
}

let state: StoreState = defaults();
const listeners = new Set<() => void>();

function load(): StoreState {
  if (typeof window === "undefined") return defaults();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults();
    return { ...defaults(), ...JSON.parse(raw) };
  } catch {
    return defaults();
  }
}

function persist() {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
  listeners.forEach((fn) => fn());
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function mutate(fn: (s: StoreState) => void) {
  fn(state);
  persist();
}

if (typeof window !== "undefined") state = load();

function pad(n: number, l = 3) { return String(n).padStart(l, "0"); }

function timeToMins(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function addMins(time: string, mins: number) {
  const total = timeToMins(time) + mins;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function overlaps(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  return timeToMins(aStart) < timeToMins(bEnd) && timeToMins(bStart) < timeToMins(aEnd);
}

// ── Read helpers ──

export function getCases(): OtCase[] { return state.cases; }

export function getCaseById(caseId: string | null | undefined): OtCase | undefined {
  if (!caseId) return undefined;
  return state.cases.find((c) => c.caseId === caseId || (c as any)._id === caseId || (c as any).caseNumber === caseId);
}

export function getCasesForDate(date: string): OtCase[] {
  return state.cases.filter((c) => c.surgeryDate === date && !c.isWaitlist);
}

export function getTodayCases(): OtCase[] {
  return getCasesForDate(new Date().toISOString().slice(0, 10));
}

export function getRooms(): OtRoom[] { return state.rooms; }
export function getSurgeons(): OtSurgeon[] { return state.surgeons; }
export function getAnaesthetists(): OtAnaesthetist[] { return state.anaesthetists; }
export function getNurses(): OtNurse[] { return state.nurses; }
export function getInstruments(): OtInstrument[] { return state.instruments; }
export function getImplants(): OtImplantCatalog[] { return state.implants; }
export function getImplantLogs(caseId?: string): OtImplantLog[] {
  return caseId ? state.implantLogs.filter((l) => l.caseId === caseId) : state.implantLogs;
}
export function getWaitlist(): OtWaitlistEntry[] { return state.waitlist; }

export function getPreOpChecklist(caseId: string): OtPreOpChecklist | undefined {
  return state.preOpChecklists.find((c) => c.caseId === caseId);
}

export function getWhoChecklist(caseId: string, type: WhoChecklistType): OtWhoChecklist | undefined {
  return state.whoChecklists.find((w) => w.caseId === caseId && w.type === type);
}

export function getAnaesthesiaRecord(caseId: string): OtAnaesthesiaRecord | undefined {
  return state.anaesthesiaRecords.find((r) => r.caseId === caseId);
}

export function getNursingNotes(caseId: string): OtNursingNote[] {
  return state.nursingNotes.filter((n) => n.caseId === caseId);
}

export function getRecoveryRecord(caseId: string): OtRecoveryRecord | undefined {
  return state.recoveryRecords.find((r) => r.caseId === caseId);
}

export function getCharges(caseId: string): OtCharge | undefined {
  return state.charges.find((c) => c.caseId === caseId);
}

export function getConflicts(roomId: string, date: string, startTime: string, endTime: string, excludeCaseId?: string): OtCase[] {
  return state.cases.filter((c) =>
    c.surgeryDate === date &&
    c.roomId === roomId &&
    c.caseId !== excludeCaseId &&
    c.status !== "Cancelled" &&
    overlaps(c.startTime, c.endTime, startTime, endTime),
  );
}

export function getSurgeonConflicts(surgeonId: string, date: string, startTime: string, endTime: string, excludeCaseId?: string): OtCase[] {
  return state.cases.filter((c) =>
    c.surgeryDate === date &&
    c.primarySurgeonId === surgeonId &&
    c.caseId !== excludeCaseId &&
    c.status !== "Cancelled" &&
    overlaps(c.startTime, c.endTime, startTime, endTime),
  );
}

export interface BoardSummary {
  total: number;
  inProgress: number;
  completed: number;
  pending: number;
  delayed: number;
}

export function getBoardSummary(date: string): BoardSummary {
  const cases = getCasesForDate(date);
  return {
    total: cases.length,
    inProgress: cases.filter((c) => ["In OT", "Prep in Progress", "Closing"].includes(c.status)).length,
    completed: cases.filter((c) => c.status === "Completed").length,
    pending: cases.filter((c) => ["Scheduled", "Waiting"].includes(c.status)).length,
    delayed: cases.filter((c) => c.status === "Delayed").length,
  };
}

export function getAnalytics(): OtAnalytics {
  const today = new Date().toISOString().slice(0, 10);
  const todayCases = getCasesForDate(today);
  const totalSlots = state.rooms.length * 15;
  const roomUtilization = state.rooms.map((r) => {
    const roomCases = todayCases.filter((c) => c.roomId === r.roomId);
    const usedMins = roomCases.reduce((s, c) => s + c.estimatedDurationMins, 0);
    return { roomId: r.roomId, roomName: r.name, percent: Math.min(100, Math.round((usedMins / (15 * 60)) * 100)) };
  });
  const specMap: Record<string, number> = {};
  state.cases.forEach((c) => { specMap[c.specialty] = (specMap[c.specialty] ?? 0) + 1; });
  const surgeonMap: Record<string, number> = {};
  state.cases.forEach((c) => { surgeonMap[c.primarySurgeonName] = (surgeonMap[c.primarySurgeonName] ?? 0) + 1; });
  const totalRevenue = state.charges.reduce((s, c) => s + c.lines.reduce((ls, l) => ls + (l.waived ? 0 : l.amount), 0), 0);
  const cancelled = state.cases.filter((c) => c.status === "Cancelled").length;
  const delayMap: Record<string, number> = {};
  state.delayLogs.forEach((d) => { delayMap[d.reason] = (delayMap[d.reason] ?? 0) + 1; });
  const delayFromLogs = Object.entries(delayMap).map(([reason, count]) => ({ reason, count }));
  return {
    roomUtilization,
    casesBySpecialty: Object.entries(specMap).map(([specialty, count]) => ({ specialty, count })),
    avgTurnaroundMins: state.rooms.map((r) => ({
      roomId: r.roomId,
      roomName: r.name,
      mins: 45 + Math.floor(Math.random() * 30),
    })),
    delayReasons: delayFromLogs.length ? delayFromLogs : [
      { reason: "Anaesthesia delay", count: 2 },
      { reason: "Patient not ready", count: 1 },
      { reason: "Equipment issue", count: 1 },
    ],
    surgeonLoad: Object.entries(surgeonMap).map(([surgeonName, count]) => ({ surgeonName, count })),
    totalRevenue,
    cancellationRate: state.cases.length ? Math.round((cancelled / state.cases.length) * 100) : 0,
  };
}

export function getCasesByUhid(uhid: string): OtCase[] {
  return state.cases.filter((c) => c.uhid === uhid);
}

export function searchPatients(q: string): OtCase[] {
  const lower = (q || "").toLowerCase();
  if (!lower) return state.cases;
  return state.cases.filter((c) =>
    (c?.patientName || "").toLowerCase().includes(lower) ||
    (c?.uhid || "").toLowerCase().includes(lower) ||
    (c?.ipdNo || "").toLowerCase().includes(lower),
  );
}

// ── Write actions ──

export interface BookCaseInput {
  uhid: string;
  ipdNo: string;
  patientName: string;
  age: number;
  gender: string;
  bloodGroup: string;
  wardBed: string;
  admittingDiagnosis: string;
  surgeryName: string;
  procedureCode: string;
  specialty: OtCase["specialty"];
  category: OtCase["category"];
  surgeryType: OtCase["surgeryType"];
  estimatedDurationMins: number;
  roomId: string;
  surgeryDate: string;
  startTime: string;
  primarySurgeonId: string;
  anaesthetistId: string;
  anaesthesiaType: OtCase["anaesthesiaType"];
  scrubNurseId: string;
  circulatingNurseId: string;
  equipment: string[];
  implantRequired: boolean;
  implantType: string | null;
  bloodPcv: number;
  bloodFfp: number;
  icuPostOp: boolean;
  relevantHistory: string;
}

export function bookCase(input: BookCaseInput): OtCase {
  const room = state.rooms.find((r) => r.roomId === input.roomId);
  const surgeon = state.surgeons.find((s) => s.surgeonId === input.primarySurgeonId);
  const ana = state.anaesthetists.find((a) => a.anaesthetistId === input.anaesthetistId);
  const scrub = state.nurses.find((n) => n.nurseId === input.scrubNurseId);
  const circ = state.nurses.find((n) => n.nurseId === input.circulatingNurseId);
  const endTime = addMins(input.startTime, input.estimatedDurationMins);
  const newCase: OtCase = {
    caseId: `CASE-${pad(state.caseSeq++)}`,
    ...input,
    roomName: room?.name ?? input.roomId,
    endTime,
    primarySurgeonName: surgeon?.name ?? "",
    assistantSurgeonName: null,
    anaesthetistName: ana?.name ?? "",
    scrubNurseName: scrub?.name ?? "",
    circulatingNurseName: circ?.name ?? "",
    otTechnicianName: "Tech Ramesh",
    status: input.category === "Emergency" ? "Emergency" : "Scheduled",
    phase: "Pre-op",
    pathway: input.category === "Emergency" ? "emergency" : input.surgeryType === "Day Surgery" ? "daycare" : "ipd",
    lifecycleState: input.category === "Emergency" ? "EmergencyFastTrack" : "PreOpPending",
    bloodPlatelets: 0,
    bloodWhole: 0,
    progress: { pacDone: false, consentSigned: false, npoConfirmed: false, imagingReady: false, anaesthesiaClearance: false, preOpReady: false },
    isWaitlist: false,
    delayReason: null,
  };
  mutate((s) => { s.cases.push(newCase); });
  return newCase;
}

export function updateCaseStatus(caseId: string, status: OtCaseStatus) {
  mutate((s) => {
    const c = s.cases.find((x) => x.caseId === caseId);
    if (c) c.status = status;
  });
}

export function advancePhase(caseId: string, phase: OtPhase) {
  mutate((s) => {
    const c = s.cases.find((x) => x.caseId === caseId);
    if (c) {
      c.phase = phase;
      if (phase === "Recovery") c.status = "In Recovery";
      if (phase === "Completed") c.status = "Completed";
    }
  });
}

export function savePreOpChecklist(caseId: string, sections: OtPreOpChecklist["sections"], completedBy: string) {
  mutate((s) => {
    let cl = s.preOpChecklists.find((c) => c.caseId === caseId);
    const blocked = sections.some((sec) =>
      sec.items.some((it) => it.answer === "No" && !["NPO & Medications"].includes(sec.title)),
    );
    if (cl) {
      cl.sections = sections;
      cl.completedBy = completedBy;
      cl.completedAt = new Date().toISOString();
      cl.blocked = blocked;
    } else {
      s.preOpChecklists.push({
        checklistId: `PREOP-${pad(s.preOpChecklists.length + 1)}`,
        caseId,
        sections,
        completedBy,
        completedAt: new Date().toISOString(),
        blocked,
      });
    }
    const c = s.cases.find((x) => x.caseId === caseId || (x as any)._id === caseId || (x as any).requestId === caseId);
    if (c && !blocked) {
      if (!c.progress) c.progress = { pacDone: false, consentSigned: false, npoConfirmed: false, imagingReady: false, anaesthesiaClearance: false, preOpReady: false };
      c.progress.npoConfirmed = true;
      c.progress.consentSigned = true;
      c.progress.preOpReady = true;
    }
  });
}

export function saveWhoChecklist(
  caseId: string,
  type: WhoChecklistType,
  items: ChecklistItem[],
  signatures: OtWhoChecklist["signatures"],
  options?: { overrideReason?: string; actorName?: string },
) {
  const hasSpecimens = state.specimens.some((s) => s.caseId === caseId);
  const draft: OtWhoChecklist = {
    whoId: "temp",
    caseId,
    type,
    items,
    signatures: signatures.map((sig) => ({ ...sig, signedAt: sig.signedAt ?? new Date().toISOString() })),
    completedAt: new Date().toISOString(),
    overridden: !!options?.overrideReason,
    overrideReason: options?.overrideReason,
  };
  const validation = validateWhoChecklist(draft, { hasSpecimens, allowOverride: !!options?.overrideReason });
  if (!validation.canComplete && !options?.overrideReason) {
    return { ok: false as const, errors: validation.hardBlockers, warnings: validation.softWarnings };
  }

  mutate((s) => {
    let w = s.whoChecklists.find((x) => x.caseId === caseId && x.type === type);
    const completedAt = new Date().toISOString();
    if (w) {
      w.items = items;
      w.signatures = signatures.map((sig) => ({ ...sig, signedAt: sig.signedAt ?? completedAt }));
      w.completedAt = completedAt;
      w.overridden = !!options?.overrideReason;
      w.overrideReason = options?.overrideReason;
    } else {
      s.whoChecklists.push({
        whoId: `WHO-${pad(s.whoSeq++)}`,
        caseId,
        type,
        items,
        signatures: signatures.map((sig) => ({ ...sig, signedAt: completedAt })),
        completedAt,
        startedAt: completedAt,
        overridden: !!options?.overrideReason,
        overrideReason: options?.overrideReason,
      });
    }
    const c = s.cases.find((x) => x.caseId === caseId);
    if (c) {
      const target = whoCompleteTarget(type);
      if (c.lifecycleState && canTransition(c.lifecycleState, target)) {
        c.lifecycleState = target;
      } else if (!c.lifecycleState) {
        c.lifecycleState = target;
      }
      c.phase = lifecycleToPhase(c.lifecycleState ?? target);
      c.status = lifecycleToStatus(c.lifecycleState ?? target);
      if (type === "TimeOut") c.phase = "Surgery";
    }
    const action = type === "SignIn" ? "ot.checklist.sign_in.completed" : type === "TimeOut" ? "ot.checklist.time_out.completed" : "ot.checklist.sign_out.completed";
    s.auditLogs.push(createAuditEntry("ot_checklist", caseId, action, "system", options?.actorName ?? "System", null, { type }, options?.overrideReason));
    if (options?.overrideReason) {
      s.auditLogs.push(createAuditEntry("ot_checklist", caseId, "ot.checklist.override", "system", options?.actorName ?? "System", null, { reason: options.overrideReason }, options.overrideReason));
    }
  });
  return { ok: true as const, errors: [] as string[], warnings: validation.softWarnings };
}

export function saveAnaesthesiaRecord(caseId: string, record: Partial<OtAnaesthesiaRecord>) {
  mutate((s) => {
    const idx = s.anaesthesiaRecords.findIndex((r) => r.caseId === caseId);
    if (idx >= 0) s.anaesthesiaRecords[idx] = { ...s.anaesthesiaRecords[idx], ...record };
    else s.anaesthesiaRecords.push({ recordId: `ANA-${pad(s.anaesthesiaRecords.length + 1)}`, caseId, ...record } as OtAnaesthesiaRecord);
  });
}

export function addNursingNote(caseId: string, note: string, author: string, noteType: OtNursingNote["noteType"]) {
  mutate((s) => {
    s.nursingNotes.push({
      noteId: `NOTE-${pad(s.noteSeq++)}`,
      caseId,
      timestamp: new Date().toISOString(),
      author,
      note,
      noteType,
    });
  });
}

export function scanInstrumentTray(barcode: string, caseId: string): { ok: boolean; tray?: OtInstrument; error?: string } {
  const tray = state.instruments.find((t) => t.barcode === barcode);
  if (!tray) return { ok: false, error: "Tray not found" };
  if (tray.sterility === "Expired") return { ok: false, tray, error: "Tray expired" };
  if (tray.sterility === "Processing") return { ok: false, tray, error: "Tray still in sterilization" };
  mutate((s) => {
    const t = s.instruments.find((x) => x.trayId === tray.trayId);
    if (t) { t.sterility = "Issued"; t.assignedCaseId = caseId; t.location = "OT Floor"; }
    const c = s.cases.find((x) => x.caseId === caseId || (x as any)._id === caseId);
    if (c) {
      if (!c.progress) c.progress = {};
      c.progress.instrumentsDone = true;
    }
  });
  return { ok: true, tray };
}

export function returnInstrumentTray(trayId: string) {
  mutate((s) => {
    const t = s.instruments.find((x) => x.trayId === trayId);
    if (t) { t.sterility = "Returned"; t.assignedCaseId = null; t.location = "CSSD Receiving"; }
  });
}

export function logImplant(caseId: string, implantId: string, implantedSite: string, implantedBy: string) {
  const imp = state.implants.find((i) => i.implantId === implantId);
  if (!imp) return;
  mutate((s) => {
    s.implantLogs.push({
      logId: `ILOG-${pad(s.implantLogSeq++)}`,
      caseId,
      implantId,
      implantName: imp.name,
      batchNo: imp.batchNo,
      udi: imp.udi,
      implantedSite,
      implantedBy,
      implantedAt: new Date().toISOString(),
    });
    let ch = s.charges.find((c) => c.caseId === caseId);
    if (ch) {
      ch.lines.push({
        lineId: `L${ch.lines.length + 1}`,
        description: imp.name,
        category: "Implant",
        qty: 1,
        rate: imp.cost,
        amount: imp.cost,
        waived: false,
        waiveReason: null,
      });
    }
  });
}

export function updateRecovery(caseId: string, data: Partial<OtRecoveryRecord>) {
  mutate((s) => {
    const idx = s.recoveryRecords.findIndex((r) => r.caseId === caseId);
    if (idx >= 0) s.recoveryRecords[idx] = { ...s.recoveryRecords[idx], ...data };
    else s.recoveryRecords.push({ recoveryId: `REC-${pad(s.recoveryRecords.length + 1)}`, caseId, admissionTime: new Date().toISOString(), aldreteScores: [], vitals: [], painScores: [], nauseaVomiting: false, oxygenRequirement: "", drainOutputMl: 0, urineOutputMl: 0, dischargeCriteria: [], disposition: "In PACU", ...data });
    const c = s.cases.find((x) => x.caseId === caseId);
    if (c && data.disposition === "Ready for Ward") { c.status = "Completed"; c.phase = "Completed"; }
  });
}

export function updateCharges(caseId: string, lines: OtChargeLine[], status?: OtCharge["status"]) {
  mutate((s) => {
    let ch = s.charges.find((c) => c.caseId === caseId);
    if (ch) {
      ch.lines = lines;
      if (status) ch.status = status;
      if (status === "Reviewed") { ch.reviewedBy = "Billing Coordinator"; ch.reviewedAt = new Date().toISOString(); }
    } else {
      s.charges.push({ chargeId: `CHG-${pad(s.charges.length + 1)}`, caseId, status: status ?? "Draft", lines, packageBilling: false, reviewedBy: null, reviewedAt: null });
    }
  });
}

export function captureChargesForCase(caseId: string) {
  const c = state.cases.find((x) => x.caseId === caseId);
  if (!c) return;
  const otMins = c.estimatedDurationMins;
  const lines: OtChargeLine[] = [
    { lineId: "L1", description: "OT Time Charges", category: "OT", qty: Math.ceil(otMins / 30), rate: 8500, amount: Math.ceil(otMins / 30) * 8500, waived: false, waiveReason: null },
    { lineId: "L2", description: "Anaesthesia Fee", category: "Anaesthesia", qty: 1, rate: 12000, amount: 12000, waived: false, waiveReason: null },
    { lineId: "L3", description: "Consumables Pack", category: "Consumables", qty: 1, rate: 4500, amount: 4500, waived: false, waiveReason: null },
  ];
  updateCharges(caseId, lines, "Draft");
}

export function ensurePreOpChecklist(caseId: string): OtPreOpChecklist {
  let cl = getPreOpChecklist(caseId);
  if (cl) return cl;
  const defaultSections = [
    {
      title: "1. Patient Identification & Verification",
      items: [
        { id: "p1_id_check", label: "Identity Check: Patient name, UHID/MRN, and DOB cross-checked against ID wristband and OT schedule", answer: null, remarks: "" },
        { id: "p1_allergy_band", label: "Allergy Band: Red allergy band present and cross-verified (e.g., latex, antibiotics, iodine)", answer: null, remarks: "" },
        { id: "p1_site_marking", label: "Surgical Site Marking: Site marked with indelible marker by operating surgeon and verified with patient", answer: null, remarks: "" },
      ],
    },
    {
      title: "2. Clinical Readiness & Fasting Status",
      items: [
        { id: "p2_npo_status", label: "NPO (Fasting) Status: Confirmed duration of fasting for solids (minimum 6–8 hours) and clear liquids (minimum 2 hours)", answer: null, remarks: "" },
        { id: "p2_vitals", label: "Baseline Vital Signs Recorded: BP, Heart Rate, Respiratory Rate, SpO2, and Temperature documented", answer: null, remarks: "" },
        { id: "p2_blood_glucose", label: "Blood Glucose Level: Documented for diabetic patients (along with insulin holding/administration status)", answer: null, remarks: "" },
        { id: "p2_pre_meds", label: "Pre-medications Administered: Prophylactic antibiotics, anti-hypertensives, or aspiration prophylaxis given as charted with exact timestamps", answer: null, remarks: "" },
        { id: "p2_bladder_bowel", label: "Bladder/Bowel Prep: Voiding confirmed or Foley catheter placed (if ordered); bowel preparation completed if indicated", answer: null, remarks: "" },
      ],
    },
    {
      title: "3. Physical & Skin Preparation",
      items: [
        { id: "p3_attire", label: "Surgical Attire: Patient in clean hospital OT gown with hair cap applied", answer: null, remarks: "" },
        { id: "p3_skin_prep", label: "Skin Integrity & Prep: Surgical site shaved/clipped with electric clippers (no razors) and prepped as protocol dictates", answer: null, remarks: "" },
        { id: "p3_dentures", label: "Removal of Foreign Objects: Dentures, loose teeth, or oral prostheses removed", answer: null, remarks: "" },
        { id: "p3_eyewear", label: "Removal of Foreign Objects: Eyeglasses, contact lenses, and hearing aids removed and labeled for safe storage", answer: null, remarks: "" },
        { id: "p3_jewelry", label: "Removal of Foreign Objects: Jewelry, rings, hairpins, and body piercings removed (or taped if non-removable)", answer: null, remarks: "" },
        { id: "p3_makeup", label: "Removal of Foreign Objects: Nail polish, acrylic nails, and makeup removed (to ensure accurate pulse oximetry and capillary refill assessment)", answer: null, remarks: "" },
      ],
    },
    {
      title: "4. Lines, Tubes & Vascular Access",
      items: [
        { id: "p4_iv_access", label: "IV Access: Functioning wide-bore IV cannula (e.g., 18G/20G) secured; site clear of phlebitis or infiltration", answer: null, remarks: "" },
        { id: "p4_iv_fluids", label: "IV Fluids: Correct maintenance IV fluid running at prescribed rate", answer: null, remarks: "" },
        { id: "p4_drains_lines", label: "Drains & Lines: Central venous line, arterial line, NG tube, or urinary catheter secured and drainage outputs measured/recorded", answer: null, remarks: "" },
      ],
    },
    {
      title: "5. Chart & Diagnostic Clearance",
      items: [
        { id: "p5_consent", label: "Signed Consent Forms: Surgical, anesthesia, and high-risk consents verified in chart", answer: null, remarks: "" },
        { id: "p5_pac_clearance", label: "PAC (Pre-Anesthesia Clearance): Anesthesia fitness note completed and signed in medical record", answer: null, remarks: "" },
        { id: "p5_blood_availability", label: "Blood Availability: Cross-matched blood/blood products arranged with blood bank reservation slip attached", answer: null, remarks: "" },
        { id: "p5_ecg_cxr", label: "Diagnostic Reports Available: Pre-op ECG and Chest X-ray", answer: null, remarks: "" },
        { id: "p5_labs", label: "Diagnostic Reports Available: Complete blood count (CBC), coagulation profile (PT/INR, APTT), renal & liver panels", answer: null, remarks: "" },
        { id: "p5_imaging", label: "Diagnostic Reports Available: Imaging films/digital PACS access confirmed (CT, MRI, X-rays)", answer: null, remarks: "" },
        { id: "p5_special_equip", label: "Special Equipment / Implants: Specific implants, prostheses, or specialized instrumentation verified as physically available and sterile", answer: null, remarks: "" },
      ],
    },
    {
      title: "6. Ward-to-OT Handover Sign-Off",
      items: [
        { id: "p6_handover_verified", label: "Ward-to-OT Handover: Patient documentation, belongings, and clinical status verified together by Ward Nurse & OT Receiving Nurse", answer: null, remarks: "" },
      ],
    },
  ];
  const newCl: OtPreOpChecklist = {
    checklistId: `PREOP-${caseId}`,
    caseId,
    sections: defaultSections,
    handover: {
      wardNurse: { name: "Ward Nurse Priya Sharma", signature: "Verified", handoverTime: "08:15" },
      otNurse: { name: "OT Nurse Sunita Reddy", signature: "Verified", handoverTime: "08:25" },
    },
    completedBy: "OT Nurse Sunita Reddy",
    completedAt: new Date().toISOString(),
    blocked: false,
  };
  mutate((s) => { s.preOpChecklists.push(newCl); });
  return newCl;
}

export function ensureWhoChecklist(caseId: string, type: WhoChecklistType): OtWhoChecklist {
  let w = getWhoChecklist(caseId, type);
  if (w) return w;
  const c = getCaseById(caseId);
  const newW: OtWhoChecklist = {
    whoId: `WHO-NEW`,
    caseId,
    type,
    items: enrichWhoItems(type),
    signatures: [
      { name: c?.primarySurgeonName ?? "", role: "Surgeon", signedAt: null },
      { name: c?.anaesthetistName ?? "", role: "Anaesthetist", signedAt: null },
      { name: c?.scrubNurseName ?? "", role: "Nurse", signedAt: null },
    ],
    completedAt: null,
  };
  mutate((s) => { s.whoChecklists.push(newW); });
  return newW;
}

// ── Surgery Requests ──

export function getSurgeryRequests(): SurgeryRequest[] { return state.surgeryRequests; }
export function getSurgeryRequestById(requestId: string) { return state.surgeryRequests.find((r) => r.requestId === requestId); }
export function getRoomBlocks(): OtRoomBlock[] { return state.roomBlocks; }

export interface CreateSurgeryRequestInput {
  uhid: string;
  encounterId: string;
  encounterType: SurgeryRequest["encounterType"];
  patientName: string;
  age: number;
  gender: string;
  admittingDiagnosis: string;
  plannedProcedures: SurgeryRequest["plannedProcedures"];
  specialty: SurgeryRequest["specialty"];
  urgency: SurgeryRequest["urgency"];
  pathway: SurgeryRequest["pathway"];
  requestedBy: string;
  requestedByName: string;
  implantAnticipated: boolean;
  icuRequired: boolean;
  bloodRequired: boolean;
  notes: string;
}

export function createSurgeryRequest(input: CreateSurgeryRequestInput): SurgeryRequest {
  const now = new Date().toISOString();
  const req: SurgeryRequest = { requestId: `SR-${pad(state.requestSeq++)}`, ...input, status: "Submitted", caseId: null, createdAt: now, updatedAt: now };
  mutate((s) => {
    s.surgeryRequests.push(req);
    s.auditLogs.push(createAuditEntry("surgery_request", req.requestId, "ot.surgery_request.created", input.requestedBy, input.requestedByName, null, req));
  });
  return req;
}

export function updateSurgeryRequestStatus(requestId: string, status: SurgeryRequestStatus, actorName = "Coordinator") {
  mutate((s) => {
    const r = s.surgeryRequests.find((x) => x.requestId === requestId);
    if (r) { r.status = status; r.updatedAt = new Date().toISOString(); }
    s.auditLogs.push(createAuditEntry("surgery_request", requestId, "ot.case.state_changed", "coord", actorName, null, { status }));
  });
}

export function scheduleFromRequest(requestId: string, booking: BookCaseInput): OtCase | null {
  const req = getSurgeryRequestById(requestId);
  if (!req || !["Approved", "Submitted"].includes(req.status)) return null;
  const proc = req.plannedProcedures[0];
  const newCase = bookCase({ ...booking, uhid: req.uhid, patientName: req.patientName, age: req.age, gender: req.gender, admittingDiagnosis: req.admittingDiagnosis, surgeryName: proc?.name ?? booking.surgeryName, procedureCode: proc?.code ?? booking.procedureCode, specialty: req.specialty, category: req.urgency, implantRequired: req.implantAnticipated, icuPostOp: req.icuRequired, bloodPcv: req.bloodRequired ? 2 : 0, bloodFfp: req.bloodRequired ? 2 : 0 });
  mutate((s) => {
    const r = s.surgeryRequests.find((x) => x.requestId === requestId);
    if (r) { r.status = "Scheduled"; r.caseId = newCase.caseId; }
    const c = s.cases.find((x) => x.caseId === newCase.caseId);
    if (c) c.surgeryRequestId = requestId;
  });
  return newCase;
}

export function promoteWaitlistToRequest(waitlistId: string): SurgeryRequest | null {
  const entry = state.waitlist.find((w) => w.waitlistId === waitlistId);
  if (!entry) return null;
  return createSurgeryRequest({ uhid: entry.uhid, encounterId: `WL-${waitlistId}`, encounterType: "OPD", patientName: entry.patientName, age: 0, gender: "Unknown", admittingDiagnosis: entry.surgeryName, plannedProcedures: [{ name: entry.surgeryName, code: "AUTO" }], specialty: entry.specialty, urgency: entry.category, pathway: "elective", requestedBy: "COORD", requestedByName: "OT Coordinator", implantAnticipated: false, icuRequired: false, bloodRequired: false, notes: `Promoted from waitlist` });
}

export function cancelCase(caseId: string, reason: string, cancelledBy: string) {
  mutate((s) => {
    const c = s.cases.find((x) => x.caseId === caseId);
    if (c) { c.status = "Cancelled"; c.lifecycleState = "Cancelled"; s.cancellationLogs.push({ cancellationId: `CAN-${s.cancellationLogs.length + 1}`, caseId, reason, cancelledBy, cancelledAt: new Date().toISOString(), stageAtCancellation: c.phase }); }
  });
}

export function logDelay(caseId: string, reason: string, category: string, loggedBy: string, durationMins: number) {
  mutate((s) => {
    s.delayLogs.push({ delayId: `DLY-${s.delayLogs.length + 1}`, caseId, reason, category, loggedBy, loggedAt: new Date().toISOString(), durationMins });
    const c = s.cases.find((x) => x.caseId === caseId);
    if (c) { c.status = "Delayed"; c.delayReason = reason; c.lifecycleState = "Delayed"; }
  });
}

export function rescheduleCase(caseId: string, surgeryDate: string, startTime: string, roomId: string) {
  const c = getCaseById(caseId);
  if (!c) return { ok: false, error: "Case not found" };
  const endTime = addMins(startTime, c.estimatedDurationMins);
  if (getConflicts(roomId, surgeryDate, startTime, endTime, caseId).length) return { ok: false, error: "Room conflict" };
  mutate((s) => {
    const x = s.cases.find((y) => y.caseId === caseId);
    if (x) { x.surgeryDate = surgeryDate; x.startTime = startTime; x.endTime = endTime; x.roomId = roomId; x.roomName = s.rooms.find((r) => r.roomId === roomId)?.name ?? roomId; }
  });
  return { ok: true };
}

export function getPreOpAssessment(caseId: string) { return state.preOpAssessments.find((a) => a.caseId === caseId); }
export function getAnaesthesiaClearance(caseId: string) { return state.anaesthesiaClearances.find((a) => a.caseId === caseId); }
export function getConsents(caseId: string) { return state.consents.filter((c) => c.caseId === caseId); }

export function savePreOpAssessment(caseId: string, data: Omit<PreOpAssessment, "assessmentId" | "caseId">) {
  mutate((s) => {
    const rec = { assessmentId: `POA-${s.preOpAssessments.length + 1}`, caseId, ...data };
    const idx = s.preOpAssessments.findIndex((a) => a.caseId === caseId);
    if (idx >= 0) s.preOpAssessments[idx] = rec; else s.preOpAssessments.push(rec);
    const c = s.cases.find((x) => x.caseId === caseId);
    if (c && data.status === "Ready") { c.progress.preOpReady = true; if (c.lifecycleState === "PreOpPending") c.lifecycleState = "PreOpReady"; }
  });
}

export function saveAnaesthesiaAssessment(caseId: string, data: Omit<AnaesthesiaAssessment, "assessmentId" | "caseId">) {
  mutate((s) => {
    const rec = { assessmentId: `ANA-A-${s.anaesthesiaAssessments.length + 1}`, caseId, ...data };
    const idx = s.anaesthesiaAssessments.findIndex((a) => a.caseId === caseId);
    if (idx >= 0) s.anaesthesiaAssessments[idx] = rec; else s.anaesthesiaAssessments.push(rec);
  });
}

export function saveAnaesthesiaClearance(caseId: string, data: Omit<AnaesthesiaClearance, "clearanceId" | "caseId">) {
  mutate((s) => {
    const rec = { clearanceId: `CLR-${s.anaesthesiaClearances.length + 1}`, caseId, ...data };
    const idx = s.anaesthesiaClearances.findIndex((a) => a.caseId === caseId);
    if (idx >= 0) s.anaesthesiaClearances[idx] = rec; else s.anaesthesiaClearances.push(rec);
    const c = s.cases.find((x) => x.caseId === caseId);
    if (c) { c.progress.anaesthesiaClearance = data.status === "Cleared" || data.status === "Conditional"; c.progress.pacDone = data.status !== "Pending"; }
  });
}

export function saveConsent(caseId: string, data: Omit<SurgeryConsent, "consentId" | "caseId" | "version">) {
  mutate((s) => {
    const existing = s.consents.filter((c) => c.caseId === caseId && c.consentType === data.consentType);
    s.consents.push({ consentId: `CON-${s.consents.length + 1}`, caseId, version: existing.length + 1, ...data });
    const c = s.cases.find((x) => x.caseId === caseId);
    if (c && data.consentType === "Surgical") c.progress.consentSigned = true;
  });
}

export function getReadinessBlockers(caseId: string): string[] {
  const blockers: string[] = [];
  const c = getCaseById(caseId);
  if (!c) return blockers;
  if (!c.progress.consentSigned) blockers.push("Surgical consent missing");
  if (!c.progress.pacDone) blockers.push("Anaesthesia clearance pending");
  if (!c.progress.npoConfirmed) blockers.push("Pre-op checklist incomplete");
  if (getPreOpChecklist(caseId)?.blocked) blockers.push("Pre-op checklist blocked");
  if (getAnaesthesiaClearance(caseId)?.status === "NotFit") blockers.push("Patient not fit for anaesthesia");
  return blockers;
}

export function getTransports(caseId?: string) { return caseId ? state.transports.filter((t) => t.caseId === caseId) : state.transports; }

export function createTransport(caseId: string, fromLocation: string, toLocation: string, requestedBy: string) {
  const t: PatientTransportRequest = { transportId: `TR-${state.transports.length + 1}`, caseId, fromLocation, toLocation, status: "Requested", requestedBy, requestedAt: new Date().toISOString(), startedAt: null, arrivedAt: null, completedAt: null, delayReason: null };
  mutate((s) => { s.transports.push(t); });
  return t;
}

export function updateTransportStatus(transportId: string, status: PatientTransportRequest["status"], delayReason?: string) {
  mutate((s) => {
    const t = s.transports.find((x) => x.transportId === transportId);
    if (!t) return;
    t.status = status;
    const now = new Date().toISOString();
    if (status === "InTransit") t.startedAt = now;
    if (status === "Arrived") { t.arrivedAt = now; const c = s.cases.find((x) => x.caseId === t.caseId); if (c?.lifecycleState === "PreOpReady") c.lifecycleState = "CheckedIn"; }
    if (status === "Completed") t.completedAt = now;
    if (delayReason) t.delayReason = delayReason;
    const c = s.cases.find((x) => x.caseId === t.caseId || (x as any)._id === t.caseId);
    if (c) {
      if (!c.progress) c.progress = { pacDone: false, consentSigned: false, npoConfirmed: false, imagingReady: false, anaesthesiaClearance: false, preOpReady: false };
      c.progress.transportDone = status === "Completed" || status === "Arrived";
    }
  });
}

export function getIntraOpEvents(caseId: string) { return state.intraOpEvents.filter((e) => e.caseId === caseId); }
export function getCountLogs(caseId: string) { return state.countLogs.filter((c) => c.caseId === caseId); }
export function getSpecimens(caseId: string) { return state.specimens.filter((s) => s.caseId === caseId); }
export function getConsumables(caseId: string) { return state.consumables.filter((c) => c.caseId === caseId); }

export function logIntraOpEvent(caseId: string, eventType: OtIntraOpEvent["eventType"], description: string, recordedBy: string) {
  if (eventType === "incision" && !getWhoChecklist(caseId, "TimeOut")?.completedAt) return { ok: false as const, error: "Time Out must be completed before incision" };
  mutate((s) => {
    s.intraOpEvents.push({ eventId: `EVT-${s.intraOpEvents.length + 1}`, caseId, eventType, description, recordedBy, recordedAt: new Date().toISOString() });
    const c = s.cases.find((x) => x.caseId === caseId);
    if (c && eventType === "incision") { c.lifecycleState = "Incision"; c.status = "In OT"; c.phase = "Surgery"; }
    if (c && eventType === "closure") c.lifecycleState = "Closing";
  });
  return { ok: true as const };
}

export function recordCount(caseId: string, data: Omit<OtCountLog, "countId" | "caseId" | "recordedAt">) {
  mutate((s) => {
    s.countLogs.push({ countId: `CNT-${s.countLogs.length + 1}`, caseId, ...data, recordedAt: new Date().toISOString() });
    if (data.status === "Mismatch") s.incidents.push({ incidentId: `INC-${s.incidents.length + 1}`, caseId, category: "Count mismatch", severity: "High", description: "Count mismatch logged", loggedBy: data.recordedBy, loggedAt: new Date().toISOString(), reviewedBy: null, reviewedAt: null, blocksClosure: true, capaTaskId: null });
  });
}

export function overrideCountMismatch(caseId: string, reason: string, approvedBy: string) {
  mutate((s) => {
    s.countLogs.filter((c) => c.caseId === caseId && c.status === "Mismatch").forEach((c) => { c.status = "OverrideApproved"; c.overrideReason = reason; c.overrideApprovedBy = approvedBy; });
    s.incidents.filter((i) => i.caseId === caseId && i.category === "Count mismatch").forEach((i) => { i.reviewedBy = approvedBy; i.reviewedAt = new Date().toISOString(); i.blocksClosure = false; });
  });
}

export function addSpecimen(caseId: string, label: string, containerType: string, collectedBy: string) {
  mutate((s) => { s.specimens.push({ specimenId: `SPEC-${s.specimens.length + 1}`, caseId, label, containerType, collectedBy, collectedAt: new Date().toISOString(), status: "Collected", dispatchedAt: null, pathologyAckAt: null }); });
}

export function dispatchSpecimen(specimenId: string) {
  const spec = state.specimens.find((s) => s.specimenId === specimenId);
  if (!spec) return;
  const posting = dispatchSpecimenToPathology(specimenId, spec.caseId);
  mutate((s) => { const sp = s.specimens.find((x) => x.specimenId === specimenId); if (sp) { sp.status = "Dispatched"; sp.dispatchedAt = new Date().toISOString(); } s.integrationPostings.push(posting); });
}

export function addConsumable(caseId: string, itemName: string, itemCode: string, qty: number, batchNo: string, recordedBy: string) {
  mutate((s) => { s.consumables.push({ usageId: `CONS-${s.consumables.length + 1}`, caseId, itemName, itemCode, qty, batchNo, recordedBy, recordedAt: new Date().toISOString(), postedToInventory: false }); });
}

export function linkCssdTray(trayId: string, caseId: string) {
  const tray = state.instruments.find((t) => t.trayId === trayId);
  if (!tray) return null;
  const link = linkCssdTrayToCase(trayId, caseId, tray.cssdCycleId ?? `CYCLE-${trayId}`);
  mutate((s) => { s.cssdLinks.push(link); });
  return link;
}

export function getOperativeNote(caseId: string) { return state.operativeNotes.find((n) => n.caseId === caseId); }
export function getAuditLogs(entityId?: string) { return entityId ? state.auditLogs.filter((a) => a.entityId === entityId) : state.auditLogs; }
export function getIncidents(caseId?: string) { return caseId ? state.incidents.filter((i) => i.caseId === caseId) : state.incidents; }

export async function generateOperativeNote(caseId: string, dictatedText: string, inputMode: "text" | "voice", createdBy: string, templateCode?: string) {
  const c = getCaseById(caseId);
  if (!c) return { ok: false as const, error: "Case not found" };
  const { sections, flags } = await generateOtNoteDraft({ case: c, dictatedText, inputMode, templateCode, whoChecklists: state.whoChecklists.filter((w) => w.caseId === caseId), anaesthesiaRecord: getAnaesthesiaRecord(caseId), implants: getImplantLogs(caseId), specimens: getSpecimens(caseId), counts: getCountLogs(caseId) });
  const version: OtNoteVersion = { versionId: `NV-${Date.now()}`, noteId: "", version: 1, sections, dictatedText, inputMode, aiGenerated: true, aiModel: "mock-ot-note-v2", createdBy, createdAt: new Date().toISOString() };
  mutate((s) => {
    let note = s.operativeNotes.find((n) => n.caseId === caseId);
    if (note) { version.version = note.currentVersion + 1; version.noteId = note.noteId; note.versions.push(version); note.currentVersion = version.version; note.status = "draft"; }
    else { version.noteId = `ON-${s.operativeNotes.length + 1}`; s.operativeNotes.push({ noteId: version.noteId, caseId, status: "draft", currentVersion: 1, versions: [version], finalizedBy: null, finalizedAt: null }); }
    s.auditLogs.push(createAuditEntry("ot_note", caseId, "ot.note.ai_generated", createdBy, createdBy, null, { version: version.version }));
  });
  return { ok: true as const, sections, flags };
}

export function updateOperativeNoteSections(caseId: string, sections: OtNoteSections) {
  mutate((s) => { const note = s.operativeNotes.find((n) => n.caseId === caseId); if (!note || note.status === "finalized") return; const v = note.versions.find((x) => x.version === note.currentVersion); if (v) v.sections = sections; });
}

export function updateOperativeNoteDictation(caseId: string, dictatedText: string) {
  mutate((s) => {
    const note = s.operativeNotes.find((n) => n.caseId === caseId);
    if (!note || note.status === "finalized") return;
    const v = note.versions.find((x) => x.version === note.currentVersion);
    if (v) v.dictatedText = dictatedText;
  });
}

export function createManualOperativeNote(caseId: string, createdBy: string) {
  const c = getCaseById(caseId);
  if (!c) return { ok: false as const, error: "Case not found" };
  const existing = getOperativeNote(caseId);
  if (existing) {
    let sections = existing.versions.find((x) => x.version === existing.currentVersion)?.sections;
    mutate((s) => {
      const note = s.operativeNotes.find((n) => n.caseId === caseId);
      const v = note?.versions.find((x) => x.version === note.currentVersion);
      if (!v) return;
      if (!v.sections) v.sections = buildManualNoteSections(c);
      v.aiGenerated = false;
      sections = v.sections;
    });
    if (!sections) return { ok: false as const, error: "Note version missing" };
    return { ok: true as const, sections };
  }
  const sections = buildManualNoteSections(c);
  const version: OtNoteVersion = {
    versionId: `NV-${Date.now()}`,
    noteId: "",
    version: 1,
    sections,
    dictatedText: "",
    inputMode: "text",
    aiGenerated: false,
    createdBy,
    createdAt: new Date().toISOString(),
  };
  mutate((s) => {
    version.noteId = `ON-${s.operativeNotes.length + 1}`;
    s.operativeNotes.push({
      noteId: version.noteId,
      caseId,
      status: "draft",
      currentVersion: 1,
      versions: [version],
      finalizedBy: null,
      finalizedAt: null,
    });
    s.auditLogs.push(createAuditEntry("ot_note", caseId, "ot.note.manual_started", createdBy, createdBy, null, { version: 1 }));
  });
  return { ok: true as const, sections };
}

/** Switch manual ↔ AI anytime on the current draft (preserves sections & dictation). */
export function switchOperativeNoteMode(caseId: string, mode: "manual" | "ai", createdBy: string) {
  const c = getCaseById(caseId);
  if (!c) return { ok: false as const, error: "Case not found" };
  const note = getOperativeNote(caseId);
  if (note?.status === "finalized") return { ok: false as const, error: "Note is finalized" };

  if (!note) {
    if (mode === "manual") {
      const created = createManualOperativeNote(caseId, createdBy);
      return created.ok ? { ok: true as const, sections: created.sections } : created;
    }
    return { ok: true as const, sections: undefined };
  }

  mutate((s) => {
    const n = s.operativeNotes.find((x) => x.caseId === caseId);
    if (!n) return;
    const v = n.versions.find((x) => x.version === n.currentVersion);
    if (!v) return;
    v.aiGenerated = mode === "ai";
    if (!v.sections) v.sections = buildManualNoteSections(c);
  });

  const v = getOperativeNote(caseId)?.versions.find((x) => x.version === note.currentVersion);
  return { ok: true as const, sections: v?.sections };
}

export function finalizeOperativeNote(caseId: string, finalizedBy: string) {
  if (!getWhoChecklist(caseId, "SignOut")?.completedAt) return { ok: false, error: "Sign Out not complete" };
  if (state.countLogs.some((c) => c.caseId === caseId && c.status === "Mismatch")) return { ok: false, error: "Count mismatch unresolved" };
  mutate((s) => {
    const note = s.operativeNotes.find((n) => n.caseId === caseId);
    if (!note) return;
    note.status = "finalized"; note.finalizedBy = finalizedBy; note.finalizedAt = new Date().toISOString();
    const v = note.versions[note.versions.length - 1];
    const c = s.cases.find((x) => x.caseId === caseId);
    s.integrationPostings.push(archiveNoteToMrd(caseId, noteToPlainText(v.sections, {
      patientName: c?.patientName,
      uhid: c?.uhid,
      date: c?.surgeryDate,
      surgeon: c?.primarySurgeonName,
      originalDictation: v.dictatedText,
      includeOriginalDictation: v.aiGenerated && Boolean(v.dictatedText?.trim()),
      inputMode: v.inputMode,
      aiGenerated: v.aiGenerated,
    })));
    if (c) c.lifecycleState = "DocumentationPending";
  });
  return { ok: true };
}

export function createPacuHandover(caseId: string, fromName: string, toName: string, notes: string) {
  mutate((s) => {
    s.pacuHandovers.push({ handoverId: `PH-${s.pacuHandovers.length + 1}`, caseId, fromRole: "Anaesthetist", fromName, toRole: "PACU Nurse", toName, handoverNotes: notes, accepted: null, acceptedAt: null, rejectionReason: null, handedOverAt: new Date().toISOString() });
    const c = s.cases.find((x) => x.caseId === caseId); if (c) { c.lifecycleState = "PacuAdmitted"; c.status = "In Recovery"; c.phase = "Recovery"; }
  });
}

export function acceptPacuHandover(handoverId: string, accepted: boolean, rejectionReason?: string) {
  mutate((s) => { const h = s.pacuHandovers.find((x) => x.handoverId === handoverId); if (h) { h.accepted = accepted; h.acceptedAt = new Date().toISOString(); h.rejectionReason = rejectionReason ?? null; } });
}

export function createIcuTransfer(caseId: string, destination: IcuTransfer["destination"], bedId: string, notes: string) {
  mutate((s) => { s.icuTransfers.push({ transferId: `ICU-${s.icuTransfers.length + 1}`, caseId, destination, bedId, handoverNotes: notes, acceptedBy: null, acceptedAt: null, transferredAt: new Date().toISOString() }); const c = s.cases.find((x) => x.caseId === caseId); if (c) c.lifecycleState = "Transferred"; });
}

export function savePostOpInstructions(caseId: string, data: Omit<PostOpInstruction, "instructionId" | "caseId">) {
  mutate((s) => { const rec = { instructionId: `POI-${s.postOpInstructions.length + 1}`, caseId, ...data }; const idx = s.postOpInstructions.findIndex((p) => p.caseId === caseId); if (idx >= 0) s.postOpInstructions[idx] = rec; else s.postOpInstructions.push(rec); });
}

export function addRecoveryVital(caseId: string, vital: OtRecoveryRecord["vitals"][0]) {
  mutate((s) => {
    let rec = s.recoveryRecords.find((r) => r.caseId === caseId);
    if (!rec) rec = { recoveryId: `REC-${s.recoveryRecords.length + 1}`, caseId, admissionTime: new Date().toISOString(), aldreteScores: [], vitals: [], painScores: [], nauseaVomiting: false, oxygenRequirement: "", drainOutputMl: 0, urineOutputMl: 0, dischargeCriteria: [], disposition: "In PACU" };
    rec.vitals.push(vital);
    const idx = s.recoveryRecords.findIndex((r) => r.caseId === caseId);
    if (idx >= 0) s.recoveryRecords[idx] = rec; else s.recoveryRecords.push(rec);
  });
}

export function addAldreteScore(caseId: string, score: number) {
  mutate((s) => { const rec = s.recoveryRecords.find((r) => r.caseId === caseId); if (!rec) return; rec.aldreteScores.push({ time: new Date().toISOString(), score }); if (score >= 9) { const c = s.cases.find((x) => x.caseId === caseId); if (c) c.lifecycleState = "PacuReady"; } });
}

export function addPainScore(caseId: string, nrs: number) {
  mutate((s) => { const rec = s.recoveryRecords.find((r) => r.caseId === caseId); if (rec) rec.painScores.push({ time: new Date().toISOString(), nrs }); });
}

export function postChargesToBillingModule(caseId: string) {
  const c = getCaseById(caseId); const ch = getCharges(caseId);
  if (!c || !ch) return { ok: false, error: "No charges" };
  const total = ch.lines.reduce((s, l) => s + (l.waived ? 0 : l.amount), 0);
  const result = postOtChargesToBilling(caseId, total, c.uhid);
  mutate((s) => { const charge = s.charges.find((x) => x.caseId === caseId); if (charge) { charge.status = "Posted"; charge.postedToBillingAt = new Date().toISOString(); charge.billingReference = result.reference; } s.integrationPostings.push({ postingId: `POST-BILL-${caseId}`, caseId, module: "billing", status: "posted", reference: result.reference, payload: JSON.stringify({ total }), postedAt: new Date().toISOString(), error: null }); const cs = s.cases.find((x) => x.caseId === caseId); if (cs) cs.lifecycleState = "Closed"; });
  return { ok: true, reference: result.reference, message: result.message };
}

export function postConsumablesToStore(caseId: string) {
  const items = getConsumables(caseId).filter((c) => !c.postedToInventory);
  const result = postConsumablesToInventory(caseId, items.map((i) => ({ itemCode: i.itemCode, qty: i.qty })));
  mutate((s) => { s.consumables.filter((c) => c.caseId === caseId).forEach((c) => { c.postedToInventory = true; }); s.integrationPostings.push({ postingId: `POST-INV-${caseId}`, caseId, module: "inventory", status: "posted", reference: result.reference, payload: JSON.stringify(items), postedAt: new Date().toISOString(), error: null }); });
  return result;
}

export function requestBloodForCase(caseId: string) {
  const c = getCaseById(caseId); if (!c) return null;
  const posting = requestBloodReservation(caseId, { pcv: c.bloodPcv, ffp: c.bloodFfp });
  mutate((s) => { s.integrationPostings.push(posting); });
  return posting;
}

export function raiseIncident(caseId: string, category: string, severity: IncidentLog["severity"], description: string, loggedBy: string, blocksClosure = false) {
  mutate((s) => { s.incidents.push({ incidentId: `INC-${s.incidents.length + 1}`, caseId, category, severity, description, loggedBy, loggedAt: new Date().toISOString(), reviewedBy: null, reviewedAt: null, blocksClosure, capaTaskId: blocksClosure ? `CAPA-${s.tasks.length + 1}` : null }); });
}

export function getCaseClosureBlockers(caseId: string): string[] {
  const c = getCaseById(caseId);
  if (c?.status === "Completed" || c?.progress?.closureDone) return [];

  const blockers: string[] = [];
  if (!getWhoChecklist(caseId, "SignOut")?.completedAt) blockers.push("Sign Out incomplete");
  if (state.countLogs.some((c) => c.caseId === caseId && c.status === "Mismatch")) blockers.push("Count mismatch");
  if (state.incidents.some((i) => i.caseId === caseId && i.blocksClosure && !i.reviewedAt)) blockers.push("Unresolved incident");
  const note = getOperativeNote(caseId); if (!note || note.status !== "finalized") blockers.push("Operative note not finalized");
  const ch = getCharges(caseId); if (!ch || ch.status !== "Posted") blockers.push("Billing not posted");
  return blockers;
}

export function closeCase(caseId: string, actorName: string) {
  const blockers = getCaseClosureBlockers(caseId);
  if (blockers.length) return { ok: false as const, blockers };
  mutate((s) => { const c = s.cases.find((x) => x.caseId === caseId); if (c) { c.lifecycleState = "Closed"; c.status = "Completed"; c.phase = "Completed"; } });
  return { ok: true as const };
}

export function getDayBoard(date: string): OtDayBoardCase[] {
  return getCasesForDate(date).map((c) => ({ case: c, readinessBlockers: getReadinessBlockers(c.caseId), transportStatus: state.transports.find((t) => t.caseId === c.caseId)?.status ?? null, cssdReady: state.cssdLinks.some((l) => l.caseId === c.caseId) || !c.implantRequired, noteStatus: getOperativeNote(c.caseId)?.status ?? null }));
}

export interface OtCaseBoardDetail {
  case: import("@/types/ot").OtCase;
  readinessBlockers: string[];
  closureBlockers: string[];
  transportStatus: string | null;
  cssdReady: boolean;
  noteStatus: string | null;
  whoSignInComplete: boolean;
  whoTimeOutComplete: boolean;
  whoSignOutComplete: boolean;
  countMismatch: boolean;
  specimenCount: number;
  incidentCount: number;
  chargeStatus: string | null;
  preOpComplete: boolean;
  consentComplete: boolean;
  anaesthesiaClearance: string | null;
}

export function getCaseBoardDetails(date?: string): OtCaseBoardDetail[] {
  const cases = date ? getCasesForDate(date) : getTodayCases();
  return cases.map((c) => buildCaseBoardDetail(c));
}

export function getCaseBoardDetail(caseId: string): OtCaseBoardDetail | undefined {
  const c = getCaseById(caseId);
  return c ? buildCaseBoardDetail(c) : undefined;
}

function buildCaseBoardDetail(c: OtCase): OtCaseBoardDetail {
  const counts = getCountLogs(c.caseId);
  const clearance = getAnaesthesiaClearance(c.caseId);
  return {
    case: c,
    readinessBlockers: getReadinessBlockers(c.caseId),
    closureBlockers: getCaseClosureBlockers(c.caseId),
    transportStatus: state.transports.find((t) => t.caseId === c.caseId)?.status ?? null,
    cssdReady: state.cssdLinks.some((l) => l.caseId === c.caseId) || !c.implantRequired,
    noteStatus: getOperativeNote(c.caseId)?.status ?? null,
    whoSignInComplete: !!getWhoChecklist(c.caseId, "SignIn")?.completedAt,
    whoTimeOutComplete: !!getWhoChecklist(c.caseId, "TimeOut")?.completedAt,
    whoSignOutComplete: !!getWhoChecklist(c.caseId, "SignOut")?.completedAt,
    countMismatch: counts.some((x) => x.status === "Mismatch"),
    specimenCount: getSpecimens(c.caseId).length,
    incidentCount: getIncidents(c.caseId).length,
    chargeStatus: getCharges(c.caseId)?.status ?? null,
    preOpComplete: !!c.progress.preOpReady,
    consentComplete: !!c.progress.consentSigned,
    anaesthesiaClearance: clearance?.status ?? null,
  };
}

export function getExtendedAnalytics(): OtAnalytics {
  const base = getAnalytics();
  const today = new Date().toISOString().slice(0, 10);
  const todayCases = getCasesForDate(today);
  const firstCases = state.rooms.map((r) => todayCases.filter((c) => c.roomId === r.roomId).sort((a, b) => a.startTime.localeCompare(b.startTime))[0]).filter(Boolean) as import("@/types/ot").OtCase[];
  const onTime = firstCases.filter((c) => c.status !== "Delayed").length;
  const kpis: OtAnalyticsKpi = { otUtilizationPercent: Math.round(base.roomUtilization.reduce((s, r) => s + r.percent, 0) / Math.max(1, base.roomUtilization.length)), roomUtilizationPercent: Math.round(base.roomUtilization.reduce((s, r) => s + r.percent, 0) / Math.max(1, base.roomUtilization.length)), firstCaseOnTimePercent: firstCases.length ? Math.round((onTime / firstCases.length) * 100) : 100, avgTurnoverMins: 52, cancellationRate: base.cancellationRate, delayRate: Math.round((todayCases.filter((c) => c.status === "Delayed").length / Math.max(1, todayCases.length)) * 100), overrunPercent: 18, avgPacuTransferMins: 12, documentationSlaPercent: Math.round((state.operativeNotes.filter((n) => n.status === "finalized").length / Math.max(1, state.cases.filter((c) => c.status === "Completed").length || 1)) * 100) };
  return { ...base, kpis, pendingPreOp: state.cases.filter((c) => !c.progress.preOpReady && c.status !== "Cancelled").length, pendingAnaesthesia: state.cases.filter((c) => !c.progress.anaesthesiaClearance && c.status !== "Cancelled").length, pendingOpNotes: state.cases.filter((c) => ["Completed", "In Recovery"].includes(c.status)).filter((c) => getOperativeNote(c.caseId)?.status !== "finalized").length, pendingBilling: state.charges.filter((c) => c.status !== "Posted").length, countMismatches: state.countLogs.filter((c) => c.status === "Mismatch").length, specimenPending: state.specimens.filter((s) => s.status === "Collected").length };
}

export function addRoomBlock(block: Omit<OtRoomBlock, "blockId">) {
  mutate((s) => { s.roomBlocks.push({ blockId: `BLK-${s.roomBlocks.length + 1}`, ...block }); });
}

export function transitionCaseLifecycle(caseId: string, to: OtCaseLifecycleState, actorName: string) {
  const c = getCaseById(caseId); if (!c) return { ok: false, error: "Case not found" };
  const from = c.lifecycleState ?? "PreOpPending";
  if (!canTransition(from, to)) return { ok: false, error: `Invalid transition ${from} → ${to}` };
  mutate((s) => { const x = s.cases.find((y) => y.caseId === caseId); if (x) { x.lifecycleState = to; x.status = lifecycleToStatus(to); x.phase = lifecycleToPhase(to); } });
  return { ok: true };
}

export function getStoreSnapshot() { return JSON.parse(JSON.stringify(state)); }

export function getTasks(caseId?: string) { return caseId ? state.tasks.filter((t) => t.caseId === caseId) : state.tasks; }
export function getNotifications(role?: string) { return role ? state.notifications.filter((n) => n.targetRole === role || n.targetRole === "All") : state.notifications; }
export function getIntegrationPostings(caseId?: string) { return caseId ? state.integrationPostings.filter((p) => p.caseId === caseId) : state.integrationPostings; }
export function getPostOpInstructions(caseId: string) { return state.postOpInstructions.find((p) => p.caseId === caseId); }
export function getPacuHandovers(caseId: string) { return state.pacuHandovers.filter((h) => h.caseId === caseId); }
export function getIcuTransfers(caseId: string) { return state.icuTransfers.filter((t) => t.caseId === caseId); }
export function getDelayLogs(caseId?: string) { return caseId ? state.delayLogs.filter((d) => d.caseId === caseId) : state.delayLogs; }
export function getCancellationLogs() { return state.cancellationLogs; }
export function getAnaesthesiaAssessment(caseId: string) { return state.anaesthesiaAssessments.find((a) => a.caseId === caseId); }
