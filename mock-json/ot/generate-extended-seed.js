/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("fs");
const path = require("path");

const dir = __dirname;
const cases = JSON.parse(fs.readFileSync(path.join(dir, "ot-cases.json"), "utf8"));

const CASE_IDS = cases.map((c) => c.caseId);

function write(name, data) {
  fs.writeFileSync(path.join(dir, name), JSON.stringify(data, null, 2) + "\n");
  console.log("Wrote", name, `(${data.length} records)`);
}

// Fix swapped ipdNo / bloodGroup in cases
cases.forEach((c) => {
  if (c.bloodGroup?.startsWith("IPD-")) {
    const tmp = c.ipdNo;
    c.ipdNo = c.bloodGroup;
    c.bloodGroup = tmp;
  }
  if (!c.surgeryRequestId && c.caseId === "CASE-001") c.surgeryRequestId = "SR-001";
  if (!c.surgeryRequestId && c.caseId === "CASE-012") c.surgeryRequestId = "SR-003";
  if (!c.pathway) {
    c.pathway = c.category === "Emergency" ? "er" : c.surgeryType === "Day Surgery" ? "daycare" : "ipd";
  }
  if (!c.lifecycleState) {
    const map = {
      Scheduled: "PreOpReady", Waiting: "CheckedIn", "Prep in Progress": "SignInComplete",
      "In OT": "Incision", Closing: "SignOutComplete", "In Recovery": "PacuAdmitted",
      Completed: "DocumentationPending", Delayed: "Delayed", Cancelled: "Cancelled", Emergency: "EmergencyFastTrack",
    };
    c.lifecycleState = map[c.status] ?? "PreOpPending";
  }
  c.progress = {
    ...c.progress,
    anaesthesiaClearance: c.progress.pacDone ?? false,
    preOpReady: c.progress.npoConfirmed ?? false,
  };
  // Move primary demo cases to today for live board
  if (["CASE-001", "CASE-002", "CASE-003", "CASE-004", "CASE-005", "CASE-006", "CASE-008", "CASE-009"].includes(c.caseId)) {
    c.surgeryDate = "2026-06-27";
  }
});

write("ot-cases.json", cases);

const preOpAssessments = CASE_IDS.slice(0, 10).map((caseId, i) => ({
  assessmentId: `POA-${String(i + 1).padStart(3, "0")}`,
  caseId,
  vitals: { bp: "120/80", hr: 72 + i, spo2: 98, temp: 36.6 },
  comorbidities: i % 2 === 0 ? "HTN, DM Type 2" : "None significant",
  npoSince: "2026-06-26T22:00:00.000Z",
  medicationsHeld: "Metformin held; Aspirin stopped 5 days ago",
  investigationsReady: i !== 7,
  assessedBy: "Nurse Pre-op Team",
  assessedAt: "2026-06-27T06:00:00.000Z",
  status: i === 7 ? "Blocked" : i < 8 ? "Ready" : "InProgress",
}));

const anaesthesiaAssessments = CASE_IDS.slice(0, 10).map((caseId, i) => ({
  assessmentId: `ANA-A-${String(i + 1).padStart(3, "0")}`,
  caseId,
  asaGrade: ["I", "II", "II", "III", "II", "III", "I", "II", "IV", "II"][i],
  airwayAssessment: ["Mallampati I", "Mallampati II", "Mallampati II", "Mallampati III", "Mallampati I", "Mallampati II", "Mallampati I", "Mallampati II", "Difficult airway anticipated", "Mallampati II"][i],
  fastingStatus: "NPO since midnight",
  comorbidityNotes: i === 8 ? "Full stomach — emergency; RSI planned" : "No concerns",
  assessedBy: "Dr. Anaesthetist",
  assessedAt: "2026-06-27T05:30:00.000Z",
}));

