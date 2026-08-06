const fs = require("fs");
const path = require("path");
const dir = __dirname;

const fmt = (d) => d.toISOString().slice(0, 10);
const today = new Date();
const month = today.toISOString().slice(0, 7);
const weekStart = new Date(today);
weekStart.setDate(today.getDate() - today.getDay() + 1);

const employees = [
  { employeeId: "EMP-001", staffCode: "MED-1001", firstName: "Rajesh", lastName: "Mehta", fullName: "Dr. Rajesh Mehta", dob: "1978-04-12", gender: "M", bloodGroup: "B+", aadhaarMasked: "XXXX-XXXX-4521", panMasked: "ABCPM4521K", phone: "9876543210", email: "rajesh.mehta@medicore.in", emergencyContact: "Mrs. Mehta", emergencyPhone: "9876500001", address: "12 Shivaji Park, Mumbai", department: "General Medicine", designation: "Consultant", employmentType: "Permanent", joinDate: "2015-06-01", reportingManagerId: null, reportingManagerName: "Medical Director", biometricId: "BIO-001", adminUserId: null, isDoctor: true, status: "Active" },
  { employeeId: "EMP-002", staffCode: "MED-1002", firstName: "Priya", lastName: "Nair", fullName: "Dr. Priya Nair", dob: "1982-09-20", gender: "F", bloodGroup: "O+", aadhaarMasked: "XXXX-XXXX-7832", panMasked: "ABCPN7832L", phone: "9876543211", email: "priya.nair@medicore.in", emergencyContact: "Mr. Nair", emergencyPhone: "9876500002", address: "45 Bandra West, Mumbai", department: "Orthopedics", designation: "Specialist", employmentType: "Permanent", joinDate: "2018-03-15", reportingManagerId: "EMP-001", reportingManagerName: "Dr. Rajesh Mehta", biometricId: "BIO-002", adminUserId: null, isDoctor: true, status: "Active" },
  { employeeId: "EMP-003", staffCode: "NUR-2001", firstName: "Sunita", lastName: "Desai", fullName: "Nurse Sunita Desai", dob: "1990-01-08", gender: "F", bloodGroup: "A+", aadhaarMasked: "XXXX-XXXX-3344", panMasked: "ABCSN3344M", phone: "9876543212", email: "sunita.desai@medicore.in", emergencyContact: "Mr. Desai", emergencyPhone: "9876500003", address: "78 Andheri East, Mumbai", department: "Inpatient / Nursing", designation: "Nursing Superintendent", employmentType: "Permanent", joinDate: "2016-08-10", reportingManagerId: null, reportingManagerName: "Hospital Administrator", biometricId: "BIO-003", adminUserId: null, isDoctor: false, status: "Active" },
  { employeeId: "EMP-004", staffCode: "NUR-2002", firstName: "Anita", lastName: "Verma", fullName: "Nurse Anita Verma", dob: "1993-11-25", gender: "F", bloodGroup: "B+", aadhaarMasked: "XXXX-XXXX-5566", panMasked: "ABCAV5566N", phone: "9876543213", email: "anita.verma@medicore.in", emergencyContact: "Mrs. Verma", emergencyPhone: "9876500004", address: "22 Goregaon, Mumbai", department: "ICU / Critical Care", designation: "Staff Nurse", employmentType: "Permanent", joinDate: "2019-02-01", reportingManagerId: "EMP-003", reportingManagerName: "Nurse Sunita Desai", biometricId: "BIO-004", adminUserId: null, isDoctor: false, status: "On Leave" },
  { employeeId: "EMP-005", staffCode: "HR-3001", firstName: "Vikram", lastName: "Rao", fullName: "Mr. Vikram Rao", dob: "1985-07-03", gender: "M", bloodGroup: "O-", aadhaarMasked: "XXXX-XXXX-8899", panMasked: "ABCV R8899P", phone: "9876543214", email: "vikram.rao@medicore.in", emergencyContact: "Mrs. Rao", emergencyPhone: "9876500005", address: "5 Powai, Mumbai", department: "Human Resources", designation: "HR Manager", employmentType: "Permanent", joinDate: "2014-01-20", reportingManagerId: null, reportingManagerName: "Hospital Administrator", biometricId: "BIO-005", adminUserId: "HR-001", isDoctor: false, status: "Active" },
  { employeeId: "EMP-006", staffCode: "ADM-4001", firstName: "Pooja", lastName: "Agarwal", fullName: "Ms. Pooja Agarwal", dob: "1988-12-14", gender: "F", bloodGroup: "AB+", aadhaarMasked: "XXXX-XXXX-1122", panMasked: "ABCPA1122Q", phone: "9876543215", email: "pooja.agarwal@medicore.in", emergencyContact: "Mr. Agarwal", emergencyPhone: "9876500006", address: "33 Malad, Mumbai", department: "Billing & Finance", designation: "Finance Manager", employmentType: "Permanent", joinDate: "2017-05-12", reportingManagerId: null, reportingManagerName: "Hospital Administrator", biometricId: "BIO-006", adminUserId: null, isDoctor: false, status: "Active" },
  { employeeId: "EMP-007", staffCode: "OT-5001", firstName: "Sanjay", lastName: "Gupta", fullName: "Dr. Sanjay Gupta", dob: "1980-06-18", gender: "M", bloodGroup: "A-", aadhaarMasked: "XXXX-XXXX-2233", panMasked: "ABCSG2233R", phone: "9876543216", email: "sanjay.gupta@medicore.in", emergencyContact: "Mrs. Gupta", emergencyPhone: "9876500007", address: "90 Juhu, Mumbai", department: "Anesthesiology", designation: "Consultant Anaesthetist", employmentType: "Permanent", joinDate: "2016-11-01", reportingManagerId: "EMP-001", reportingManagerName: "Dr. Rajesh Mehta", biometricId: "BIO-007", adminUserId: null, isDoctor: true, status: "Active" },
  { employeeId: "EMP-008", staffCode: "REC-6001", firstName: "Rekha", lastName: "Nair", fullName: "Ms. Rekha Nair", dob: "1992-03-30", gender: "F", bloodGroup: "B-", aadhaarMasked: "XXXX-XXXX-4455", panMasked: "ABCRN4455S", phone: "9876543217", email: "rekha.nair@medicore.in", emergencyContact: "Mr. Nair", emergencyPhone: "9876500008", address: "11 Dadar, Mumbai", department: "Reception & Front Office", designation: "Front Desk Executive", employmentType: "Contract", joinDate: "2021-07-01", reportingManagerId: "EMP-005", reportingManagerName: "Mr. Vikram Rao", biometricId: "BIO-008", adminUserId: null, isDoctor: false, status: "Active" },
  { employeeId: "EMP-009", staffCode: "LAB-7001", firstName: "Amit", lastName: "Shah", fullName: "Dr. Amit Shah", dob: "1979-10-05", gender: "M", bloodGroup: "O+", aadhaarMasked: "XXXX-XXXX-6677", panMasked: "ABCAS6677T", phone: "9876543218", email: "amit.shah@medicore.in", emergencyContact: "Mrs. Shah", emergencyPhone: "9876500009", address: "67 Chembur, Mumbai", department: "Laboratory", designation: "Lab Director", employmentType: "Permanent", joinDate: "2013-09-01", reportingManagerId: null, reportingManagerName: "Medical Director", biometricId: "BIO-009", adminUserId: null, isDoctor: true, status: "Active" },
  { employeeId: "EMP-010", staffCode: "HR-3002", firstName: "Neha", lastName: "Kulkarni", fullName: "Ms. Neha Kulkarni", dob: "1994-08-22", gender: "F", bloodGroup: "A+", aadhaarMasked: "XXXX-XXXX-7788", panMasked: "ABCNK7788U", phone: "9876543219", email: "neha.kulkarni@medicore.in", emergencyContact: "Mr. Kulkarni", emergencyPhone: "9876500010", address: "3 Vikhroli, Mumbai", department: "Human Resources", designation: "HR Executive", employmentType: "Permanent", joinDate: "2020-04-15", reportingManagerId: "EMP-005", reportingManagerName: "Mr. Vikram Rao", biometricId: "BIO-010", adminUserId: null, isDoctor: false, status: "Active" },
  { employeeId: "EMP-011", staffCode: "NUR-2003", firstName: "Lakshmi", lastName: "Pillai", fullName: "Nurse Lakshmi Pillai", dob: "1991-05-17", gender: "F", bloodGroup: "B+", aadhaarMasked: "XXXX-XXXX-9900", panMasked: "ABCLP9900V", phone: "9876543220", email: "lakshmi.pillai@medicore.in", emergencyContact: "Mr. Pillai", emergencyPhone: "9876500011", address: "44 Thane, Mumbai", department: "Operation Theatre", designation: "OT Nurse", employmentType: "Permanent", joinDate: "2018-10-20", reportingManagerId: "EMP-003", reportingManagerName: "Nurse Sunita Desai", biometricId: "BIO-011", adminUserId: null, isDoctor: false, status: "Active" },
  { employeeId: "EMP-012", staffCode: "IT-8001", firstName: "Karan", lastName: "Iyer", fullName: "Mr. Karan Iyer", dob: "1987-02-11", gender: "M", bloodGroup: "O+", aadhaarMasked: "XXXX-XXXX-1010", panMasked: "ABCKI1010W", phone: "9876543221", email: "karan.iyer@medicore.in", emergencyContact: "Mrs. Iyer", emergencyPhone: "9876500012", address: "8 BKC, Mumbai", department: "IT & Systems", designation: "IT Administrator", employmentType: "Permanent", joinDate: "2015-12-01", reportingManagerId: null, reportingManagerName: "Hospital Administrator", biometricId: "BIO-012", adminUserId: null, isDoctor: false, status: "Active" },
];

