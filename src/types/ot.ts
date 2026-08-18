export type OtRole =
  | "OT Coordinator"
  | "Surgeon"
  | "Assistant Surgeon"
  | "Anaesthetist"
  | "Anaesthesia Technician"
  | "OT Nurse"
  | "Scrub Nurse"
  | "Circulating Nurse"
  | "PACU Nurse"
  | "ICU Nurse"
  | "Ward Nurse"
  | "OT Technician"
  | "Implant Coordinator"
  | "Billing User"
  | "Store User"
  | "CSSD User"
  | "Blood Bank User"
  | "Pathology User"
  | "OT Manager"
  | "Admin";

export type OtCaseStatus =
  | "Scheduled"
  | "Waiting"
  | "Prep in Progress"
  | "In OT"
  | "Closing"
  | "In Recovery"
  | "Completed"
  | "Delayed"
  | "Cancelled"
  | "Emergency";

export type OtCaseLifecycleState =
  | "Requested"
  | "PreOpPending"
  | "PreOpReady"
  | "CheckedIn"
  | "SignInComplete"
  | "InductionStarted"
  | "TimeOutComplete"
  | "Incision"
  | "Closing"
  | "SignOutComplete"
  | "PacuAdmitted"
  | "PacuReady"
  | "Transferred"
  | "DocumentationPending"
  | "BillingPending"
  | "Closed"
  | "Delayed"
  | "Cancelled"
  | "EmergencyFastTrack";

export type OtPhase =
  | "Pre-op"
  | "Sign In"
  | "Time Out"
  | "Surgery"
  | "Sign Out"
  | "Recovery"
  | "Completed";

export type SurgerySpecialty =
  | "General Surgery"
  | "Orthopaedics"
  | "Cardiothoracic"
  | "Obstetrics/Gynae"
  | "Neurosurgery"
  | "Urology"
  | "Emergency";

export type SurgeryCategory = "Elective" | "Urgent" | "Emergency";
export type SurgeryType = "Major" | "Minor" | "Day Surgery" | "Laparoscopic" | "Robotic";
export type SurgeryPathway = "elective" | "emergency" | "daycare" | "ipd" | "er";
export type AnaesthesiaType = "General" | "Spinal" | "Epidural" | "Local" | "Regional" | "MAC";
export type OtRoomStatus = "Available" | "Occupied" | "Turnover" | "Closed" | "Maintenance";
export type ChecklistAnswer = "Yes" | "No" | "NA" | null;
export type WhoChecklistType = "SignIn" | "TimeOut" | "SignOut";
export type ChargeStatus = "Draft" | "Reviewed" | "Posted";
export type InstrumentSterility = "Sterile" | "Expired" | "Processing" | "Issued" | "Returned" | "Contaminated";

export type SurgeryRequestStatus =
  | "Draft"
  | "Submitted"
  | "UnderReview"
  | "Approved"
  | "Rejected"
  | "OnHold"
  | "Scheduled"
  | "Completed"
  | "Cancelled";

export type PreOpReadinessStatus = "NotStarted" | "InProgress" | "Ready" | "Blocked";
export type AnaesthesiaClearanceStatus = "Pending" | "Cleared" | "Conditional" | "NotFit";
export type OtCountStatus = "Balanced" | "Mismatch" | "OverrideApproved" | "Pending";
export type SpecimenStatus = "Collected" | "Labeled" | "Dispatched" | "Received" | "Mismatch";
export type TransportStatus = "Requested" | "InTransit" | "Arrived" | "Accepted" | "Rejected" | "Completed";
export type IncidentSeverity = "Critical" | "High" | "Medium" | "Low";
export type OtNoteStatus = "not_started" | "draft" | "under_review" | "finalized";
export type OtAuditAction =
  | "ot.surgery_request.created"
  | "ot.booking.confirmed"
  | "ot.checklist.sign_in.completed"
  | "ot.checklist.time_out.completed"
  | "ot.checklist.sign_out.completed"
  | "ot.checklist.override"
  | "ot.induction.started"
  | "ot.incision.logged"
  | "ot.implant.logged"
  | "ot.count.mismatch"
  | "ot.note.ai_generated"
  | "ot.note.manual_started"
  | "ot.note.finalized"
  | "ot.pacu.admitted"
  | "ot.case.closed"
  | "ot.billing.posted"
  | "ot.case.state_changed"
  | "ot.case.cancelled"
  | "ot.incident.raised";