const anaesthesiaClearances = CASE_IDS.slice(0, 10).map((caseId, i) => ({
  clearanceId: `CLR-${String(i + 1).padStart(3, "0")}`,
  caseId,
  status: i === 7 ? "NotFit" : i === 4 ? "Conditional" : "Cleared",
  conditions: i === 4 ? "ICU bed confirmed post-op" : i === 7 ? "Uncontrolled hypertension" : "",
  clearedBy: "Dr. Anaesthetist",
  clearedAt: i === 7 ? null : "2026-06-27T05:45:00.000Z",
  mitigationNotes: i === 4 ? "Blood products available; senior anaesthetist assigned" : "",
}));

const consents = CASE_IDS.slice(0, 10).flatMap((caseId, i) => [
  {
    consentId: `CON-S-${String(i + 1).padStart(3, "0")}`,
    caseId,
    consentType: "Surgical",
    signedBy: "Patient / Guardian",
    witnessName: "Dr. Surgeon",
    signedAt: "2026-06-26T14:00:00.000Z",
    documentUrl: `/mrd/consent/${caseId}-surgical.pdf`,
    version: 1,
  },
  {
    consentId: `CON-A-${String(i + 1).padStart(3, "0")}`,
    caseId,
    consentType: "Anaesthesia",
    signedBy: "Patient / Guardian",
    witnessName: "Dr. Anaesthetist",
    signedAt: "2026-06-26T14:15:00.000Z",
    documentUrl: `/mrd/consent/${caseId}-anaesthesia.pdf`,
    version: 1,
  },
  ...(i % 3 === 0 ? [{
    consentId: `CON-B-${String(i + 1).padStart(3, "0")}`,
    caseId,
    consentType: "Blood",
    signedBy: "Patient",
    witnessName: "Nurse",
    signedAt: "2026-06-26T14:20:00.000Z",
    documentUrl: null,
    version: 1,
  }] : []),
]);

const countLogs = ["CASE-002", "CASE-004", "CASE-005", "CASE-006", "CASE-007"].flatMap((caseId, i) => [
  {
    countId: `CNT-${caseId}-I`,
    caseId,
    countType: "initial",
    spongeCount: 10,
    instrumentCount: 25,
    needleCount: 4,
    status: "Balanced",
    recordedBy: "Scrub Nurse",
    recordedAt: "2026-06-27T08:00:00.000Z",
  },
  {
    countId: `CNT-${caseId}-C`,
    caseId,
    countType: "closing",
    spongeCount: 10,
    instrumentCount: 25,
    needleCount: 4,
    status: i === 2 ? "Mismatch" : "Balanced",
    recordedBy: "Circulating Nurse",
    recordedAt: "2026-06-27T11:00:00.000Z",
    ...(i === 2 ? { overrideReason: "Surgeon verified cavity clear", overrideApprovedBy: "OT Manager", status: "OverrideApproved" } : {}),
  },
]);

const specimens = [
  { specimenId: "SPEC-001", caseId: "CASE-005", label: "Brain tumour — formalin", containerType: "Formalin jar 500ml", collectedBy: "Circulating Nurse", collectedAt: "2026-06-27T10:30:00.000Z", status: "Dispatched", dispatchedAt: "2026-06-27T10:45:00.000Z", pathologyAckAt: "2026-06-27T11:00:00.000Z" },
  { specimenId: "SPEC-002", caseId: "CASE-004", label: "Placenta — histopathology", containerType: "Formalin jar", collectedBy: "Scrub Nurse", collectedAt: "2026-06-27T09:15:00.000Z", status: "Dispatched", dispatchedAt: "2026-06-27T09:30:00.000Z", pathologyAckAt: null },
  { specimenId: "SPEC-003", caseId: "CASE-007", label: "Appendix", containerType: "Formalin jar", collectedBy: "Circulating Nurse", collectedAt: "2026-06-26T16:00:00.000Z", status: "Received", dispatchedAt: "2026-06-26T16:15:00.000Z", pathologyAckAt: "2026-06-26T17:00:00.000Z" },
  { specimenId: "SPEC-004", caseId: "CASE-009", label: "Omentum biopsy", containerType: "Formalin jar", collectedBy: "Circulating Nurse", collectedAt: "2026-06-27T12:00:00.000Z", status: "Collected", dispatchedAt: null, pathologyAckAt: null },
];