fs.writeFileSync(path.join(dir, "employees.json"), JSON.stringify(employees, null, 2));

const education = employees.flatMap((e, i) => [
  { educationId: `EDU-${String(i * 2 + 1).padStart(3, "0")}`, employeeId: e.employeeId, degree: e.isDoctor ? "MBBS" : "B.Sc Nursing", institution: "Mumbai University", year: 2010 + (i % 5), registrationNo: e.isDoctor ? `MCI-${10000 + i}` : undefined },
  { educationId: `EDU-${String(i * 2 + 2).padStart(3, "0")}`, employeeId: e.employeeId, degree: e.isDoctor ? "MD / MS" : "Diploma", institution: "TN Medical College", year: 2014 + (i % 4) },
].filter((x) => x.degree));
fs.writeFileSync(path.join(dir, "education.json"), JSON.stringify(education, null, 2));

const bankDetails = employees.map((e, i) => ({
  employeeId: e.employeeId,
  accountNumber: `50100${String(100000 + i).slice(-6)}`,
  ifsc: "HDFC0001234",
  bankName: "HDFC Bank",
  uan: `1000${String(10000000 + i)}`,
  esicNumber: i % 3 === 0 ? `ESIC${10000 + i}` : "",
}));
fs.writeFileSync(path.join(dir, "bankDetails.json"), JSON.stringify(bankDetails, null, 2));