export type OtCapability =
  | "ot:request:create"
  | "ot:booking:manage"
  | "ot:who:sign_in"
  | "ot:who:time_out"
  | "ot:who:sign_out"
  | "ot:note:generate"
  | "ot:note:finalize"
  | "ot:note:reopen"
  | "ot:count:override"
  | "ot:checklist:override"
  | "ot:billing:post"
  | "ot:audit:export";

export interface OtRoom {
  roomId: string;
  name: string;
  status: OtRoomStatus;
  currentCaseId: string | null;
  specialty?: string | null;
}

export interface OtRoomBlock {
  blockId: string;
  roomId: string;
  surgeonId: string;
  surgeonName: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  notes: string;
}

export interface OtSurgeon {
  surgeonId: string;
  name: string;
  specialty: SurgerySpecialty;
  available: boolean;
}

export interface OtAnaesthetist {
  anaesthetistId: string;
  name: string;
  shift: "Morning" | "Afternoon" | "Night";
  available: boolean;
}

export interface OtNurse {
  nurseId: string;
  name: string;
  role: "Scrub" | "Circulating" | "Recovery" | "PACU" | "Ward";
  available: boolean;
}

export interface OtCaseProgress {
  pacDone?: boolean;
  consentSigned?: boolean;
  npoConfirmed?: boolean;
  imagingReady?: boolean;
  anaesthesiaClearance?: boolean;
  preOpReady?: boolean;
  [key: string]: any;
}

export interface OtCase {
  caseId: string;
  surgeryRequestId?: string | null;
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
  specialty: SurgerySpecialty;
  category: SurgeryCategory;
  surgeryType: SurgeryType;
  pathway?: SurgeryPathway;
  lifecycleState?: OtCaseLifecycleState;
  estimatedDurationMins: number;
  roomId: string;
  roomName: string;
  surgeryDate: string;
  startTime: string;
  endTime: string;
  actualStartTime?: string | null;
  actualEndTime?: string | null;
  primarySurgeonId: string;
  primarySurgeonName: string;
  assistantSurgeonName: string | null;
  anaesthetistId: string;
  anaesthetistName: string;
  anaesthesiaType: AnaesthesiaType;
  scrubNurseId: string;
  scrubNurseName: string;
  circulatingNurseId: string;
  circulatingNurseName: string;
  otTechnicianName: string | null;
  status: OtCaseStatus;
  phase: OtPhase;
  equipment: string[];
  implantRequired: boolean;
  implantType: string | null;
  bloodPcv: number;
  bloodFfp: number;
  bloodPlatelets: number;
  bloodWhole: number;
  icuPostOp: boolean;
  relevantHistory: string;
  progress: OtCaseProgress;
  isWaitlist: boolean;
  delayReason: string | null;
  laterality?: string | null;
  incisionTime?: string;
  surgeryEndTime?: string;
  anaesthesiaEndTime?: string;
  intraOpTimingsHistory?: any[];
  closureHistory?: any[];
}

export interface SurgeryRequest {
  _id?: string;
  requestId: string;
  uhid: string;
  encounterId: string;
  encounterType: "OPD" | "IPD" | "ER";
  patientName: string;
  age: number;
  gender: string;
  admittingDiagnosis: string;
  plannedProcedures: { name: string; code: string; laterality?: string }[];
  specialty: SurgerySpecialty;
  urgency: SurgeryCategory;
  pathway: SurgeryPathway;
  status: SurgeryRequestStatus;
  requestedBy: string;
  requestedByName: string;
  implantAnticipated: boolean;
  icuRequired: boolean;
  bloodRequired: boolean;
  notes: string;
  caseId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  answer: ChecklistAnswer;
  remarks: string;
  blockerType?: "hard" | "soft";
  responsibleRole?: string;
}

export interface HandoverNurseDetails {
  name: string;
  signature: string;
  handoverTime: string;
}

export interface HandoverSignOff {
  wardNurse: HandoverNurseDetails;
  otNurse: HandoverNurseDetails;
}

export interface OtPreOpChecklist {
  checklistId: string;
  caseId: string;
  sections: { title: string; items: ChecklistItem[] }[];
  handover?: HandoverSignOff;
  completedBy: string | null;
  completedAt: string | null;
  blocked: boolean;
  readinessStatus?: PreOpReadinessStatus;
}