const consumables = CASE_IDS.slice(0, 8).flatMap((caseId, i) => [
  { usageId: `CONS-${caseId}-1`, caseId, itemName: "Surgical Gloves (pair)", itemCode: "CON-GLOVE-M", qty: 4, batchNo: `BATCH-G${i}`, recordedBy: "Circulating Nurse", recordedAt: "2026-06-27T08:00:00.000Z", postedToInventory: i < 5 },
  { usageId: `CONS-${caseId}-2`, caseId, itemName: "IV Cannula 18G", itemCode: "CON-CAN18", qty: 2, batchNo: `BATCH-C${i}`, recordedBy: "Circulating Nurse", recordedAt: "2026-06-27T08:05:00.000Z", postedToInventory: i < 3 },
  { usageId: `CONS-${caseId}-3`, caseId, itemName: "Suture 2-0 Vicryl", itemCode: "CON-SUT-V2", qty: 3, batchNo: `BATCH-S${i}`, recordedBy: "Scrub Nurse", recordedAt: "2026-06-27T09:00:00.000Z", postedToInventory: false },
]);

const cssdLinks = [
  { linkId: "CSSD-L-001", trayId: "TRAY-001", caseId: "CASE-001", cycleId: "CYCLE-2026-0142", dispatchedAt: "2026-06-27T06:30:00.000Z", returnedAt: null, indicatorVerified: true },
  { linkId: "CSSD-L-002", trayId: "TRAY-003", caseId: "CASE-001", cycleId: "CYCLE-2026-0143", dispatchedAt: "2026-06-27T06:35:00.000Z", returnedAt: null, indicatorVerified: true },
  { linkId: "CSSD-L-003", trayId: "TRAY-002", caseId: "CASE-002", cycleId: "CYCLE-2026-0144", dispatchedAt: "2026-06-27T07:00:00.000Z", returnedAt: null, indicatorVerified: true },
  { linkId: "CSSD-L-004", trayId: "TRAY-007", caseId: "CASE-003", cycleId: "CYCLE-2026-0145", dispatchedAt: "2026-06-27T07:30:00.000Z", returnedAt: null, indicatorVerified: true },
  { linkId: "CSSD-L-005", trayId: "TRAY-005", caseId: "CASE-004", cycleId: "CYCLE-2026-0146", dispatchedAt: "2026-06-27T08:00:00.000Z", returnedAt: "2026-06-27T10:00:00.000Z", indicatorVerified: true },
];

const intraOpEvents = [
  { eventId: "EVT-001", caseId: "CASE-004", eventType: "incision", description: "Pfannenstiel incision made", recordedBy: "Dr. Surgeon", recordedAt: "2026-06-27T09:05:00.000Z" },
  { eventId: "EVT-002", caseId: "CASE-004", eventType: "critical_event", description: "Estimated blood loss 400ml — controlled", recordedBy: "Anaesthetist", recordedAt: "2026-06-27T09:20:00.000Z" },
  { eventId: "EVT-003", caseId: "CASE-005", eventType: "incision", description: "Left pterional craniotomy commenced", recordedBy: "Dr. Arun Krishnan", recordedAt: "2026-06-27T10:00:00.000Z" },
  { eventId: "EVT-004", caseId: "CASE-003", eventType: "antibiotic", description: "Cefazolin 2g given at 08:55", recordedBy: "Anaesthetist", recordedAt: "2026-06-27T08:55:00.000Z" },
  { eventId: "EVT-005", caseId: "CASE-007", eventType: "closure", description: "Abdominal closure in layers", recordedBy: "Dr. Rajesh Mehta", recordedAt: "2026-06-26T15:45:00.000Z" },
  { eventId: "EVT-006", caseId: "CASE-009", eventType: "incision", description: "Midline laparotomy", recordedBy: "Dr. Surgeon", recordedAt: "2026-06-27T11:30:00.000Z" },
];