const rosters = [];
employees.slice(0, 8).forEach((e, i) => {
  rosters.push({ rosterId: `RST-${String(i + 1).padStart(3, "0")}`, weekStart: fmt(weekStart), department: e.department, shift: ["Morning", "Afternoon", "Night"][i % 3], employeeId: e.employeeId, employeeName: e.fullName });
});
fs.writeFileSync(path.join(dir, "rosters.json"), JSON.stringify(rosters, null, 2));

const attendance = [];
for (let d = 0; d < 7; d++) {
  const date = new Date(weekStart);
  date.setDate(date.getDate() + d);
  const dateStr = fmt(date);
  employees.forEach((e, i) => {
    const isLeave = e.employeeId === "EMP-004" && d >= 2;
    attendance.push({
      attendanceId: `ATT-${dateStr}-${e.employeeId}`,
      employeeId: e.employeeId,
      employeeName: e.fullName,
      date: dateStr,
      punchIn: isLeave ? null : "08:0" + (i % 5),
      punchOut: isLeave ? null : "17:" + String(10 + (i % 40)).padStart(2, "0"),
      source: i % 4 === 0 ? "App" : "Biometric",
      lateMins: i % 5 === 0 ? 12 : 0,
      earlyOutMins: 0,
      status: isLeave ? "On Leave" : i % 11 === 0 ? "Absent" : "Present",
    });
  });
}
fs.writeFileSync(path.join(dir, "attendance.json"), JSON.stringify(attendance, null, 2));