export interface PreOpAssessment {
  assessmentId: string;
  caseId: string;
  vitals: { bp: string; hr: number; spo2: number; temp: number };
  comorbidities: string;
  npoSince: string;
  medicationsHeld: string;
  investigationsReady: boolean;
  assessedBy: string;
  assessedAt: string;
  status: PreOpReadinessStatus;
}

export interface AnaesthesiaAssessment {
  assessmentId: string;
  caseId: string;
  asaGrade: string;
  airwayAssessment: string;
  fastingStatus: string;
  comorbidityNotes: string;
  assessedBy: string;
  assessedAt: string;
}

export interface AnaesthesiaClearance {
  clearanceId: string;
  caseId: string;
  status: AnaesthesiaClearanceStatus;
  conditions: string;
  clearedBy: string;
  clearedAt: string | null;
  mitigationNotes: string;
}

export interface SurgeryConsent {
  consentId: string;
  caseId: string;
  consentType: "Surgical" | "Anaesthesia" | "Blood";
  signedBy: string;
  witnessName: string;
  signedAt: string;
  documentUrl: string | null;
  version: number;
  emergencyOverride?: boolean;
  overrideReason?: string;
}

export interface WhoSignature {
  name: string;
  role: string;
  signedAt: string | null;
}

export interface OtWhoChecklist {
  whoId: string;
  caseId: string;
  type: WhoChecklistType;
  items: ChecklistItem[];
  signatures: WhoSignature[];
  completedAt: string | null;
  startedAt?: string | null;
  overridden?: boolean;
  overrideReason?: string;
}

export interface AnaesthesiaVital {
  time: string;
  hr: number;
  bpSys: number;
  bpDia: number;
  spo2: number;
  etco2: number;
}

export interface OtAnaesthesiaRecord {
  recordId: string;
  caseId: string;
  asaGrade: string;
  airwayAssessment: string;
  fastingStatus: string;
  inductionAgents: string;
  maintenanceAgents: string;
  muscleRelaxants: string;
  airwayDevice: string;
  ettSize: string;
  cormackLehane: string;
  vitals: AnaesthesiaVital[];
  fluidsInMl: number;
  fluidsOutMl: number;
  bloodLossMl: number;
  urineOutputMl: number;
  emergenceNotes: string;
  pacuHandover: string;
  antibioticGivenAt?: string | null;
  inductionStartedAt?: string | null;
}

export interface OtIntraOpEvent {
  eventId: string;
  caseId: string;
  eventType: "incision" | "closure" | "critical_event" | "tourniquet" | "positioning" | "antibiotic" | "other";
  description: string;
  recordedBy: string;
  recordedAt: string;
}

export interface OtNursingNote {
  noteId: string;
  caseId: string;
  timestamp: string;
  author: string;
  note: string;
  noteType: "General" | "Count" | "Specimen" | "Positioning";
}

export interface OtCountLog {
  countId: string;
  caseId: string;
  countType: "initial" | "additional" | "closing";
  spongeCount: number;
  instrumentCount: number;
  needleCount: number;
  status: OtCountStatus;
  recordedBy: string;
  recordedAt: string;
  overrideReason?: string;
  overrideApprovedBy?: string;
}

export interface OtSpecimen {
  specimenId: string;
  caseId: string;
  label: string;
  containerType: string;
  collectedBy: string;
  collectedAt: string;
  status: SpecimenStatus;
  dispatchedAt: string | null;
  pathologyAckAt: string | null;
  mismatchReason?: string;
}

export interface OtConsumableUsed {
  usageId: string;
  caseId: string;
  itemName: string;
  itemCode: string;
  qty: number;
  batchNo: string;
  recordedBy: string;
  recordedAt: string;
  postedToInventory: boolean;
}

export interface OtInstrument {
  trayId: string;
  trayName: string;
  barcode: string;
  sterility: InstrumentSterility;
  expiryDate: string;
  location: string;
  contents: string[];
  assignedCaseId: string | null;
  cssdCycleId?: string | null;
}

export interface CssdTrayCaseLink {
  linkId: string;
  trayId: string;
  caseId: string;
  cycleId: string;
  dispatchedAt: string;
  returnedAt: string | null;
  indicatorVerified: boolean;
}