const noteSections = (c) => ({
  preOperativeDiagnosis: [c.admittingDiagnosis],
  postOperativeDiagnosis: [c.admittingDiagnosis],
  procedurePerformed: [c.surgeryName],
  procedureCodeSuggestions: [c.procedureCode],
  indication: c.admittingDiagnosis,
  findings: `Findings consistent with ${c.admittingDiagnosis}. Procedure completed as planned.`,
  techniqueNarrative: `Patient positioned appropriately. Standard prep and drape. ${c.surgeryName} performed. Hemostasis achieved. Wound closed in layers.`,
  anesthesiaType: c.anaesthesiaType,
  estimatedBloodLoss: "200 ml",
  specimens: c.caseId === "CASE-005" ? ["Brain tumour — sent to histopathology"] : c.caseId === "CASE-007" ? ["Appendix"] : ["None"],
  implants: c.implantRequired ? [c.implantType ?? "Implant logged"] : ["None"],
  complications: "None",
  drains: "None",
  closure: "Skin closed with subcuticular suture",
  postOperativePlan: c.icuPostOp ? "Monitor in ICU. Continue IV fluids and analgesia." : "PACU recovery then ward. DVT prophylaxis.",
  disposition: c.icuPostOp ? "ICU" : "PACU → Ward",
});

const operativeNotes = ["CASE-005", "CASE-006", "CASE-007"].map((caseId, i) => {
  const c = cases.find((x) => x.caseId === caseId);
  const sections = noteSections(c);
  const finalized = caseId === "CASE-007" || caseId === "CASE-005";
  return {
    noteId: `ON-${String(i + 1).padStart(3, "0")}`,
    caseId,
    status: finalized ? "finalized" : "draft",
    currentVersion: 1,
    versions: [{
      versionId: `NV-${caseId}-1`,
      noteId: `ON-${String(i + 1).padStart(3, "0")}`,
      version: 1,
      sections,
      dictatedText: `POD note for ${c.surgeryName}. EBL 200ml. No complications.`,
      inputMode: "text",
      aiGenerated: true,
      aiModel: "mock-ot-note-v1",
      createdBy: c.primarySurgeonName,
      createdAt: "2026-06-27T12:00:00.000Z",
    }],
    finalizedBy: finalized ? c.primarySurgeonName : null,
    finalizedAt: finalized ? "2026-06-27T12:30:00.000Z" : null,
  };
});

const pacuHandovers = [
  { handoverId: "PH-001", caseId: "CASE-005", fromRole: "Anaesthetist", fromName: "Dr. Kiran Nambiar", toRole: "PACU Nurse", toName: "Nurse Recovery Team", handoverNotes: "Neuro obs q15min. GCS 15. Haemodynamically stable.", accepted: true, acceptedAt: "2026-06-27T11:00:00.000Z", rejectionReason: null, handedOverAt: "2026-06-27T10:55:00.000Z" },
  { handoverId: "PH-002", caseId: "CASE-006", fromRole: "Anaesthetist", fromName: "Dr. Pooja Agarwal", toRole: "PACU Nurse", toName: "Nurse PACU", handoverNotes: "Continuous bladder irrigation. Watch for TUR syndrome.", accepted: null, acceptedAt: null, rejectionReason: null, handedOverAt: "2026-06-27T13:00:00.000Z" },
];

const icuTransfers = [
  { transferId: "ICU-001", caseId: "CASE-003", destination: "ICU", bedId: "ICU-12", handoverNotes: "Post CABG — ventilated, on inotropes", acceptedBy: "ICU Nurse Priya", acceptedAt: "2026-06-27T14:00:00.000Z", transferredAt: "2026-06-27T13:45:00.000Z" },
  { transferId: "ICU-002", caseId: "CASE-005", destination: "ICU", bedId: "ICU-08", handoverNotes: "Post craniotomy — neuro obs", acceptedBy: null, acceptedAt: null, transferredAt: "2026-06-27T12:00:00.000Z" },
];