const leaveBalances = employees.map((e) => ({
  employeeId: e.employeeId,
  pl: 12 + (e.employeeId.charCodeAt(4) % 5),
  sl: 8,
  cl: 6,
  el: 15,
  ml: e.gender === "F" ? 180 : 0,
}));
fs.writeFileSync(path.join(dir, "leaveBalances.json"), JSON.stringify(leaveBalances, null, 2));

const leaveRequests = [
  { requestId: "LV-001", employeeId: "EMP-004", employeeName: "Nurse Anita Verma", leaveType: "SL", fromDate: fmt(new Date(today.getTime() - 2 * 86400000)), toDate: fmt(new Date(today.getTime() + 2 * 86400000)), halfDay: false, reason: "Viral fever", status: "Approved", approverName: "Nurse Sunita Desai", appliedAt: fmt(new Date(today.getTime() - 5 * 86400000)) },
  { requestId: "LV-002", employeeId: "EMP-008", employeeName: "Ms. Rekha Nair", leaveType: "CL", fromDate: fmt(new Date(today.getTime() + 5 * 86400000)), toDate: fmt(new Date(today.getTime() + 5 * 86400000)), halfDay: true, reason: "Personal work", status: "Pending", approverName: null, appliedAt: fmt(today) },
  { requestId: "LV-003", employeeId: "EMP-002", employeeName: "Dr. Priya Nair", leaveType: "PL", fromDate: fmt(new Date(today.getTime() + 14 * 86400000)), toDate: fmt(new Date(today.getTime() + 18 * 86400000)), halfDay: false, reason: "Family function", status: "Pending", approverName: null, appliedAt: fmt(today) },
];
fs.writeFileSync(path.join(dir, "leaveRequests.json"), JSON.stringify(leaveRequests, null, 2));

const payrollRuns = [
  { runId: "PR-2025-05", month: "2025-05", status: "Posted", runBy: "Mr. Vikram Rao", totalGross: 4850000, totalDeductions: 620000, totalNet: 4230000, createdAt: "2025-06-01T10:00:00" },
  { runId: `PR-${month}`, month, status: "Preview", runBy: "Mr. Vikram Rao", totalGross: 4920000, totalDeductions: 635000, totalNet: 4285000, createdAt: `${month}-28T09:00:00` },
];
fs.writeFileSync(path.join(dir, "payrollRuns.json"), JSON.stringify(payrollRuns, null, 2));

function payrollLine(runId, e, i) {
  const basic = 35000 + i * 8000;
  const hra = Math.round(basic * 0.4);
  const da = Math.round(basic * 0.2);
  const allowances = 5000 + (i % 3) * 2000;
  const ot = (i % 4) * 1500;
  const gross = basic + hra + da + allowances + ot;
  const pf = Math.round(basic * 0.12);
  const esic = gross <= 21000 ? Math.round(gross * 0.0075) : 0;
  const pt = 200;
  const tds = gross > 50000 ? Math.round(gross * 0.05) : 0;
  const advance = i % 5 === 0 ? 5000 : 0;
  const netPay = gross - pf - esic - pt - tds - advance;
  return { lineId: `${runId}-${e.employeeId}`, runId, employeeId: e.employeeId, employeeName: e.fullName, basic, hra, da, allowances, ot, gross, pf, esic, pt, tds, advance, netPay };
}

const payrollLines = payrollRuns.flatMap((run) => employees.map((e, i) => payrollLine(run.runId, e, i)));
fs.writeFileSync(path.join(dir, "payrollLines.json"), JSON.stringify(payrollLines, null, 2));

const salarySlips = payrollLines.filter((l) => l.runId === "PR-2025-05").map((l) => ({
  slipId: `SLIP-${l.runId}-${l.employeeId}`,
  runId: l.runId,
  employeeId: l.employeeId,
  employeeName: l.employeeName,
  month: "2025-05",
  generatedAt: "2025-06-02T08:00:00",
  emailed: l.employeeId.charCodeAt(4) % 2 === 0,
  lineSnapshot: { employeeId: l.employeeId, employeeName: l.employeeName, basic: l.basic, hra: l.hra, da: l.da, allowances: l.allowances, ot: l.ot, gross: l.gross, pf: l.pf, esic: l.esic, pt: l.pt, tds: l.tds, advance: l.advance, netPay: l.netPay },
}));
fs.writeFileSync(path.join(dir, "salarySlips.json"), JSON.stringify(salarySlips, null, 2));

