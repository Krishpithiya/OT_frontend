/**
 * Generates PM-JAY operational mock data for worklists, cases, pre-auths, claims.
 * Run: node mock-json/scripts/generate-pmjay-operational-seed.js
 */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..", "pmjay");
const now = "2026-06-25T10:00:00.000Z";

const cases = [
  { id: "PMC-2024-10001", uhid: "UH-2024-00001", patientName: "Ramesh Kumar", status: "treatment", beneficiaryId: "GJ-WB-120394-001", packageCode: "HBP2003", packageName: "Laparoscopic Appendectomy", preAuthId: "PA-GJ-2026-11001", admissionId: "ADM-2026-0042", possiblePmjay: true, hospitalizationRequired: true, dischargeDocsComplete: false },
  { id: "PMC-2024-10002", uhid: "UH-2024-00002", patientName: "Priya Sharma", status: "preauth_query", beneficiaryId: "GJ-WB-120395-001", packageCode: "HBP2001", packageName: "Coronary Angiography", preAuthId: "PA-GJ-2026-11002", possiblePmjay: true, hospitalizationRequired: true },
  { id: "PMC-2024-10003", uhid: "UH-2024-00005", patientName: "Suresh Reddy", status: "flagged", possiblePmjay: true },
  { id: "PMC-2024-10004", uhid: "UH-2024-00006", patientName: "Kavita Singh", status: "bis_pending", possiblePmjay: true },
  { id: "PMC-2024-10005", uhid: "UH-2024-00007", patientName: "Vikram Joshi", status: "preauth_prep", beneficiaryId: "GJ-WB-120398-001", packageCode: "HBP2010", packageName: "Total Knee Replacement", possiblePmjay: true, hospitalizationRequired: true },
  { id: "PMC-2024-10006", uhid: "UH-2024-00009", patientName: "Mohammed Khan", status: "claim_ready", beneficiaryId: "GJ-WB-120399-001", packageCode: "HBP2003", packageName: "Laparoscopic Appendectomy", preAuthId: "PA-GJ-2026-11006", admissionId: "ADM-2026-0038", possiblePmjay: true, hospitalizationRequired: true, dischargeDocsComplete: true },
  { id: "PMC-2024-10007", uhid: "UH-2024-00004", patientName: "Lakshmi Devi", status: "discharge_prep", beneficiaryId: "GJ-WB-120396-001", packageCode: "HBP2005", packageName: "Normal Delivery", preAuthId: "PA-GJ-2026-11007", admissionId: "ADM-2026-0035", possiblePmjay: true, hospitalizationRequired: true, dischargeDocsComplete: false },
  { id: "PMC-2024-10008", uhid: "UH-2024-00010", patientName: "Sunita Verma", status: "claim_query", beneficiaryId: "GJ-WB-120400-001", packageCode: "HBP2008", packageName: "Cataract Surgery", preAuthId: "PA-GJ-2026-11008", claimId: "CLM-GJ-2026-22008", possiblePmjay: true, hospitalizationRequired: true, dischargeDocsComplete: true },
  { id: "PMC-2024-10009", uhid: "UH-2024-00011", patientName: "Rajesh Mehta", status: "preauth_submitted", beneficiaryId: "GJ-WB-120401-001", packageCode: "HBP2012", packageName: "Hernia Repair", preAuthId: "PA-GJ-2026-11009", possiblePmjay: true, hospitalizationRequired: true },
  { id: "PMC-2024-10010", uhid: "UH-2024-00012", patientName: "Geeta Patel", status: "settled", beneficiaryId: "GJ-WB-120402-001", packageCode: "HBP2003", packageName: "Laparoscopic Appendectomy", preAuthId: "PA-GJ-2026-11010", claimId: "CLM-GJ-2026-22010", possiblePmjay: true, hospitalizationRequired: true, dischargeDocsComplete: true },
  { id: "PMC-2024-10011", uhid: "UH-2024-00013", patientName: "Anil Desai", status: "screening", possiblePmjay: true },
  { id: "PMC-2024-10012", uhid: "UH-2024-00014", patientName: "Meena Shah", status: "preauth_approved", beneficiaryId: "GJ-WB-120403-001", packageCode: "HBP2015", packageName: "Cholecystectomy", preAuthId: "PA-GJ-2026-11012", possiblePmjay: true, hospitalizationRequired: true },
  { id: "PMC-2024-10013", uhid: "UH-2024-00015", patientName: "Harish Joshi", status: "claim_submitted", beneficiaryId: "GJ-WB-120397-001", packageCode: "HBP2001", packageName: "Coronary Angiography", preAuthId: "PA-GJ-2026-11013", claimId: "CLM-GJ-2026-22013", possiblePmjay: true, hospitalizationRequired: true, dischargeDocsComplete: true },
  { id: "PMC-2024-10014", uhid: "UH-2024-00016", patientName: "Pooja Nair", status: "opd_only", beneficiaryId: "GJ-WB-120398-001", possiblePmjay: true, hospitalizationRequired: false },
  { id: "PMC-2024-10015", uhid: "UH-2024-00017", patientName: "Ravi Kumar", status: "not_eligible", possiblePmjay: true },
].map((c) => ({
  ...c,
  patientId: c.uhid,
  flaggedAt: "2026-06-20T08:00:00.000Z",
  flaggedBy: "reception",
  createdAt: "2026-06-20T08:00:00.000Z",
  updatedAt: now,
}));