const postOpInstructions = CASE_IDS.slice(0, 6).map((caseId, i) => ({
  instructionId: `POI-${String(i + 1).padStart(3, "0")}`,
  caseId,
  instructions: ["Monitor vitals q15min x 2h", "Pain score q4h", "Incentive spirometry", "Early mobilization when cleared"],
  dietOrders: i === 4 ? "NPO 4h then sips" : "NPO until bowel sounds, then sips of water",
  activityOrders: "Bed rest 4h then sit out of bed with assist",
  medicationOrders: "IV Paracetamol 1g q6h\nEnoxaparin 40mg SC OD",
  authoredBy: "Dr. Surgeon",
  authoredAt: "2026-06-27T12:00:00.000Z",
}));

const transports = [
  { transportId: "TR-001", caseId: "CASE-001", fromLocation: "Ward 3A / Bed 12", toLocation: "OT Holding Bay", status: "Completed", requestedBy: "Ward Nurse", requestedAt: "2026-06-27T06:45:00.000Z", startedAt: "2026-06-27T07:00:00.000Z", arrivedAt: "2026-06-27T07:15:00.000Z", completedAt: "2026-06-27T07:20:00.000Z", delayReason: null },
  { transportId: "TR-002", caseId: "CASE-002", fromLocation: "Ward 5B / Bed 4", toLocation: "OT Holding Bay", status: "Arrived", requestedBy: "Ward Nurse", requestedAt: "2026-06-27T07:30:00.000Z", startedAt: "2026-06-27T07:45:00.000Z", arrivedAt: "2026-06-27T08:00:00.000Z", completedAt: null, delayReason: null },
  { transportId: "TR-003", caseId: "CASE-008", fromLocation: "Ward 3B / Bed 9", toLocation: "OT Holding Bay", status: "Requested", requestedBy: "Ward Nurse", requestedAt: "2026-06-27T08:30:00.000Z", startedAt: null, arrivedAt: null, completedAt: null, delayReason: "Patient not NPO confirmed" },
  { transportId: "TR-004", caseId: "CASE-009", fromLocation: "ER / Bed 1", toLocation: "Emergency OT", status: "InTransit", requestedBy: "ER Nurse", requestedAt: "2026-06-27T11:00:00.000Z", startedAt: "2026-06-27T11:05:00.000Z", arrivedAt: null, completedAt: null, delayReason: null },
];

const delayLogs = [
  { delayId: "DLY-001", caseId: "CASE-008", reason: "Anaesthesia delay", category: "Clinical", loggedBy: "OT Coordinator", loggedAt: "2026-06-27T08:00:00.000Z", durationMins: 45 },
  { delayId: "DLY-002", caseId: "CASE-002", reason: "Implant not ready in store", category: "Materials", loggedBy: "Implant Coordinator", loggedAt: "2026-06-27T07:50:00.000Z", durationMins: 20 },
  { delayId: "DLY-003", caseId: "CASE-003", reason: "First case equipment check", category: "Operational", loggedBy: "OT Coordinator", loggedAt: "2026-06-27T08:30:00.000Z", durationMins: 15 },
];

const cancellationLogs = [
  { cancellationId: "CAN-001", caseId: "CASE-011", reason: "Patient unfit — chest infection", cancelledBy: "Dr. Surgeon", cancelledAt: "2026-06-23T07:00:00.000Z", stageAtCancellation: "Pre-op" },
];

const incidents = [
  { incidentId: "INC-001", caseId: "CASE-005", category: "Count mismatch", severity: "High", description: "Closing needle count short by 1 — resolved after cavity search", loggedBy: "Scrub Nurse", loggedAt: "2026-06-27T10:45:00.000Z", reviewedBy: "OT Manager", reviewedAt: "2026-06-27T11:00:00.000Z", blocksClosure: false, capaTaskId: null },
  { incidentId: "INC-002", caseId: "CASE-008", category: "Delayed antibiotic", severity: "Medium", description: "Antibiotic prophylaxis given 65 min before incision", loggedBy: "Anaesthetist", loggedAt: "2026-06-27T09:00:00.000Z", reviewedBy: null, reviewedAt: null, blocksClosure: false, capaTaskId: null },
  { incidentId: "INC-003", caseId: "CASE-009", category: "Emergency bypass", severity: "Low", description: "Emergency case — compressed pre-op documentation", loggedBy: "OT Coordinator", loggedAt: "2026-06-27T11:00:00.000Z", reviewedBy: "OT Manager", reviewedAt: "2026-06-27T12:00:00.000Z", blocksClosure: false, capaTaskId: null },
  { incidentId: "INC-004", caseId: "CASE-003", category: "Equipment failure", severity: "High", description: "Cell saver malfunction — backup unit deployed", loggedBy: "OT Technician", loggedAt: "2026-06-27T09:30:00.000Z", reviewedBy: null, reviewedAt: null, blocksClosure: true, capaTaskId: "CAPA-001" },
];