const doctors = employees.filter((e) => e.isDoctor);
const credentials = doctors.map((e, i) => ({
  credentialId: `CRED-${String(i + 1).padStart(3, "0")}`,
  employeeId: e.employeeId,
  employeeName: e.fullName,
  council: "Maharashtra Medical Council",
  registrationNo: `MMC-${2010 + i}-${1000 + i}`,
  specialty: e.department,
  privileges: ["OPD Consultation", "IPD Admission", "Procedure - Minor", i % 2 === 0 ? "Procedure - Major" : "OT Assistance"].filter(Boolean),
  status: i === 1 ? "Pending Renewal" : "Granted",
  expiryDate: fmt(new Date(today.getTime() + (30 + i * 45) * 86400000)),
  renewalDueDate: fmt(new Date(today.getTime() + (15 + i * 30) * 86400000)),
}));
fs.writeFileSync(path.join(dir, "credentials.json"), JSON.stringify(credentials, null, 2));

const cmeRecords = doctors.flatMap((e, i) => [
  { cmeId: `CME-${i * 2 + 1}`, employeeId: e.employeeId, employeeName: e.fullName, event: "NABH Patient Safety Workshop", hours: 4, points: 4, date: "2025-03-15", certificateRef: "CERT-NABH-2025", mandatory: true },
  { cmeId: `CME-${i * 2 + 2}`, employeeId: e.employeeId, employeeName: e.fullName, event: "ACLS Refresher", hours: 8, points: 8, date: "2025-01-20", certificateRef: "CERT-ACLS-2025", mandatory: true },
]);
fs.writeFileSync(path.join(dir, "cmeRecords.json"), JSON.stringify(cmeRecords, null, 2));

const appraisalCycles = [{ cycleId: "APC-2025", name: "Annual Appraisal FY 2024-25", period: "Apr 2024 – Mar 2025", status: "Open" }];
fs.writeFileSync(path.join(dir, "appraisalCycles.json"), JSON.stringify(appraisalCycles, null, 2));

const appraisals = employees.slice(0, 6).map((e, i) => ({
  appraisalId: `APR-${e.employeeId}`,
  cycleId: "APC-2025",
  employeeId: e.employeeId,
  employeeName: e.fullName,
  kras: [
    { title: "Clinical / Job Quality", weight: 40, kpiScore: 4 + (i % 2), selfRating: 4, managerRating: 4 },
    { title: "Teamwork & Communication", weight: 25, kpiScore: 3 + (i % 2), selfRating: 4, managerRating: 3 },
    { title: "Compliance & Documentation", weight: 20, kpiScore: 4, selfRating: 5, managerRating: 4 },
    { title: "Initiative & Learning", weight: 15, kpiScore: 3, selfRating: 3, managerRating: 4 },
  ],
  peerRating: 3.5 + (i % 3) * 0.5,
  finalBand: ["Outstanding", "Exceeds", "Meets", "Meets", "Exceeds", "Meets"][i],
  managerComments: "Consistent performer with scope for leadership growth.",
}));
fs.writeFileSync(path.join(dir, "appraisals.json"), JSON.stringify(appraisals, null, 2));

const recruitment = [
  {
    jobId: "JOB-001", title: "Staff Nurse - ICU", department: "ICU / Critical Care", openings: 2,
    candidates: [
      { candidateId: "CAND-001", name: "Meera Joshi", email: "meera.j@email.com", phone: "9988776655", experienceYears: 3, stage: "Interview", interviewNotes: "Strong ICU experience at Lilavati", appliedAt: "2025-05-10" },
      { candidateId: "CAND-002", name: "Rahul Sharma", email: "rahul.s@email.com", phone: "9988776656", experienceYears: 2, stage: "Screening", interviewNotes: "", appliedAt: "2025-05-18" },
      { candidateId: "CAND-003", name: "Deepa Menon", email: "deepa.m@email.com", phone: "9988776657", experienceYears: 5, stage: "Offer", interviewNotes: "Recommended by HOD", appliedAt: "2025-04-28" },
    ],
  },
  {
    jobId: "JOB-002", title: "HR Executive", department: "Human Resources", openings: 1,
    candidates: [
      { candidateId: "CAND-004", name: "Arjun Patel", email: "arjun.p@email.com", phone: "9988776658", experienceYears: 4, stage: "Applied", interviewNotes: "", appliedAt: "2025-06-01" },
      { candidateId: "CAND-005", name: "Sneha Reddy", email: "sneha.r@email.com", phone: "9988776659", experienceYears: 6, stage: "Onboarding", interviewNotes: "Offer accepted", appliedAt: "2025-04-15" },
    ],
  },
];
fs.writeFileSync(path.join(dir, "recruitment.json"), JSON.stringify(recruitment, null, 2));