const preAuths = [
  { preAuthId: "PA-GJ-2026-11001", caseId: "PMC-2024-10001", beneficiaryId: "GJ-WB-120394-001", patientName: "Ramesh Kumar", uhid: "UH-2024-00001", hbpCode: "HBP2003", packageName: "Laparoscopic Appendectomy", estimatedCost: 45200, approvedAmount: 45200, status: "APPROVED", submittedAt: "2026-06-21T09:00:00.000Z", approvedAt: "2026-06-21T10:00:00.000Z", rejectionReason: null, version: 1 },
  { preAuthId: "PA-GJ-2026-11002", caseId: "PMC-2024-10002", beneficiaryId: "GJ-WB-120395-001", patientName: "Priya Sharma", uhid: "UH-2024-00002", hbpCode: "HBP2001", packageName: "Coronary Angiography", estimatedCost: 18500, approvedAmount: null, status: "QUERIED", submittedAt: "2026-06-22T11:00:00.000Z", approvedAt: null, rejectionReason: null, queryDeficiencies: ["Investigation report missing", "Clinical photograph required"], version: 1 },
  { preAuthId: "PA-GJ-2026-11006", caseId: "PMC-2024-10006", beneficiaryId: "GJ-WB-120399-001", patientName: "Mohammed Khan", uhid: "UH-2024-00009", hbpCode: "HBP2003", packageName: "Laparoscopic Appendectomy", estimatedCost: 45200, approvedAmount: 45200, status: "APPROVED", submittedAt: "2026-06-18T09:00:00.000Z", approvedAt: "2026-06-18T10:30:00.000Z", rejectionReason: null, version: 1 },
  { preAuthId: "PA-GJ-2026-11007", caseId: "PMC-2024-10007", beneficiaryId: "GJ-WB-120396-001", patientName: "Lakshmi Devi", uhid: "UH-2024-00004", hbpCode: "HBP2005", packageName: "Normal Delivery", estimatedCost: 12000, approvedAmount: 12000, status: "APPROVED", submittedAt: "2026-06-23T08:00:00.000Z", approvedAt: "2026-06-23T09:00:00.000Z", rejectionReason: null, version: 1 },
  { preAuthId: "PA-GJ-2026-11008", caseId: "PMC-2024-10008", beneficiaryId: "GJ-WB-120400-001", patientName: "Sunita Verma", uhid: "UH-2024-00010", hbpCode: "HBP2008", packageName: "Cataract Surgery", estimatedCost: 15000, approvedAmount: 15000, status: "APPROVED", submittedAt: "2026-06-19T10:00:00.000Z", approvedAt: "2026-06-19T11:00:00.000Z", rejectionReason: null, version: 1 },
  { preAuthId: "PA-GJ-2026-11009", caseId: "PMC-2024-10009", beneficiaryId: "GJ-WB-120401-001", patientName: "Rajesh Mehta", uhid: "UH-2024-00011", hbpCode: "HBP2012", packageName: "Hernia Repair", estimatedCost: 28000, approvedAmount: null, status: "SUBMITTED", submittedAt: "2026-06-25T07:00:00.000Z", approvedAt: null, rejectionReason: null, version: 1 },
  { preAuthId: "PA-GJ-2026-11010", caseId: "PMC-2024-10010", beneficiaryId: "GJ-WB-120402-001", patientName: "Geeta Patel", uhid: "UH-2024-00012", hbpCode: "HBP2003", packageName: "Laparoscopic Appendectomy", estimatedCost: 45200, approvedAmount: 45200, status: "APPROVED", submittedAt: "2026-06-10T09:00:00.000Z", approvedAt: "2026-06-10T10:00:00.000Z", rejectionReason: null, version: 1 },
  { preAuthId: "PA-GJ-2026-11012", caseId: "PMC-2024-10012", beneficiaryId: "GJ-WB-120403-001", patientName: "Meena Shah", uhid: "UH-2024-00014", hbpCode: "HBP2015", packageName: "Cholecystectomy", estimatedCost: 35000, approvedAmount: 35000, status: "APPROVED", submittedAt: "2026-06-24T14:00:00.000Z", approvedAt: "2026-06-24T15:00:00.000Z", rejectionReason: null, version: 1 },
  { preAuthId: "PA-GJ-2026-11013", caseId: "PMC-2024-10013", beneficiaryId: "GJ-WB-120397-001", patientName: "Harish Joshi", uhid: "UH-2024-00015", hbpCode: "HBP2001", packageName: "Coronary Angiography", estimatedCost: 18500, approvedAmount: 18500, status: "APPROVED", submittedAt: "2026-06-17T09:00:00.000Z", approvedAt: "2026-06-17T10:00:00.000Z", rejectionReason: null, version: 1 },
];

