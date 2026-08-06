const fs = require("fs");
const path = require("path");

const dir = __dirname;
const reportsDir = path.join(dir, "..", "reports");

const incidentsRaw = JSON.parse(fs.readFileSync(path.join(reportsDir, "incidentsComplaints.json"), "utf8"));
const nabhRaw = JSON.parse(fs.readFileSync(path.join(reportsDir, "nabhIndicators.json"), "utf8"));

const fmt = (d) => d.toISOString().slice(0, 10);
const today = new Date();

const incidents = incidentsRaw.slice(0, 25).map((r) => ({
  incidentId: r.recordId.replace("INC", "QI"),
  reportedOn: r.reportedOn,
  type: r.type === "Near Miss" ? "Near Miss" : r.type === "Clinical Incident" ? "Clinical Incident" : r.type,
  severity: r.severity,
  department: r.department,
  location: r.location,
  description: r.description,
  status: r.status === "Under Investigation" ? "Under Investigation" : r.status === "Open" ? "Open" : "Closed",
  reportedBy: r.reportedBy,
  assignedTo: r.assignedTo,
  resolutionDate: r.resolutionDate,
  linkedRcaId: r.status === "Under Investigation" ? `RCA-${r.recordId.slice(-3)}` : null,
  linkedCapaIds: r.severity === "Critical" ? [`CAPA-${r.recordId.slice(-3)}`] : [],
  patientInvolved: r.type === "Clinical Incident",
}));

const rcaCases = incidents
  .filter((i) => i.linkedRcaId)
  .map((i) => ({
    rcaId: i.linkedRcaId,
    incidentId: i.incidentId,
    methodology: i.severity === "Critical" ? "Fishbone" : "5Why",
    status: i.status === "Closed" ? "Completed" : "In Progress",
    whySteps: ["Why 1: Process gap", "Why 2: Training gap", "Why 3: Supervision gap", "Why 4: Resource constraint", "Why 5: Systemic policy gap"],
    fishboneCategories: { People: ["Staff fatigue"], Process: ["Handoff failure"], Equipment: ["Alarm mute"], Environment: ["Crowded ward"], Materials: ["Label mismatch"] },
    rootCause: i.status === "Closed" ? "Inadequate escalation protocol" : "",
    assignedTo: i.assignedTo,
    createdOn: i.reportedOn,
    completedOn: i.status === "Closed" ? i.resolutionDate : null,
  }));

const capaActions = [
  { capaId: "CAPA-001", title: "Revise handoff checklist", description: "Update SBAR template for ward transfers", owner: "Kavita Pillai", dueDate: fmt(new Date(today.getTime() + 7 * 86400000)), priority: "High", status: "In Progress", linkedIncidentId: "QI-00002", linkedNcrId: null, linkedRcaId: "RCA-002", evidenceNote: "", closedOn: null },
  { capaId: "CAPA-002", title: "Alarm management training", description: "Mandatory session for ICU nurses", owner: "Dr. Nair", dueDate: fmt(new Date(today.getTime() - 3 * 86400000)), priority: "High", status: "Overdue", linkedIncidentId: "QI-00005", linkedNcrId: null, linkedRcaId: null, evidenceNote: "", closedOn: null },
  { capaId: "CAPA-003", title: "Visitor policy signage", description: "Install signage at all entry points", owner: "Security Head", dueDate: fmt(new Date(today.getTime() + 14 * 86400000)), priority: "Medium", status: "Open", linkedIncidentId: null, linkedNcrId: "NCR-001", linkedRcaId: null, evidenceNote: "", closedOn: null },
  { capaId: "CAPA-004", title: "Medication barcode audit", description: "Weekly spot checks IPSG Goal 3", owner: "Chief Pharmacist", dueDate: fmt(new Date(today.getTime() + 5 * 86400000)), priority: "Medium", status: "In Progress", linkedIncidentId: null, linkedNcrId: null, linkedRcaId: null, evidenceNote: "Pilot started in Ward A", closedOn: null },
];

const nabhIndicators = nabhRaw.map((n) => ({
  ...n,
  status: n.status === "Watch" ? "Amber" : n.currentValue >= n.targetValue * 0.95 ? "Green" : n.currentValue >= n.targetValue * 0.8 ? "Amber" : "Red",
}));

