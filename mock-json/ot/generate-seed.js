const fs = require("fs");
const path = require("path");
const dir = __dirname;

const today = new Date();
const fmt = (d) => d.toISOString().slice(0, 10);
const todayStr = fmt(today);
const tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate() + 1);
const tomorrowStr = fmt(tomorrow);
const yesterday = new Date(today);
yesterday.setDate(yesterday.getDate() - 1);
const yesterdayStr = fmt(yesterday);

function pad(n, l = 3) { return String(n).padStart(l, "0"); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function addMins(time, mins) {
  const [h, m] = time.split(":").map(Number);
  const total = h * 60 + m + mins;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

const rooms = [
  { roomId: "OT-R1", name: "OT-1", status: "Occupied", currentCaseId: "CASE-001" },
  { roomId: "OT-R2", name: "OT-2", status: "Available", currentCaseId: null },
  { roomId: "OT-R3", name: "OT-3", status: "Turnover", currentCaseId: null },
  { roomId: "OT-R4", name: "OT-4", status: "Occupied", currentCaseId: "CASE-004" },
  { roomId: "OT-RE", name: "Emergency OT", status: "Available", currentCaseId: null },
];
fs.writeFileSync(path.join(dir, "ot-rooms.json"), JSON.stringify(rooms, null, 2));

const surgeons = [
  { surgeonId: "SUR-001", name: "Dr. Rajesh Mehta", specialty: "General Surgery", available: true },
  { surgeonId: "SUR-002", name: "Dr. Priya Nair", specialty: "Orthopaedics", available: true },
  { surgeonId: "SUR-003", name: "Dr. Vikram Singh", specialty: "Cardiothoracic", available: false },
  { surgeonId: "SUR-004", name: "Dr. Anjali Desai", specialty: "Obstetrics/Gynae", available: true },
  { surgeonId: "SUR-005", name: "Dr. Arun Krishnan", specialty: "Neurosurgery", available: true },
  { surgeonId: "SUR-006", name: "Dr. Suresh Iyer", specialty: "Urology", available: true },
  { surgeonId: "SUR-007", name: "Dr. Kavita Rao", specialty: "General Surgery", available: true },
  { surgeonId: "SUR-008", name: "Dr. Amit Patel", specialty: "Orthopaedics", available: true },
];
fs.writeFileSync(path.join(dir, "ot-surgeons.json"), JSON.stringify(surgeons, null, 2));

const anaesthetists = [
  { anaesthetistId: "ANA-001", name: "Dr. Sanjay Gupta", shift: "Morning", available: true },
  { anaesthetistId: "ANA-002", name: "Dr. Meera Joshi", shift: "Morning", available: true },
  { anaesthetistId: "ANA-003", name: "Dr. Rahul Sharma", shift: "Afternoon", available: true },
  { anaesthetistId: "ANA-004", name: "Dr. Deepa Menon", shift: "Afternoon", available: false },
  { anaesthetistId: "ANA-005", name: "Dr. Kiran Nambiar", shift: "Night", available: true },
  { anaesthetistId: "ANA-006", name: "Dr. Pooja Agarwal", shift: "Morning", available: true },
];
fs.writeFileSync(path.join(dir, "ot-anaesthetists.json"), JSON.stringify(anaesthetists, null, 2));

const nurses = [
  { nurseId: "OTN-001", name: "Nurse Sunita Reddy", role: "Scrub", available: true },
  { nurseId: "OTN-002", name: "Nurse Anita Verma", role: "Circulating", available: true },
  { nurseId: "OTN-003", name: "Nurse Lakshmi Pillai", role: "Scrub", available: true },
  { nurseId: "OTN-004", name: "Nurse Rekha Das", role: "Recovery", available: true },
  { nurseId: "OTN-005", name: "Nurse Geeta Shah", role: "Circulating", available: true },
  { nurseId: "OTN-006", name: "Nurse Manju Thomas", role: "Scrub", available: true },
  { nurseId: "OTN-007", name: "Nurse Fatima Khan", role: "Recovery", available: true },
  { nurseId: "OTN-008", name: "Nurse Radha Iyer", role: "Circulating", available: true },
];
fs.writeFileSync(path.join(dir, "ot-nurses.json"), JSON.stringify(nurses, null, 2));

const surgeries = [
  { name: "Laparoscopic Cholecystectomy", specialty: "General Surgery", code: "0FT44ZZ", dur: 90, type: "Laparoscopic" },
  { name: "Total Knee Replacement", specialty: "Orthopaedics", code: "0SRC0JZ", dur: 150, type: "Major" },
  { name: "CABG", specialty: "Cardiothoracic", code: "02100Z9", dur: 240, type: "Major" },
  { name: "LSCS", specialty: "Obstetrics/Gynae", code: "10D00Z0", dur: 60, type: "Major" },
  { name: "Craniotomy for Tumour", specialty: "Neurosurgery", code: "00B00ZZ", dur: 300, type: "Major" },
  { name: "TURP", specialty: "Urology", code: "0VT58ZZ", dur: 75, type: "Major" },
  { name: "Open Appendectomy", specialty: "General Surgery", code: "0DTJ0ZZ", dur: 60, type: "Major" },
  { name: "Inguinal Hernia Repair", specialty: "General Surgery", code: "0YQ50ZZ", dur: 45, type: "Minor" },
  { name: "Emergency Laparotomy", specialty: "Emergency", code: "0WJC0ZZ", dur: 120, type: "Major" },
  { name: "Hip Hemiarthroplasty", specialty: "Orthopaedics", code: "0SRB07Z", dur: 120, type: "Major" },
  { name: "Robotic Prostatectomy", specialty: "Urology", code: "0VT04ZZ", dur: 180, type: "Robotic" },
  { name: "Laparoscopic Hysterectomy", specialty: "Obstetrics/Gynae", code: "0UT9FZZ", dur: 120, type: "Laparoscopic" },
];

const patients = [
  ["Rajesh Kumar", "Male", 58, "B+", "IPD-2026-10421", "Ward 3A / Bed 12", "Cholelithiasis"],
  ["Priya Sharma", "Female", 65, "A+", "IPD-2026-10422", "Ward 5B / Bed 4", "Osteoarthritis knee"],
  ["Amit Patel", "Male", 62, "O+", "IPD-2026-10423", "Ward 6A / Bed 8", "Triple vessel CAD"],
  ["Sunita Reddy", "Female", 28, "B+", "IPD-2026-10424", "Labour Ward / L-3", "Cephalopelvic disproportion"],
  ["Vikram Singh", "Male", 45, "AB+", "IPD-2026-10425", "Ward 4C / Bed 2", "Glioblastoma"],
  ["Anita Desai", "Female", 72, "A-", "IPD-2026-10426", "Ward 5A / Bed 6", "BPH"],
  ["Suresh Iyer", "Male", 34, "O-", "IPD-2026-10427", "Ward 2B / Bed 15", "Acute appendicitis"],
  ["Kavita Nair", "Female", 55, "B+", "IPD-2026-10428", "Ward 3B / Bed 9", "Inguinal hernia"],
  ["Rahul Mehta", "Male", 48, "A+", "IPD-2026-10429", "ER / Bed 1", "Perforated viscus"],
  ["Deepa Joshi", "Female", 78, "O+", "IPD-2026-10430", "Ward 5C / Bed 3", "Fracture neck of femur"],
  ["Arun Menon", "Male", 61, "B-", "IPD-2026-10431", "Ward 4A / Bed 11", "Prostate cancer"],
  ["Meera Krishnan", "Female", 42, "AB-", "IPD-2026-10432", "Ward 3C / Bed 7", "Fibroid uterus"],
];

const statuses = ["Scheduled", "Waiting", "Prep in Progress", "In OT", "Closing", "In Recovery", "Completed", "Delayed", "Scheduled", "Scheduled", "Completed", "Scheduled"];
const phases = ["Pre-op", "Sign In", "Time Out", "Surgery", "Sign Out", "Recovery", "Completed", "Pre-op", "Scheduled", "Pre-op", "Completed", "Pre-op"];
const times = ["07:30", "08:00", "09:00", "10:30", "11:00", "13:00", "14:30", "08:30", "16:00", "07:00", "09:30", "15:00"];
const dates = [todayStr, todayStr, todayStr, todayStr, todayStr, todayStr, todayStr, todayStr, todayStr, tomorrowStr, yesterdayStr, tomorrowStr];
const roomIds = ["OT-R1", "OT-R2", "OT-R3", "OT-R4", "OT-R1", "OT-R4", "OT-R2", "OT-R3", "OT-RE", "OT-R2", "OT-R1", "OT-R4"];

const cases = [];
for (let i = 0; i < 12; i++) {
  const p = patients[i];
  const s = surgeries[i];
  const sur = surgeons.find((x) => x.specialty === s.specialty) || surgeons[0];
  const ana = anaesthetists[i % anaesthetists.length];
  const scrub = nurses.filter((n) => n.role === "Scrub")[i % 3];
  const circ = nurses.filter((n) => n.role === "Circulating")[i % 3];
  const room = rooms.find((r) => r.roomId === roomIds[i]);
  const start = times[i];
  const dur = s.dur;
  cases.push({
    caseId: `CASE-${pad(i + 1)}`,
    uhid: `UHID-2026-${pad(10001 + i, 5)}`,
    ipdNo: p[3],
    patientName: p[0],
    age: p[2],
    gender: p[1],
    bloodGroup: p[4],
    wardBed: p[5],
    admittingDiagnosis: p[6],
    surgeryName: s.name,
    procedureCode: s.code,
    specialty: s.specialty,
    category: s.specialty === "Emergency" ? "Emergency" : i % 5 === 0 ? "Urgent" : "Elective",
    surgeryType: s.type,
    estimatedDurationMins: dur,
    roomId: roomIds[i],
    roomName: room.name,
    surgeryDate: dates[i],
    startTime: start,
    endTime: addMins(start, dur),
    primarySurgeonId: sur.surgeonId,
    primarySurgeonName: sur.name,
    assistantSurgeonName: i % 3 === 0 ? "Dr. Sanjay Gupta" : null,
    anaesthetistId: ana.anaesthetistId,
    anaesthetistName: ana.name,
    anaesthesiaType: i % 4 === 0 ? "Spinal" : "General",
    scrubNurseId: scrub.nurseId,
    scrubNurseName: scrub.name,
    circulatingNurseId: circ.nurseId,
    circulatingNurseName: circ.name,
    otTechnicianName: "Tech Ramesh",
    status: statuses[i],
    phase: phases[i] === "Scheduled" ? "Pre-op" : phases[i],
    equipment: i % 2 === 0 ? ["Laparoscopy Tower"] : ["C-Arm"],
    implantRequired: i === 1 || i === 9,
    implantType: i === 1 ? "Knee Prosthesis" : i === 9 ? "Hip Prosthesis" : null,
    bloodPcv: i % 3,
    bloodFfp: i % 2,
    bloodPlatelets: 0,
    bloodWhole: 0,
    icuPostOp: i === 2 || i === 4,
    relevantHistory: "HTN, DM controlled. No known drug allergies.",
    progress: {
      pacDone: i < 8,
      consentSigned: i < 10,
      npoConfirmed: i < 9,
      imagingReady: i < 7,
    },
    isWaitlist: false,
    delayReason: statuses[i] === "Delayed" ? "Anaesthesia delay" : null,
  });
}
fs.writeFileSync(path.join(dir, "ot-cases.json"), JSON.stringify(cases, null, 2));

const waitlist = [
  { waitlistId: "WL-001", uhid: "UHID-2026-10050", patientName: "Sanjay Gupta", surgeryName: "Laparoscopic Appendectomy", specialty: "General Surgery", category: "Urgent", requestedDate: todayStr, urgency: 2 },
  { waitlistId: "WL-002", uhid: "UHID-2026-10051", patientName: "Pooja Agarwal", surgeryName: "Cataract + IOL", specialty: "General Surgery", category: "Elective", requestedDate: tomorrowStr, urgency: 4 },
  { waitlistId: "WL-003", uhid: "UHID-2026-10052", patientName: "Kiran Rao", surgeryName: "ACL Reconstruction", specialty: "Orthopaedics", category: "Elective", requestedDate: todayStr, urgency: 3 },
];
fs.writeFileSync(path.join(dir, "ot-waitlist.json"), JSON.stringify(waitlist, null, 2));

const instruments = [
  { trayId: "TRAY-001", trayName: "General Surgery Major Set", barcode: "CSSD-GS-001", sterility: "Sterile", expiryDate: "2026-09-15", location: "CSSD Store A", contents: ["Scalpel", "Forceps", "Retractors", "Needle holders"], assignedCaseId: "CASE-001" },
  { trayId: "TRAY-002", trayName: "Orthopaedic TKR Set", barcode: "CSSD-ORT-002", sterility: "Sterile", expiryDate: "2026-08-20", location: "CSSD Store B", contents: ["Bone saw", "Osteotomes", "Trial implants"], assignedCaseId: null },
  { trayId: "TRAY-003", trayName: "Laparoscopic Chole Set", barcode: "CSSD-LAP-003", sterility: "Issued", expiryDate: "2026-07-30", location: "OT-1", contents: ["Trocars", "Graspers", "Clip applier"], assignedCaseId: "CASE-001" },
  { trayId: "TRAY-004", trayName: "Neurosurgery Craniotomy", barcode: "CSSD-NEU-004", sterility: "Sterile", expiryDate: "2026-06-01", location: "CSSD Store A", contents: ["Craniotome", "Rongeurs", "Dural hooks"], assignedCaseId: null },
  { trayId: "TRAY-005", trayName: "Obstetric LSCS Set", barcode: "CSSD-OBS-005", sterility: "Processing", expiryDate: "2026-10-01", location: "CSSD Sterilizer", contents: ["Uterine forceps", "Needle holders", "Scissors"], assignedCaseId: null },
  { trayId: "TRAY-006", trayName: "Urology TURP Set", barcode: "CSSD-URO-006", sterility: "Expired", expiryDate: "2026-05-01", location: "CSSD Quarantine", contents: ["Resectoscope", "Ellik evacuator"], assignedCaseId: null },
  { trayId: "TRAY-007", trayName: "Cardiac CABG Set", barcode: "CSSD-CT-007", sterility: "Sterile", expiryDate: "2026-11-15", location: "CSSD Store C", contents: ["Sternal saw", "Cannulae", "Vascular clamps"], assignedCaseId: "CASE-003" },
  { trayId: "TRAY-008", trayName: "Emergency Laparotomy", barcode: "CSSD-EM-008", sterility: "Sterile", expiryDate: "2026-08-05", location: "Emergency OT", contents: ["Bowel clamps", "Retractors", "Suction"], assignedCaseId: null },
];
fs.writeFileSync(path.join(dir, "ot-instruments.json"), JSON.stringify(instruments, null, 2));

const implants = [
  { implantId: "IMP-001", name: "Total Knee Prosthesis - Zimmer", manufacturer: "Zimmer Biomet", batchNo: "ZK2026-4412", udi: "00812345678901", size: "Size 3 Right", expiryDate: "2028-06-15", cost: 185000, recallWarning: false },
  { implantId: "IMP-002", name: "Hip Hemiarthroplasty Stem", manufacturer: "Stryker", batchNo: "ST2026-8821", udi: "00898765432109", size: "Size 2", expiryDate: "2029-03-20", cost: 95000, recallWarning: false },
  { implantId: "IMP-003", name: "Coronary Stent DES", manufacturer: "Abbott", batchNo: "AB2026-1102", udi: "00811223344556", size: "3.5x18mm", expiryDate: "2027-12-01", cost: 65000, recallWarning: false },
  { implantId: "IMP-004", name: "Spinal Fusion Cage", manufacturer: "Medtronic", batchNo: "MD2025-9901", udi: "00855667788990", size: "12mm PEEK", expiryDate: "2026-04-01", cost: 120000, recallWarning: true },
  { implantId: "IMP-005", name: "Mesh Hernia Repair", manufacturer: "Ethicon", batchNo: "ET2026-3300", udi: "00833445566778", size: "15x20cm", expiryDate: "2028-01-10", cost: 22000, recallWarning: false },
  { implantId: "IMP-006", name: "ACL Graft Hamstring", manufacturer: "Arthrex", batchNo: "AR2026-7712", udi: "00899887766554", size: "8mm", expiryDate: "2027-08-25", cost: 45000, recallWarning: false },
  { implantId: "IMP-007", name: "IOL Acrysof", manufacturer: "Alcon", batchNo: "AL2026-5523", udi: "00822334455667", size: "+21.0D", expiryDate: "2030-05-15", cost: 18000, recallWarning: false },
  { implantId: "IMP-008", name: "Prostate Stent", manufacturer: "Boston Scientific", batchNo: "BS2026-1199", udi: "00866778899001", size: "30Fr", expiryDate: "2027-11-30", cost: 35000, recallWarning: false },
];
fs.writeFileSync(path.join(dir, "ot-implants.json"), JSON.stringify(implants, null, 2));

const implantLogs = [
  { logId: "ILOG-001", caseId: "CASE-002", implantId: "IMP-001", implantName: "Total Knee Prosthesis - Zimmer", batchNo: "ZK2026-4412", udi: "00812345678901", implantedSite: "Right knee", implantedBy: "Dr. Priya Nair", implantedAt: new Date().toISOString() },
];
fs.writeFileSync(path.join(dir, "ot-implant-logs.json"), JSON.stringify(implantLogs, null, 2));

function mkItems(labels) {
  return labels.map((label, i) => ({ id: `item-${i}`, label, answer: null, remarks: "" }));
}

const preOpChecklists = cases.slice(0, 8).map((c, i) => ({
  checklistId: `PREOP-${pad(i + 1)}`,
  caseId: c.caseId,
  sections: [
    { title: "Patient Identity & Consent", items: mkItems(["Patient identity verified with 2 identifiers", "Consent form signed", "Consent witnessed and dated", "Patient understands procedure", "Blood group and cross-match done", "Allergy status verified and wristband attached"]) },
    { title: "Pre-Anaesthetic Clearance (PAC)", items: mkItems(["PAC done by anaesthetist", "PAC clearance date recorded", "ASA Grade recorded", "Airway assessment documented"]) },
    { title: "NPO & Medications", items: mkItems(["NPO since documented", "Anticoagulants held", "Insulin protocol followed", "Morning medications reviewed"]) },
    { title: "Site & Skin Prep", items: mkItems(["Site marked", "Laterality confirmed", "Hair removal done", "Skin prep completed"]) },
    { title: "Investigations & Blood", items: mkItems(["Imaging available", "Cross-match complete", "Blood products reserved"]) },
    { title: "Equipment & Implants", items: mkItems(["Special equipment ready", "Implant/prosthesis ready", "CSSD trays available"]) },
    { title: "Nursing Sign-off", items: mkItems(["Checklist completed by nurse", "Entry to OT authorized"]) },
  ],
  completedBy: i < 3 ? "Nurse Sunita Reddy" : null,
  completedAt: i < 3 ? new Date().toISOString() : null,
  blocked: false,
}));
fs.writeFileSync(path.join(dir, "ot-pre-op-checklists.json"), JSON.stringify(preOpChecklists, null, 2));

const whoItems = {
  SignIn: ["Identity confirmed", "Site marked and agreed", "Consent confirmed", "Pulse oximeter on patient", "Known allergy", "Difficult airway/aspiration risk", "Risk of blood loss >500ml", "Team members introduced"],
  TimeOut: ["Team pause before incision", "Confirm patient, site, procedure", "Antibiotic prophylaxis given", "Essential imaging displayed", "Anticipated critical events", "Nursing confirms sterility", "Surgeon reviews critical steps"],
  SignOut: ["Procedure name confirmed", "Instrument count correct", "Sponge count correct", "Needle count correct", "Specimen labelled", "Equipment problems addressed", "Recovery concerns reviewed"],
};

const whoChecklists = [];
let whoSeq = 1;
cases.slice(0, 6).forEach((c) => {
  ["SignIn", "TimeOut", "SignOut"].forEach((type) => {
    whoChecklists.push({
      whoId: `WHO-${pad(whoSeq++)}`,
      caseId: c.caseId,
      type,
      items: mkItems(whoItems[type]),
      signatures: [
        { name: c.primarySurgeonName, role: "Surgeon", signedAt: null },
        { name: c.anaesthetistName, role: "Anaesthetist", signedAt: null },
        { name: c.scrubNurseName, role: "Nurse", signedAt: null },
      ],
      completedAt: null,
    });
  });
});
fs.writeFileSync(path.join(dir, "ot-who-checklists.json"), JSON.stringify(whoChecklists, null, 2));

const anaesthesiaRecords = cases.slice(0, 7).map((c, i) => ({
  recordId: `ANA-${pad(i + 1)}`,
  caseId: c.caseId,
  asaGrade: ["II", "III", "II", "I", "III", "II", "IV"][i],
  airwayAssessment: "Mallampati II, adequate mouth opening",
  fastingStatus: "NPO since midnight",
  inductionAgents: "Propofol 150mg, Fentanyl 100mcg",
  maintenanceAgents: "Sevoflurane 1.5-2%",
  muscleRelaxants: "Atracurium 30mg",
  airwayDevice: "ETT",
  ettSize: "7.5",
  cormackLehane: "Grade II",
  vitals: [
    { time: "08:00", hr: 72, bpSys: 128, bpDia: 78, spo2: 99, etco2: 35 },
    { time: "08:30", hr: 68, bpSys: 120, bpDia: 72, spo2: 98, etco2: 34 },
    { time: "09:00", hr: 75, bpSys: 115, bpDia: 70, spo2: 99, etco2: 36 },
  ],
  fluidsInMl: 1500,
  fluidsOutMl: 400,
  bloodLossMl: i * 50,
  urineOutputMl: 200,
  emergenceNotes: "Smooth emergence, extubated in OT",
  pacuHandover: "Stable vitals, pain controlled",
}));
fs.writeFileSync(path.join(dir, "ot-anaesthesia-records.json"), JSON.stringify(anaesthesiaRecords, null, 2));

const nursingNotes = [];
let noteSeq = 1;
cases.slice(0, 6).forEach((c) => {
  nursingNotes.push(
    { noteId: `NOTE-${pad(noteSeq++)}`, caseId: c.caseId, timestamp: new Date().toISOString(), author: c.scrubNurseName, note: "Patient positioned supine, pressure points padded", noteType: "Positioning" },
    { noteId: `NOTE-${pad(noteSeq++)}`, caseId: c.caseId, timestamp: new Date().toISOString(), author: c.circulatingNurseName, note: "Initial count correct: sponges 10, needles 4, instruments 45", noteType: "Count" },
  );
});
fs.writeFileSync(path.join(dir, "ot-nursing-notes.json"), JSON.stringify(nursingNotes, null, 2));

const recoveryRecords = cases.filter((c) => ["In Recovery", "Completed", "Closing"].includes(c.status)).map((c, i) => ({
  recoveryId: `REC-${pad(i + 1)}`,
  caseId: c.caseId,
  admissionTime: new Date().toISOString(),
  aldreteScores: [
    { time: "10:00", score: 8 },
    { time: "10:15", score: 9 },
    { time: "10:30", score: 10 },
  ],
  vitals: [
    { time: "10:00", hr: 78, bpSys: 122, bpDia: 76, spo2: 97, rr: 14 },
    { time: "10:15", hr: 74, bpSys: 118, bpDia: 72, spo2: 98, rr: 13 },
  ],
  painScores: [{ time: "10:00", nrs: 3 }, { time: "10:30", nrs: 2 }],
  nauseaVomiting: false,
  oxygenRequirement: "2L NC",
  drainOutputMl: 50,
  urineOutputMl: 150,
  dischargeCriteria: mkItems(["Vitals stable x 30 min", "Aldrete ≥ 9", "Pain controlled", "No active bleeding", "Nausea controlled"]),
  disposition: i === 0 ? "In PACU" : "Ready for Ward",
}));
fs.writeFileSync(path.join(dir, "ot-recovery-records.json"), JSON.stringify(recoveryRecords, null, 2));

const charges = cases.slice(0, 10).map((c, i) => {
  const otMins = c.estimatedDurationMins;
  const otCharge = Math.ceil(otMins / 30) * 8500;
  const lines = [
    { lineId: "L1", description: "OT Time Charges", category: "OT", qty: Math.ceil(otMins / 30), rate: 8500, amount: otCharge, waived: false, waiveReason: null },
    { lineId: "L2", description: "Anaesthesia Fee", category: "Anaesthesia", qty: 1, rate: 12000, amount: 12000, waived: false, waiveReason: null },
    { lineId: "L3", description: "Consumables Pack", category: "Consumables", qty: 1, rate: 4500, amount: 4500, waived: false, waiveReason: null },
  ];
  if (c.implantRequired) lines.push({ lineId: "L4", description: c.implantType || "Implant", category: "Implant", qty: 1, rate: 185000, amount: 185000, waived: false, waiveReason: null });
  return {
    chargeId: `CHG-${pad(i + 1)}`,
    caseId: c.caseId,
    status: i < 3 ? "Draft" : i < 7 ? "Reviewed" : "Posted",
    lines,
    packageBilling: i % 4 === 0,
    reviewedBy: i >= 3 ? "Billing Coordinator" : null,
    reviewedAt: i >= 3 ? new Date().toISOString() : null,
  };
});
fs.writeFileSync(path.join(dir, "ot-charges.json"), JSON.stringify(charges, null, 2));

console.log("OT seed files generated:", fs.readdirSync(dir).filter((f) => f.endsWith(".json")).length);