const claims = [
  { claimId: "CLM-GJ-2026-22008", caseId: "PMC-2024-10008", beneficiaryId: "GJ-WB-120400-001", patientName: "Sunita Verma", uhid: "UH-2024-00010", preAuthId: "PA-GJ-2026-11008", hbpCode: "HBP2008", packageName: "Cataract Surgery", claimAmount: 15000, approvedAmount: null, status: "QUERIED", submittedAt: "2026-06-24T16:00:00.000Z", timeline: [{ status: "SUBMITTED", at: "2026-06-24T16:00:00.000Z" }, { status: "UNDER_REVIEW", at: "2026-06-24T18:00:00.000Z" }, { status: "QUERIED", at: "2026-06-25T09:00:00.000Z" }], queryReason: "Discharge summary page 2 missing" },
  { claimId: "CLM-GJ-2026-22010", caseId: "PMC-2024-10010", beneficiaryId: "GJ-WB-120402-001", patientName: "Geeta Patel", uhid: "UH-2024-00012", preAuthId: "PA-GJ-2026-11010", hbpCode: "HBP2003", packageName: "Laparoscopic Appendectomy", claimAmount: 45200, approvedAmount: 45200, status: "SETTLED", submittedAt: "2026-06-15T10:00:00.000Z", timeline: [{ status: "SUBMITTED", at: "2026-06-15T10:00:00.000Z" }, { status: "APPROVED", at: "2026-06-16T10:00:00.000Z" }, { status: "SETTLED", at: "2026-06-18T14:00:00.000Z" }], queryReason: null },
  { claimId: "CLM-GJ-2026-22013", caseId: "PMC-2024-10013", beneficiaryId: "GJ-WB-120397-001", patientName: "Harish Joshi", uhid: "UH-2024-00015", preAuthId: "PA-GJ-2026-11013", hbpCode: "HBP2001", packageName: "Coronary Angiography", claimAmount: 18500, approvedAmount: null, status: "UNDER_REVIEW", submittedAt: "2026-06-25T08:00:00.000Z", timeline: [{ status: "SUBMITTED", at: "2026-06-25T08:00:00.000Z" }, { status: "UNDER_REVIEW", at: "2026-06-25T09:30:00.000Z" }], queryReason: null },
];