export interface OtImplantCatalog {
  implantId: string;
  name: string;
  manufacturer: string;
  batchNo: string;
  udi: string;
  size: string;
  expiryDate: string;
  cost: number;
  recallWarning: boolean;
}

export interface OtImplantLog {
  logId: string;
  caseId: string;
  implantId: string;
  implantName: string;
  batchNo: string;
  udi: string;
  implantedSite: string;
  implantedBy: string;
  implantedAt: string;
}

export interface OtRecoveryVital {
  time: string;
  hr: number;
  bpSys: number;
  bpDia: number;
  spo2: number;
  rr: number;
}

export interface OtRecoveryRecord {
  recoveryId: string;
  caseId: string;
  admissionTime: string;
  aldreteScores: { time: string; score: number }[];
  vitals: OtRecoveryVital[];
  painScores: { time: string; nrs: number }[];
  nauseaVomiting: boolean;
  oxygenRequirement: string;
  drainOutputMl: number;
  urineOutputMl: number;
  dischargeCriteria: ChecklistItem[];
  disposition: "Ready for Ward" | "Transfer to ICU" | "Day Care Discharge" | "In PACU" | null;
  airwayConcern?: boolean;
  bleedingConcern?: boolean;
}

export interface PacuHandover {
  handoverId: string;
  caseId: string;
  fromRole: string;
  fromName: string;
  toRole: string;
  toName: string;
  handoverNotes: string;
  accepted: boolean | null;
  acceptedAt: string | null;
  rejectionReason: string | null;
  handedOverAt: string;
}

export interface IcuTransfer {
  transferId: string;
  caseId: string;
  destination: "ICU" | "HDU" | "Ward";
  bedId: string;
  handoverNotes: string;
  acceptedBy: string | null;
  acceptedAt: string | null;
  transferredAt: string;
}

export interface PostOpInstruction {
  instructionId: string;
  caseId: string;
  instructions: string[];
  dietOrders: string;
  activityOrders: string;
  medicationOrders: string;
  authoredBy: string;
  authoredAt: string;
}

export interface OtNoteSections {
  preOperativeDiagnosis: string[];
  postOperativeDiagnosis: string[];
  procedurePerformed: string[];
  procedureCodeSuggestions: string[];
  indication: string;
  findings: string;
  techniqueNarrative: string;
  anesthesiaType: string;
  estimatedBloodLoss: string;
  specimens: string[];
  implants: string[];
  complications: string;
  drains: string;
  closure: string;
  postOperativePlan: string;
  disposition: string;
}

export interface OtNoteVersion {
  versionId: string;
  noteId: string;
  version: number;
  sections: OtNoteSections;
  dictatedText: string;
  inputMode: "text" | "voice";
  aiGenerated: boolean;
  aiModel?: string;
  createdBy: string;
  createdAt: string;
  changeReason?: string;
}

export interface OtOperativeNote {
  noteId: string;
  caseId: string;
  status: OtNoteStatus;
  currentVersion: number;
  versions: OtNoteVersion[];
  finalizedBy: string | null;
  finalizedAt: string | null;
}

export interface OtChargeLine {
  lineId: string;
  description: string;
  category: string;
  qty: number;
  rate: number;
  amount: number;
  waived: boolean;
  waiveReason: string | null;
}

export interface OtCharge {
  chargeId: string;
  caseId: string;
  status: ChargeStatus;
  lines: OtChargeLine[];
  packageBilling: boolean;
  reviewedBy: string | null;
  reviewedAt: string | null;
  postedToBillingAt?: string | null;
  billingReference?: string | null;
}

export interface PatientTransportRequest {
  transportId: string;
  caseId: string;
  fromLocation: string;
  toLocation: string;
  status: TransportStatus;
  requestedBy: string;
  requestedAt: string;
  startedAt: string | null;
  arrivedAt: string | null;
  completedAt: string | null;
  delayReason: string | null;
}

export interface DelayLog {
  delayId: string;
  caseId: string;
  reason: string;
  category: string;
  loggedBy: string;
  loggedAt: string;
  durationMins: number;
}

export interface CancellationLog {
  cancellationId: string;
  caseId: string;
  reason: string;
  cancelledBy: string;
  cancelledAt: string;
  stageAtCancellation: string;
}