const auditLogs = [
  { auditId: "AUD-000001", entityType: "surgery_request", entityId: "SR-001", action: "ot.surgery_request.created", actorId: "DOC-001", actorName: "Dr. Sharma", beforeJson: null, afterJson: "{\"requestId\":\"SR-001\"}", timestamp: "2026-06-20T08:00:00.000Z" },
  { auditId: "AUD-000002", entityType: "ot_checklist", entityId: "CASE-002", action: "ot.checklist.sign_in.completed", actorId: "ANA-002", actorName: "Dr. Meera Joshi", beforeJson: null, afterJson: "{\"type\":\"SignIn\"}", timestamp: "2026-06-27T07:55:00.000Z" },
  { auditId: "AUD-000003", entityType: "ot_checklist", entityId: "CASE-003", action: "ot.checklist.time_out.completed", actorId: "SUR-003", actorName: "Dr. Vikram Singh", beforeJson: null, afterJson: "{\"type\":\"TimeOut\"}", timestamp: "2026-06-27T08:50:00.000Z" },
  { auditId: "AUD-000004", entityType: "ot_case", entityId: "CASE-004", action: "ot.incision.logged", actorId: "SUR-004", actorName: "Dr. Anjali Desai", beforeJson: null, afterJson: "{\"description\":\"Pfannenstiel incision\"}", timestamp: "2026-06-27T09:05:00.000Z" },
  { auditId: "AUD-000005", entityType: "ot_note", entityId: "CASE-007", action: "ot.note.ai_generated", actorId: "SUR-001", actorName: "Dr. Rajesh Mehta", beforeJson: null, afterJson: "{\"version\":1}", timestamp: "2026-06-26T16:30:00.000Z" },
  { auditId: "AUD-000006", entityType: "ot_note", entityId: "CASE-007", action: "ot.note.finalized", actorId: "SUR-001", actorName: "Dr. Rajesh Mehta", beforeJson: null, afterJson: "{\"noteId\":\"ON-003\"}", timestamp: "2026-06-26T17:00:00.000Z" },
  { auditId: "AUD-000007", entityType: "ot_case", entityId: "CASE-006", action: "ot.pacu.admitted", actorId: "ANA-006", actorName: "Dr. Pooja Agarwal", beforeJson: null, afterJson: "{}", timestamp: "2026-06-27T13:00:00.000Z" },
  { auditId: "AUD-000008", entityType: "ot_billing", entityId: "CASE-007", action: "ot.billing.posted", actorId: "BILL-001", actorName: "Billing User", beforeJson: null, afterJson: "{\"reference\":\"BILL-OT-CASE-007\"}", timestamp: "2026-06-26T18:00:00.000Z" },
  { auditId: "AUD-000009", entityType: "ot_checklist", entityId: "CASE-005", action: "ot.checklist.override", actorId: "MGR-001", actorName: "OT Manager", beforeJson: null, afterJson: "{\"reason\":\"Count verified by surgeon\"}", timestamp: "2026-06-27T11:00:00.000Z", reason: "Count verified by surgeon in cavity" },
  { auditId: "AUD-000010", entityType: "ot_case", entityId: "CASE-011", action: "ot.case.cancelled", actorId: "COORD", actorName: "OT Coordinator", beforeJson: null, afterJson: "{\"status\":\"Cancelled\"}", timestamp: "2026-06-23T07:00:00.000Z", reason: "Patient unfit" },
];