const tasks = [
  { id: "task-001", type: "verification_pending", caseId: "PMC-2024-10003", uhid: "UH-2024-00005", patientName: "Suresh Reddy", title: "BIS verification pending", assigneeRole: "pmjay_desk", createdAt: "2026-06-25T07:00:00.000Z" },
  { id: "task-002", type: "verification_pending", caseId: "PMC-2024-10004", uhid: "UH-2024-00006", patientName: "Kavita Singh", title: "BIS verification pending", assigneeRole: "pmjay_desk", createdAt: "2026-06-25T07:30:00.000Z" },
  { id: "task-003", type: "preauth_pending_submit", caseId: "PMC-2024-10005", uhid: "UH-2024-00007", patientName: "Vikram Joshi", title: "Pre-auth docs incomplete", assigneeRole: "pmjay_desk", createdAt: "2026-06-25T08:00:00.000Z" },
  { id: "task-004", type: "preauth_query", caseId: "PMC-2024-10002", uhid: "UH-2024-00002", patientName: "Priya Sharma", title: "Pre-auth query — upload investigation", assigneeRole: "pmjay_desk", createdAt: "2026-06-22T12:00:00.000Z" },
  { id: "task-005", type: "discharge_docs_incomplete", caseId: "PMC-2024-10007", uhid: "UH-2024-00004", patientName: "Lakshmi Devi", title: "Discharge summary pending", assigneeRole: "mrd", createdAt: "2026-06-25T06:00:00.000Z" },
  { id: "task-006", type: "claim_pending", caseId: "PMC-2024-10006", uhid: "UH-2024-00009", patientName: "Mohammed Khan", title: "Claim ready for submission", assigneeRole: "billing", createdAt: "2026-06-25T09:00:00.000Z" },
  { id: "task-007", type: "claim_query", caseId: "PMC-2024-10008", uhid: "UH-2024-00010", patientName: "Sunita Verma", title: "Claim query — missing discharge page", assigneeRole: "billing", createdAt: "2026-06-25T09:00:00.000Z" },
  { id: "task-008", type: "integration_failures", caseId: "PMC-2024-10011", uhid: "UH-2024-00013", patientName: "Anil Desai", title: "BIS gateway timeout — retry", assigneeRole: "pmjay_desk", createdAt: "2026-06-25T10:30:00.000Z" },
];

const notifications = [
  { id: "notif-001", type: "PREAUTH_QUERY", title: "Pre-auth query — Priya Sharma", subtitle: "PA-GJ-2026-11002", caseId: "PMC-2024-10002", createdAt: "2026-06-22T12:00:00.000Z", read: false },
  { id: "notif-002", type: "PREAUTH_APPROVED", title: "Pre-auth approved — Ramesh Kumar", subtitle: "₹45,200", caseId: "PMC-2024-10001", createdAt: "2026-06-21T10:00:00.000Z", read: true },
  { id: "notif-003", type: "CLAIM_UPDATED", title: "Claim queried — Sunita Verma", subtitle: "CLM-GJ-2026-22008", caseId: "PMC-2024-10008", createdAt: "2026-06-25T09:00:00.000Z", read: false },
  { id: "notif-004", type: "BIS_VERIFIED", title: "BIS verified — Mohammed Khan", subtitle: "GJ-WB-120399-001", caseId: "PMC-2024-10006", createdAt: "2026-06-18T08:00:00.000Z", read: true },
  { id: "notif-005", type: "CASE_STATUS_CHANGED", title: "Case PMC-2024-10007 → discharge prep", subtitle: "Lakshmi Devi", caseId: "PMC-2024-10007", createdAt: "2026-06-25T06:00:00.000Z", read: false },
];

const uploadedDocs = {
  "PMC-2024-10005": ["clinical_justification"],
  "PMC-2024-10006": ["discharge_summary", "preauth_approval", "itemized_bill", "clinical_justification", "investigation_report", "id_proof"],
  "PMC-2024-10007": ["clinical_justification", "investigation_report", "id_proof"],
};

const integrationRequests = [
  { id: "integ-001", system: "BIS", operation: "verify_beneficiary", caseId: "PMC-2024-10011", status: "failed", attempts: 3, lastAttemptAt: "2026-06-25T10:30:00.000Z", error: "BIS gateway timeout" },
];

function write(name, data) {
  fs.writeFileSync(path.join(root, name), JSON.stringify(data, null, 2));
}

write("cases.json", cases);
write("preauths.json", preAuths);
write("claims.json", claims);
write("tasks.json", tasks);
write("notifications.json", notifications);
write("uploaded-docs.json", uploadedDocs);
write("integration-requests.json", integrationRequests);

console.log(`Generated PM-JAY operational seed: ${cases.length} cases, ${preAuths.length} pre-auths, ${claims.length} claims, ${tasks.length} tasks`);