export interface IncidentLog {
  incidentId: string;
  caseId: string;
  category: string;
  severity: IncidentSeverity;
  description: string;
  loggedBy: string;
  loggedAt: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  blocksClosure: boolean;
  capaTaskId: string | null;
}

export interface AuditLogEntry {
  auditId: string;
  entityType: string;
  entityId: string;
  action: OtAuditAction;
  actorId: string;
  actorName: string;
  beforeJson: string | null;
  afterJson: string | null;
  timestamp: string;
  reason?: string;
}

export interface OtTask {
  taskId: string;
  caseId: string | null;
  title: string;
  assignedRole: string;
  status: "pending" | "in_progress" | "completed" | "escalated";
  dueAt: string;
  createdAt: string;
}

export interface OtNotification {
  notificationId: string;
  caseId: string | null;
  event: string;
  message: string;
  targetRole: string;
  read: boolean;
  createdAt: string;
}

export interface IntegrationPosting {
  postingId: string;
  caseId: string;
  module: "billing" | "inventory" | "blood" | "pathology" | "pharmacy" | "mrd";
  status: "pending" | "posted" | "failed";
  reference: string | null;
  payload: string;
  postedAt: string | null;
  error: string | null;
}

export interface OtWaitlistEntry {
  waitlistId: string;
  uhid: string;
  patientName: string;
  surgeryName: string;
  specialty: SurgerySpecialty;
  category: SurgeryCategory;
  requestedDate: string;
  urgency: number;
  surgeryRequestId?: string | null;
}

export interface OtAnalyticsKpi {
  otUtilizationPercent: number;
  roomUtilizationPercent: number;
  firstCaseOnTimePercent: number;
  avgTurnoverMins: number;
  cancellationRate: number;
  delayRate: number;
  overrunPercent: number;
  avgPacuTransferMins: number;
  documentationSlaPercent: number;
}

export interface OtAnalytics {
  roomUtilization: { roomId: string; roomName: string; percent: number }[];
  casesBySpecialty: { specialty: string; count: number }[];
  avgTurnaroundMins: { roomId: string; roomName: string; mins: number }[];
  delayReasons: { reason: string; count: number }[];
  surgeonLoad: { surgeonName: string; count: number }[];
  totalRevenue: number;
  cancellationRate: number;
  kpis?: OtAnalyticsKpi;
  pendingPreOp?: number;
  pendingAnaesthesia?: number;
  pendingOpNotes?: number;
  pendingBilling?: number;
  countMismatches?: number;
  specimenPending?: number;
}

export interface OtDayBoardCase {
  case: OtCase;
  readinessBlockers: string[];
  transportStatus: TransportStatus | null;
  cssdReady: boolean;
  noteStatus: OtNoteStatus | null;
}

export interface OtNoteTemplate {
  code: string;
  name: string;
  specialty: SurgerySpecialty;
  body: string;
}

export const OT_NOTE_TEMPLATES: OtNoteTemplate[] = [
  {
    code: "GS-LC",
    name: "Laparoscopic Cholecystectomy",
    specialty: "General Surgery",
    body: "Procedure: Laparoscopic cholecystectomy. Indication: Symptomatic cholelithiasis. Technique: Four-port approach, critical view achieved, cystic duct and artery clipped and divided, gallbladder removed in endobag.",
  },
  {
    code: "GS-APP",
    name: "Laparoscopic Appendectomy",
    specialty: "General Surgery",
    body: "Procedure: Laparoscopic appendectomy. Indication: Acute appendicitis. Findings: Inflamed appendix. Technique: Three-port approach, mesoappendix divided, base stapled.",
  },
  {
    code: "ORT-TKR",
    name: "Total Knee Replacement",
    specialty: "Orthopaedics",
    body: "Procedure: Total knee arthroplasty. Approach: Medial parapatellar. Components: Femoral, tibial, patellar. Cemented fixation.",
  },
  {
    code: "NEURO-CRAN",
    name: "Craniotomy / Neurosurgery",
    specialty: "Neurosurgery",
    body: "Indication: Intracranial lesion. Approach: Pterional craniotomy. Technique: Tumour debulking, watertight dural closure, bone flap replaced.",
  },
  {
    code: "GEN",
    name: "General Operative Note",
    specialty: "General Surgery",
    body: "Document procedure, indication, findings, technique, EBL, specimens, implants, complications, and disposition.",
  },
];