const tasks = [
  { taskId: "TASK-001", caseId: null, title: "Review surgery request SR-002", assignedRole: "OT Coordinator", status: "pending", dueAt: "2026-06-27T17:00:00.000Z", createdAt: "2026-06-25T09:00:00.000Z" },
  { taskId: "TASK-002", caseId: "CASE-008", title: "Confirm NPO status before transport", assignedRole: "OT Nurse", status: "in_progress", dueAt: "2026-06-27T09:00:00.000Z", createdAt: "2026-06-27T08:30:00.000Z" },
  { taskId: "TASK-003", caseId: "CASE-003", title: "Review incident: Equipment failure", assignedRole: "OT Manager", status: "escalated", dueAt: "2026-06-27T18:00:00.000Z", createdAt: "2026-06-27T09:30:00.000Z" },
  { taskId: "TASK-004", caseId: "CASE-005", title: "Finalize operative note", assignedRole: "Surgeon", status: "pending", dueAt: "2026-06-27T20:00:00.000Z", createdAt: "2026-06-27T11:00:00.000Z" },
  { taskId: "TASK-005", caseId: "CASE-002", title: "Verify implant batch and UDI", assignedRole: "Implant Coordinator", status: "completed", dueAt: "2026-06-27T08:00:00.000Z", createdAt: "2026-06-27T07:00:00.000Z" },
];

const notifications = [
  { notificationId: "NOTIF-001", caseId: "CASE-008", event: "ot.case.delayed", message: "CASE-008 delayed: Anaesthesia delay (45 min)", targetRole: "OT Coordinator", read: false, createdAt: "2026-06-27T08:00:00.000Z" },
  { notificationId: "NOTIF-002", caseId: "CASE-009", event: "ot.emergency.inserted", message: "Emergency laparotomy inserted in OT-2", targetRole: "All", read: false, createdAt: "2026-06-27T11:00:00.000Z" },
  { notificationId: "NOTIF-003", caseId: "CASE-005", event: "ot.count.mismatch", message: "Count mismatch on CASE-005 — manager review required", targetRole: "OT Manager", read: true, createdAt: "2026-06-27T10:45:00.000Z" },
  { notificationId: "NOTIF-004", caseId: "CASE-006", event: "ot.pacu.bed_needed", message: "PACU handover pending acceptance for CASE-006", targetRole: "PACU Nurse", read: false, createdAt: "2026-06-27T13:00:00.000Z" },
  { notificationId: "NOTIF-005", caseId: "CASE-007", event: "ot.note.pending_finalization", message: "Operative note draft ready for CASE-007", targetRole: "Surgeon", read: false, createdAt: "2026-06-26T16:30:00.000Z" },
  { notificationId: "NOTIF-006", caseId: "CASE-002", event: "ot.cssd.tray_unavailable", message: "Orthopaedic TKR set dispatched to CASE-002", targetRole: "CSSD User", read: true, createdAt: "2026-06-27T07:00:00.000Z" },
  { notificationId: "NOTIF-007", caseId: null, event: "ot.preop.task_due", message: "3 cases pending anaesthesia clearance today", targetRole: "Anaesthetist", read: false, createdAt: "2026-06-27T06:00:00.000Z" },
];