const wards = ["ICU", "General Ward A", "General Ward B", "NICU", "OT Complex", "ER"];
const ipsgGoals = [
  { goal: 1, label: "Identify patients correctly" },
  { goal: 2, label: "Improve effective communication" },
  { goal: 3, label: "Improve safety of high-alert medications" },
  { goal: 4, label: "Ensure correct-site surgery" },
  { goal: 5, label: "Reduce risk of HAI" },
  { goal: 6, label: "Reduce patient fall risk" },
];

const ipsgChecklists = wards.slice(0, 4).map((ward, i) => {
  const items = ipsgGoals.map((g) => ({
    ...g,
    result: i === 2 && g.goal === 3 ? "Fail" : "Pass",
    notes: i === 2 && g.goal === 3 ? "Barcode scanner offline" : "",
  }));
  const pass = items.filter((x) => x.result === "Pass").length;
  return {
    checklistId: `IPSG-${i + 1}`,
    ward,
    date: fmt(today),
    completedBy: "Charge Nurse",
    items,
    compliancePercent: Math.round((pass / items.length) * 100),
  };
});

const auditEvents = [
  { auditId: "AUD-001", chapter: "AAC", title: "Access & Continuity of Care", scheduledDate: fmt(new Date(today.getTime() + 2 * 86400000)), auditor: "Quality Manager", status: "Scheduled", findings: "", completedOn: null },
  { auditId: "AUD-002", chapter: "COP", title: "Care of Patients", scheduledDate: fmt(new Date(today.getTime() - 5 * 86400000)), auditor: "Dr. Mehta", status: "Overdue", findings: "", completedOn: null },
  { auditId: "AUD-003", chapter: "PRE", title: "Patient Rights & Education", scheduledDate: fmt(new Date(today.getTime() - 10 * 86400000)), auditor: "Quality Officer", status: "Completed", findings: "2 minor NCs logged", completedOn: fmt(new Date(today.getTime() - 8 * 86400000)) },
  { auditId: "AUD-004", chapter: "HIC", title: "Hospital Infection Control", scheduledDate: fmt(new Date(today.getTime() + 12 * 86400000)), auditor: "IPCC Lead", status: "Scheduled", findings: "", completedOn: null },
];

const evidenceDocuments = [
  { docId: "EVD-001", oeCode: "AAC.1.a", oeTitle: "Patient registration SOP", fileName: "SOP-Registration-v3.pdf", uploadedBy: "Quality Manager", uploadedOn: "2026-05-15", reviewStatus: "Approved", chapter: "AAC" },
  { docId: "EVD-002", oeCode: "HIC.3.b", oeTitle: "Hand hygiene audit log", fileName: "HH-Audit-May2026.xlsx", uploadedBy: "IPCC Lead", uploadedOn: "2026-06-01", reviewStatus: "Pending", chapter: "HIC" },
  { docId: "EVD-003", oeCode: "PRE.2.c", oeTitle: "Consent form template", fileName: "Consent-General-v2.pdf", uploadedBy: "Quality Officer", uploadedOn: "2026-04-20", reviewStatus: "Approved", chapter: "PRE" },
];

const nonConformances = [
  { ncrId: "NCR-001", source: "Internal Audit", description: "Visitor policy non-compliance at main gate", department: "Security", reportedOn: "2026-06-10", status: "Open", assignedTo: "Quality Officer", linkedCapaId: "CAPA-003" },
  { ncrId: "NCR-002", source: "NABH Audit", description: "Incomplete medication reconciliation on discharge", department: "Pharmacy", reportedOn: "2026-05-28", status: "Under Review", assignedTo: "Chief Pharmacist", linkedCapaId: null },
  { ncrId: "NCR-003", source: "IPSG Checklist", description: "Patient ID band missing on transfer", department: "General Ward A", reportedOn: "2026-06-18", status: "Closed", assignedTo: "Nurse Manager", linkedCapaId: null },
];

const drugAudits = [
  { auditId: "DRA-001", patientRef: "UH-2026-00142", ward: "General Ward A", auditType: "Admission", auditedOn: fmt(today), auditor: "Chief Pharmacist", medicationsReviewed: 8, discrepanciesFound: 1, ipsg3Compliant: false, notes: "Dose mismatch on antihypertensive" },
  { auditId: "DRA-002", patientRef: "UH-2026-00089", ward: "ICU", auditType: "Discharge", auditedOn: fmt(new Date(today.getTime() - 86400000)), auditor: "Staff Pharmacist", medicationsReviewed: 12, discrepanciesFound: 0, ipsg3Compliant: true, notes: "Full reconciliation completed" },
];