const trainingSessions = [
  { sessionId: "TRN-001", title: "Fire Safety Drill", type: "Fire", date: fmt(new Date(today.getTime() + 3 * 86400000)), startTime: "10:00", endTime: "12:00", venue: "Hospital Auditorium", capacity: 80, mandatory: true, attendeeIds: ["EMP-003", "EMP-004", "EMP-008", "EMP-011"] },
  { sessionId: "TRN-002", title: "NABH Standards Refresher", type: "NABH", date: fmt(new Date(today.getTime() + 10 * 86400000)), startTime: "14:00", endTime: "17:00", venue: "Conference Room A", capacity: 40, mandatory: true, attendeeIds: ["EMP-001", "EMP-002", "EMP-005"] },
  { sessionId: "TRN-003", title: "POSH Awareness", type: "POSH", date: fmt(new Date(today.getTime() + 7 * 86400000)), startTime: "11:00", endTime: "13:00", venue: "Training Hall", capacity: 60, mandatory: true, attendeeIds: [] },
  { sessionId: "TRN-004", title: "BLS Certification", type: "BLS", date: fmt(new Date(today.getTime() + 14 * 86400000)), startTime: "09:00", endTime: "16:00", venue: "Simulation Lab", capacity: 20, mandatory: false, attendeeIds: ["EMP-004", "EMP-011"] },
];
fs.writeFileSync(path.join(dir, "trainingSessions.json"), JSON.stringify(trainingSessions, null, 2));

const clearanceTemplate = [
  { key: "dept", label: "Department Head", cleared: false, clearedBy: null },
  { key: "it", label: "IT & Assets", cleared: false, clearedBy: null },
  { key: "hr", label: "HR", cleared: false, clearedBy: null },
  { key: "finance", label: "Finance / F&F", cleared: false, clearedBy: null },
  { key: "library", label: "Library / Records", cleared: false, clearedBy: null },
];

const exitCases = [
  { caseId: "EXIT-001", employeeId: "EMP-008", employeeName: "Ms. Rekha Nair", resignationDate: "2025-05-20", noticePeriodDays: 30, lastWorkingDay: "2025-06-19", clearance: clearanceTemplate.map((c, i) => ({ ...c, cleared: i < 2, clearedBy: i < 2 ? "Mr. Vikram Rao" : null })), ffAmount: 45000, nocStatus: "Pending", exitInterview: "Relocating to Pune.", status: "Open" },
];
fs.writeFileSync(path.join(dir, "exitCases.json"), JSON.stringify(exitCases, null, 2));

const documents = employees.flatMap((e, i) => [
  { documentId: `DOC-${i * 3 + 1}`, employeeId: e.employeeId, employeeName: e.fullName, category: "Appointment Letter", fileName: `${e.staffCode}-appointment.pdf`, uploadedAt: e.joinDate, expiryDate: null, verified: true },
  { documentId: `DOC-${i * 3 + 2}`, employeeId: e.employeeId, employeeName: e.fullName, category: "ID Proof", fileName: `${e.staffCode}-aadhaar.pdf`, uploadedAt: e.joinDate, expiryDate: null, verified: true },
  { documentId: `DOC-${i * 3 + 3}`, employeeId: e.employeeId, employeeName: e.fullName, category: "Police Verification", fileName: `${e.staffCode}-pv.pdf`, uploadedAt: e.joinDate, expiryDate: fmt(new Date(today.getTime() + (i % 4) * 90 * 86400000)), verified: i % 3 !== 0 },
]);
fs.writeFileSync(path.join(dir, "documents.json"), JSON.stringify(documents, null, 2));

console.log("HR seed files generated.");