const integrationPostings = [
  { postingId: "POST-BILL-CASE-007", caseId: "CASE-007", module: "billing", status: "posted", reference: "BILL-OT-CASE-007-1719500000", payload: "{\"total\":42500}", postedAt: "2026-06-26T18:00:00.000Z", error: null },
  { postingId: "POST-INV-CASE-001", caseId: "CASE-001", module: "inventory", status: "posted", reference: "INV-OT-CASE-001", payload: "[{\"itemCode\":\"CON-GLOVE-M\",\"qty\":4}]", postedAt: "2026-06-27T09:00:00.000Z", error: null },
  { postingId: "POST-BLOOD-CASE-003", caseId: "CASE-003", module: "blood", status: "posted", reference: "BB-RES-CASE-003", payload: "{\"pcv\":2,\"ffp\":0}", postedAt: "2026-06-26T20:00:00.000Z", error: null },
  { postingId: "POST-PATH-SPEC-001", caseId: "CASE-005", module: "pathology", status: "posted", reference: "LAB-SPEC-SPEC-001", payload: "{\"specimenId\":\"SPEC-001\"}", postedAt: "2026-06-27T10:45:00.000Z", error: null },
  { postingId: "POST-MRD-CASE-007", caseId: "CASE-007", module: "mrd", status: "posted", reference: "MRD-OT-CASE-007", payload: "{\"length\":1240}", postedAt: "2026-06-26T17:00:00.000Z", error: null },
  { postingId: "POST-PHARM-CASE-003", caseId: "CASE-003", module: "pharmacy", status: "posted", reference: "PH-OT-CASE-003", payload: "[\"Cefazolin\",\"Fentanyl\",\"Propofol\"]", postedAt: "2026-06-27T08:00:00.000Z", error: null },
  { postingId: "POST-BILL-CASE-005", caseId: "CASE-005", module: "billing", status: "pending", reference: null, payload: "{\"total\":185000}", postedAt: null, error: null },
];

write("ot-pre-op-assessments.json", preOpAssessments);
write("ot-anaesthesia-assessments.json", anaesthesiaAssessments);
write("ot-anaesthesia-clearances.json", anaesthesiaClearances);
write("ot-consents.json", consents);
write("ot-count-logs.json", countLogs);
write("ot-specimens.json", specimens);
write("ot-consumables.json", consumables);
write("ot-cssd-links.json", cssdLinks);
write("ot-intra-op-events.json", intraOpEvents);
write("ot-operative-notes.json", operativeNotes);
write("ot-pacu-handovers.json", pacuHandovers);
write("ot-icu-transfers.json", icuTransfers);
write("ot-post-op-instructions.json", postOpInstructions);
write("ot-transports.json", transports);
write("ot-delay-logs.json", delayLogs);
write("ot-cancellation-logs.json", cancellationLogs);
write("ot-incidents.json", incidents);
write("ot-audit-logs.json", auditLogs);
write("ot-tasks.json", tasks);
write("ot-notifications.json", notifications);
write("ot-integration-postings.json", integrationPostings);

// Add cssdCycleId to instruments
const instruments = JSON.parse(fs.readFileSync(path.join(dir, "ot-instruments.json"), "utf8"));
instruments.forEach((t, i) => {
  if (!t.cssdCycleId) t.cssdCycleId = `CYCLE-2026-${String(140 + i).padStart(4, "0")}`;
});
write("ot-instruments.json", instruments);

// Enrich surgery requests
const requests = JSON.parse(fs.readFileSync(path.join(dir, "ot-surgery-requests.json"), "utf8"));
write("ot-surgery-requests.json", requests);

// Mark CASE-011 cancelled in cases
const c11 = cases.find((c) => c.caseId === "CASE-011");
if (c11) { c11.status = "Cancelled"; c11.lifecycleState = "Cancelled"; c11.phase = "Pre-op"; }
write("ot-cases.json", cases);

// Update charges — CASE-007 posted to billing
const charges = JSON.parse(fs.readFileSync(path.join(dir, "ot-charges.json"), "utf8"));
const ch7 = charges.find((c) => c.caseId === "CASE-007");
if (ch7) {
  ch7.status = "Posted";
  ch7.reviewedBy = "Billing Coordinator";
  ch7.reviewedAt = "2026-06-26T17:30:00.000Z";
  ch7.postedToBillingAt = "2026-06-26T18:00:00.000Z";
  ch7.billingReference = "BILL-OT-CASE-007-1719500000";
}
write("ot-charges.json", charges);

// Update CASE-007 lifecycle
const c7 = cases.find((c) => c.caseId === "CASE-007");
if (c7) { c7.lifecycleState = "BillingPending"; c7.status = "Completed"; c7.phase = "Completed"; }
write("ot-cases.json", cases);

console.log("\nDone — extended OT seed data generated.");