const bmwEvents = [
  { bmwId: "BMW-001", eventDate: "2026-06-15", location: "OT-2", wasteCategory: "Yellow (Infectious)", description: "Segregation bin lid left open", severity: "Medium", linkedIncidentId: null },
  { bmwId: "BMW-002", eventDate: "2026-06-08", location: "Lab", wasteCategory: "Red (Sharp)", description: "Sharps container overfilled", severity: "High", linkedIncidentId: "QI-00006" },
  { bmwId: "BMW-003", eventDate: "2026-06-20", location: "Ward B", wasteCategory: "Blue (Glass)", description: "Mixed waste in blue bin", severity: "Low", linkedIncidentId: null },
];

const complaints = [
  { complaintId: "CMP-001", receivedOn: "2026-06-20", patientName: "Rajesh Kumar", uhid: "UH-2026-00142", category: "Wait time", description: "Long wait in OPD queue", stage: "Acknowledged", assignedTo: "Front Desk Lead", acknowledgedOn: "2026-06-20", resolvedOn: null, satisfactionScore: null },
  { complaintId: "CMP-002", receivedOn: "2026-06-18", patientName: "Priya Sharma", uhid: "UH-2026-00089", category: "Billing", description: "Discharge bill discrepancy", stage: "In Progress", assignedTo: "Quality Officer", acknowledgedOn: "2026-06-18", resolvedOn: null, satisfactionScore: null },
  { complaintId: "CMP-003", receivedOn: "2026-06-10", patientName: "Amit Patel", uhid: "UH-2026-00055", category: "Nursing care", description: "Delayed medication administration", stage: "Resolved", assignedTo: "Nurse Manager", acknowledgedOn: "2026-06-10", resolvedOn: "2026-06-14", satisfactionScore: 4 },
];

const mortalityReviews = [
  {
    reviewId: "MORT-001",
    meetingDate: "2026-06-05",
    chairedBy: "Dr. Mehta",
    casesReviewed: [
      { patientRef: "UH-2026-00012", diagnosis: "Septic shock", preventable: false, learning: "Earlier sepsis bundle activation discussed" },
      { patientRef: "UH-2026-00034", diagnosis: "Post-op bleed", preventable: true, learning: "Anticoagulation hold protocol to be revised" },
    ],
    actions: ["Update anticoagulation SOP", "Sepsis drill in ER"],
    attendees: ["Dr. Mehta", "Dr. Nair", "Quality Manager", "ICU Lead"],
  },
];

const infectionKpis = [
  { kpiId: "HAI-001", metric: "CAUTI", ward: "ICU", ratePer1000DeviceDays: 2.4, deviceDays: 420, cases: 1, month: "2026-06", target: 2.0, status: "Amber" },
  { kpiId: "HAI-002", metric: "CLABSI", ward: "ICU", ratePer1000DeviceDays: 1.1, deviceDays: 380, cases: 0, month: "2026-06", target: 1.5, status: "Green" },
  { kpiId: "HAI-003", metric: "VAP", ward: "ICU", ratePer1000DeviceDays: 3.2, deviceDays: 310, cases: 1, month: "2026-06", target: 2.5, status: "Red" },
  { kpiId: "HAI-004", metric: "SSI", ward: "OT Complex", ratePer1000DeviceDays: 0.8, deviceDays: 1250, cases: 1, month: "2026-06", target: 1.0, status: "Green" },
];

const files = {
  incidents: incidents,
  rcaCases: rcaCases,
  capaActions: capaActions,
  nabhIndicators: nabhIndicators,
  ipsgChecklists: ipsgChecklists,
  auditEvents: auditEvents,
  evidenceDocuments: evidenceDocuments,
  nonConformances: nonConformances,
  drugAudits: drugAudits,
  bmwEvents: bmwEvents,
  complaints: complaints,
  mortalityReviews: mortalityReviews,
  infectionKpis: infectionKpis,
};

for (const [name, data] of Object.entries(files)) {
  fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify(data, null, 2));
  console.log(`Wrote ${name}.json (${Array.isArray(data) ? data.length : 1} records)`);
}
