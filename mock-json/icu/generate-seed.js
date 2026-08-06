const fs = require("fs");
const path = require("path");
const dir = __dirname;
const today = "2026-06-08";
const now = () => new Date().toISOString();

const names = [
  ["Rajesh Kumar", "Male", 58], ["Priya Sharma", "Female", 45], ["Amit Patel", "Male", 62],
  ["Sunita Reddy", "Female", 51], ["Vikram Singh", "Male", 67], ["Anita Desai", "Female", 39],
  ["Suresh Iyer", "Male", 55], ["Kavita Nair", "Female", 48], ["Rahul Mehta", "Male", 71],
  ["Deepa Joshi", "Female", 42], ["Arun Menon", "Male", 63], ["Meera Krishnan", "Female", 36],
  ["Sanjay Gupta", "Male", 59], ["Pooja Agarwal", "Female", 44], ["Kiran Rao", "Male", 52],
];
const neonates = [
  ["Baby of Priya", "Female", 0], ["Baby of Kavita", "Male", 0], ["Baby of Meera", "Female", 0],
];
const doctors = ["Dr. Sharma", "Dr. Patel", "Dr. Iyer", "Dr. Nair", "Dr. Gupta"];
const nurses = ["Nurse Desai", "Nurse Reddy", "Nurse Joshi", "Nurse Mehta", "Nurse Agarwal", "Nurse Rao"];
const unitTypes = ["ICU", "ICU", "ICU", "ICU", "ICU", "ICU", "ICU", "HDU", "HDU", "HDU", "HDU", "NICU", "NICU", "NICU", "NICU"];
const diagnoses = ["ARDS", "Septic Shock", "Post-op CABG", "Pneumonia", "AKI", "GI Bleed", "Trauma", "Stroke", "DKA", "Pancreatitis", "PE", "Preterm RDS", "NEC", "Sepsis Neonatal", "HIE"];

function pad(n, l = 3) { return String(n).padStart(l, "0"); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function isoHoursAgo(h) { return new Date(Date.now() - h * 3600000).toISOString(); }

// Units
const units = [
  { unitId: "UNIT-ICU", unitName: "Medical ICU", unitType: "ICU", totalBeds: 12, occupiedBeds: 8 },
  { unitId: "UNIT-HDU", unitName: "High Dependency Unit", unitType: "HDU", totalBeds: 8, occupiedBeds: 4 },
  { unitId: "UNIT-NICU", unitName: "Neonatal ICU", unitType: "NICU", totalBeds: 10, occupiedBeds: 4 },
];
fs.writeFileSync(path.join(dir, "icuUnits.json"), JSON.stringify(units, null, 2));

// Staff
const staff = [
  ...doctors.map((name, i) => ({ staffId: `DOC-${pad(i + 1)}`, name, role: i < 2 ? "Neonatologist" : "ICU Doctor", unitAssignment: i < 2 ? ["NICU"] : ["ICU", "HDU"] })),
  ...nurses.map((name, i) => ({ staffId: `NRS-${pad(i + 1)}`, name, role: i === 0 ? "Charge Nurse" : "ICU Nurse", unitAssignment: ["ICU", "HDU", "NICU"] })),
  { staffId: "RT-001", name: "RT Kumar", role: "Respiratory Therapist", unitAssignment: ["ICU", "HDU"] },
  { staffId: "BIL-001", name: "Billing Coordinator Singh", role: "Billing Coordinator", unitAssignment: ["ICU", "HDU", "NICU"] },
];
fs.writeFileSync(path.join(dir, "icuStaff.json"), JSON.stringify(staff, null, 2));

const histories = [
  "Known HTN and T2DM. Admitted from ED with acute hypoxemic respiratory failure; intubated in casualty.",
  "CKD stage 3, prior UTI. Presented with septic shock — broad-spectrum antibiotics started in ward.",
  "Post-CABG day 2 from cardiac OT. On inotropic support; chest drains patent.",
  "Asthma, hypothyroidism. Community-acquired pneumonia with type 2 respiratory failure.",
  "Glioblastoma on steroids. Post-craniotomy monitoring; seizure precautions in place.",
  "BPH, AF on anticoagulation. Acute urinary retention with urosepsis.",
  "Previously healthy. Acute appendicitis — lap appendectomy complicated by peritonitis.",
  "COPD GOLD III. Inguinal hernia repair planned; admitted for optimization.",
  "Perforated viscus — emergency laparotomy; ongoing vasopressor requirement.",
  "Fracture neck of femur after fall. Awaiting ortho fixation; DVT prophylaxis held.",
  "Prostate cancer on hormonal therapy. Post-TURP bleeding risk monitoring.",
  "Fibroid uterus, anemia. Elective hysterectomy — post-op ICU observation.",
  "Preterm 32w — RDS. Surfactant given; CPAP weaning trial.",
  "NEC suspected — NPO, TPN, surgical review pending.",
  "Perinatal asphyxia — therapeutic hypothermia protocol initiated.",
];
const allergyList = ["NKDA", "Penicillin", "Sulfa drugs", "NKDA", "Aspirin", "NKDA", "Latex", "NKDA", "NKDA", "Warfarin interaction caution", "NKDA", "NKDA", "NKDA", "NKDA", "NKDA"];
const comorbiditySets = [
  ["HTN", "DM"], ["CKD"], ["CAD", "Post-op"], ["Asthma"], ["Brain tumour"], ["AF", "BPH"], [], ["COPD"], [], ["Osteoporosis"], ["Ca prostate"], ["Anemia"], ["Prematurity"], ["NEC risk"], ["HIE"]];

// Patients
const patients = [];
for (let i = 0; i < 15; i++) {
  const isNicu = unitTypes[i] === "NICU";
  const n = isNicu ? neonates[(i - 11) % neonates.length] : names[i];
  const vent = !isNicu && i < 8;
  patients.push({
    icuEncounterId: `ENC-${pad(i + 1)}`,
    uhid: `UH-2025-${pad(i + 1, 5)}`,
    ipdNo: `IPD-2026-${pad(10400 + i)}`,
    patientName: n[0],
    age: isNicu ? 0 : n[2],
    gender: n[1],
    unitType: unitTypes[i],
    bedNumber: `${unitTypes[i]}-${pad((i % 8) + 1, 2)}`,
    admissionDate: isoHoursAgo(24 * (3 + (i % 5))),
    primaryDiagnosis: diagnoses[i],
    attendingDoctor: pick(doctors),
    codeStatus: i === 4 ? "DNR" : "Full Code",
    ventilated: vent,
    sedated: vent && i % 2 === 0,
    isolation: i === 2,
    status: ["Critical", "Serious", "Stable", "Improving"][i % 4],
    lastBradenScore: i < 12 ? 8 + (i % 10) : null,
    lastBradenRiskLevel: i < 12 ? (i % 4 === 0 ? "High Risk" : i % 3 === 0 ? "Moderate Risk" : "Mild Risk") : null,
    camIcuResult: i < 3 ? "Positive" : i < 6 ? "Negative" : null,
    deliriumSubtype: i === 0 ? "Hyperactive" : i === 1 ? "Hypoactive" : i === 2 ? "Mixed" : null,
    allergies: allergyList[i],
    comorbidities: comorbiditySets[i],
    clinicalHistory: histories[i],
    hospitalCourseSummary: `Day ${3 + (i % 5)} ICU: ${diagnoses[i]} — ${["improving on lung-protective ventilation", "stable on noradrenaline taper", "extubation planned", "mobilizing with physio", "family updated"][i % 5]}.`,
  });
}
fs.writeFileSync(path.join(dir, "icuPatients.json"), JSON.stringify(patients, null, 2));

// Hourly flowsheets
const flowsheets = [];
let fid = 1;
for (const p of patients.filter((x) => x.unitType !== "NICU")) {
  for (let h = 0; h < 6; h++) {
    const gcs = 10 + (h % 4);
    flowsheets.push({
      flowsheetId: `FS-${pad(fid++)}`,
      icuEncounterId: p.icuEncounterId,
      uhid: p.uhid,
      recordedAt: isoHoursAgo(h * 4),
      recordedBy: pick(nurses),
      shiftPeriod: h < 3 ? "Day" : "Night",
      gcsTotal: gcs,
      gcsEye: Math.min(4, gcs - 2),
      gcsVerbal: 2,
      gcsMotor: Math.max(1, gcs - 4),
      rass: p.sedated ? -2 : 0,
      hr: 80 + (h % 20),
      bpSystolic: 110 + (h % 15),
      bpDiastolic: 65 + (h % 10),
      spo2: 94 + (h % 5),
      temp: 37 + (h % 3) * 0.2,
      respiratoryRate: 18 + (h % 6),
      camIcuResult: p.camIcuResult,
      deliriumSubtype: p.deliriumSubtype,
      nursingInterventions: ["Turning", "Oral care", "Suction"],
      skinIntegrityNote: "Intact",
    });
  }
}
fs.writeFileSync(path.join(dir, "hourlyFlowsheets.json"), JSON.stringify(flowsheets, null, 2));

// Ventilator params
const ventParams = patients.filter((p) => p.ventilated).map((p, i) => ({
  paramId: `VP-${pad(i + 1)}`,
  icuEncounterId: p.icuEncounterId,
  uhid: p.uhid,
  recordedAt: isoHoursAgo(1),
  mode: "SIMV",
  fio2: 40 + i * 5,
  peep: 8 + (i % 4),
  tidalVolume: 450,
  respiratoryRate: 16,
  pip: 22,
  pfRatio: 120 + i * 20,
}));
fs.writeFileSync(path.join(dir, "ventilatorParams.json"), JSON.stringify(ventParams, null, 2));

// MAR
const mar = [];
let mid = 1;
for (const p of patients.slice(0, 10)) {
  mar.push({ marId: `MAR-${pad(mid++)}`, icuEncounterId: p.icuEncounterId, uhid: p.uhid, medicationName: "Norepinephrine", dose: "0.1 mcg/kg/min", route: "IV", frequency: "Continuous", scheduledAt: isoHoursAgo(0), status: "Administered", group: "High-Alert", highAlert: true, administeredBy: pick(nurses), secondCheckBy: pick(nurses) });
  mar.push({ marId: `MAR-${pad(mid++)}`, icuEncounterId: p.icuEncounterId, uhid: p.uhid, medicationName: "Piperacillin-Tazobactam", dose: "4.5g", route: "IV", frequency: "Q8H", scheduledAt: isoHoursAgo(2), status: "Scheduled", group: "Routine", highAlert: false, administeredBy: null, secondCheckBy: null });
  mar.push({ marId: `MAR-${pad(mid++)}`, icuEncounterId: p.icuEncounterId, uhid: p.uhid, medicationName: "Propofol", dose: "50mg/hr", route: "IV", frequency: "Continuous", scheduledAt: isoHoursAgo(0), status: "Administered", group: "Continuous", highAlert: false, administeredBy: pick(nurses), secondCheckBy: null });
}
fs.writeFileSync(path.join(dir, "icuMAR.json"), JSON.stringify(mar, null, 2));

// Fluid balance
const fluidBalance = patients.slice(0, 8).map((p, i) => ({
  balanceId: `FB-${pad(i + 1)}`,
  icuEncounterId: p.icuEncounterId,
  uhid: p.uhid,
  shiftDate: today,
  shiftPeriod: "Day",
  intakeMl: 1200 + i * 100,
  outputMl: 900 + i * 80,
  balanceMl: 300 + i * 20,
  ivFluidsMl: 800,
  oralMl: 200,
  urineMl: 700,
  drainMl: 100,
}));
fs.writeFileSync(path.join(dir, "fluidBalance.json"), JSON.stringify(fluidBalance, null, 2));

// Device days
const devices = [];
let did = 1;
for (const p of patients.slice(0, 10)) {
  devices.push({ deviceId: `DEV-${pad(did++)}`, icuEncounterId: p.icuEncounterId, uhid: p.uhid, deviceType: "Central Line", insertionDate: isoHoursAgo(72), site: "Right IJV", insertedBy: pick(doctors), active: true, dayCount: 3 });
  if (p.ventilated) devices.push({ deviceId: `DEV-${pad(did++)}`, icuEncounterId: p.icuEncounterId, uhid: p.uhid, deviceType: "ETT", insertionDate: isoHoursAgo(48), site: "Oral", insertedBy: pick(doctors), active: true, dayCount: 2 });
  devices.push({ deviceId: `DEV-${pad(did++)}`, icuEncounterId: p.icuEncounterId, uhid: p.uhid, deviceType: "Urinary Catheter", insertionDate: isoHoursAgo(96), site: "Urethral", insertedBy: pick(nurses), active: true, dayCount: 4 });
}
fs.writeFileSync(path.join(dir, "deviceDays.json"), JSON.stringify(devices, null, 2));

// Daily goals
const dailyGoals = patients.slice(0, 10).map((p, i) => ({
  goalId: `DG-${pad(i + 1)}`,
  icuEncounterId: p.icuEncounterId,
  uhid: p.uhid,
  goalDate: today,
  assessBreathing: true,
  spontaneousBreathingTrial: p.ventilated && i % 2 === 0,
  choiceSedation: true,
  deliriumMonitoring: true,
  earlyMobilization: i % 3 === 0,
  familyEngagement: i % 2 === 0,
  notes: "",
}));
fs.writeFileSync(path.join(dir, "dailyGoals.json"), JSON.stringify(dailyGoals, null, 2));

// Critical alerts
const alerts = [
  { alertId: "ALT-001", icuEncounterId: "ENC-001", uhid: "UH-2025-00001", patientName: "Rajesh Kumar", bedNumber: "ICU-01", priority: "P1", message: "TRANSFUSION REACTION — Febrile Non-Haemolytic — Rajesh Kumar — ICU-01", createdAt: isoHoursAgo(2), resolved: false, resolvedAt: null },
  { alertId: "ALT-002", icuEncounterId: "ENC-001", uhid: "UH-2025-00001", patientName: "Rajesh Kumar", bedNumber: "ICU-01", priority: "P2", message: "Delirium detected — Hyperactive — Review sedation, reorientation, and non-pharmacological interventions.", createdAt: isoHoursAgo(4), resolved: false, resolvedAt: null },
  { alertId: "ALT-003", icuEncounterId: "ENC-002", uhid: "UH-2025-00002", patientName: "Priya Sharma", bedNumber: "ICU-02", priority: "P1", message: "Critical Lactate: 4.5 mmol/L — evaluate for tissue hypoperfusion.", createdAt: isoHoursAgo(1), resolved: false, resolvedAt: null },
  { alertId: "ALT-004", icuEncounterId: "ENC-005", uhid: "UH-2025-00005", patientName: "Vikram Singh", bedNumber: "ICU-05", priority: "P3", message: "Family communication overdue — Vikram Singh — last contact 52 hours ago.", createdAt: isoHoursAgo(0.5), resolved: false, resolvedAt: null },
  { alertId: "ALT-005", icuEncounterId: "ENC-003", uhid: "UH-2025-00003", patientName: "Amit Patel", bedNumber: "ICU-03", priority: "P1", message: "Code Blue documented — ROSC achieved", createdAt: isoHoursAgo(6), resolved: true, resolvedAt: isoHoursAgo(5) },
  { alertId: "ALT-006", icuEncounterId: "ENC-004", uhid: "UH-2025-00004", patientName: "Sunita Reddy", bedNumber: "ICU-04", priority: "P2", message: "High pressure injury risk — Braden Score 9 — review prevention plan.", createdAt: isoHoursAgo(3), resolved: false, resolvedAt: null },
];
fs.writeFileSync(path.join(dir, "criticalAlerts.json"), JSON.stringify(alerts, null, 2));

// CAM-ICU screenings (20)
const camResults = ["Positive", "Positive", "Positive", "Positive", "Positive", "Positive", "Positive", "Negative", "Negative", "Negative", "Negative", "Negative", "Negative", "Negative", "Negative", "Negative", "UATR", "UATR", "UATR", "Positive"];
const camSubtypes = ["Hyperactive", "Hypoactive", "Mixed", "Hyperactive", "Hypoactive", "Mixed", "Hyperactive", null, null, null, null, null, null, null, null, null, null, null, null, "Hypoactive"];
const camIcuScreenings = camResults.map((result, i) => {
  const p = patients[i % 8];
  const f1 = result !== "Negative" || i < 7;
  const f2 = result === "Positive" || result === "UATR";
  return {
    screeningId: `CAM-${pad(i + 1)}`,
    icuEncounterId: p.icuEncounterId,
    uhid: p.uhid,
    performedAt: isoHoursAgo(i * 6),
    performedBy: pick(nurses),
    feature1Positive: f1,
    feature2ErrorCount: f2 ? 3 : 0,
    feature2Positive: f2,
    rass: result === "UATR" ? -4 : p.sedated ? -2 : 1,
    feature3Positive: result === "Positive",
    feature4ErrorCount: result === "Positive" ? 2 : 0,
    feature4Positive: result === "Positive",
    result,
    deliriumSubtype: result === "Positive" ? camSubtypes[i] : null,
    notes: "",
  };
});
fs.writeFileSync(path.join(dir, "camIcuScreenings.json"), JSON.stringify(camIcuScreenings, null, 2));

// ABG results (30)
const abgResults = [];
for (let i = 0; i < 30; i++) {
  const p = patients[i % 6];
  const pf = 80 + (i % 15) * 15;
  const lactate = i === 2 || i === 5 ? 4.5 : 1.2 + (i % 3);
  abgResults.push({
    abgId: `ABG-${pad(i + 1)}`,
    icuEncounterId: p.icuEncounterId,
    uhid: p.uhid,
    recordedAt: isoHoursAgo(i * 3),
    recordedBy: pick(nurses),
    ph: i % 5 === 0 ? 7.28 : 7.38,
    pao2: pf * 0.4,
    paco2: i % 4 === 0 ? 48 : 38,
    hco3: i % 5 === 0 ? 18 : 24,
    baseExcess: -2,
    lactate,
    spo2_abg: 96,
    sodium: 140,
    potassium: 4.0,
    chloride: 105,
    glucose: 120,
    hemoglobin: 10,
    fio2_atSample: 40,
    peep_atSample: 8,
    sampleSite: "Arterial Line",
    computedPFRatio: pf,
    computedAAGradient: 15,
    computedAnionGap: i % 5 === 0 ? 16 : 10,
    acidBaseInterpretation: i % 5 === 0 ? "Metabolic Acidosis — Partially Compensated" : "Normal",
    compensationStatus: i % 5 === 0 ? "Partially Compensated" : "Normal",
  });
}
fs.writeFileSync(path.join(dir, "abgResults.json"), JSON.stringify(abgResults, null, 2));

// Procedure logs (15)
const procNames = ["Central Line Insertion (IJV)", "Arterial Line Insertion", "Endotracheal Intubation", "Chest Tube Insertion", "Bronchoscopy", "Tracheostomy (Percutaneous)", "Paracentesis", "Lumbar Puncture"];
const procedureLogs = Array.from({ length: 15 }, (_, i) => {
  const p = patients[i % 8];
  const comp = i === 13 ? "Minor" : i === 14 ? "Major" : "None";
  return {
    procedureId: `PROC-${pad(i + 1)}`,
    icuEncounterId: p.icuEncounterId,
    uhid: p.uhid,
    procedureName: procNames[i % procNames.length],
    performedBy: pick(doctors),
    assistedBy: pick(nurses),
    performedAt: isoHoursAgo(i * 8),
    indication: "Clinical indication documented",
    consentObtained: true,
    consentType: "Written",
    consentBy: "Patient",
    timeoutCompleted: true,
    anaesthesia: "Local",
    siteAndSide: "Right side",
    techniqueNotes: "",
    complication: comp,
    complicationDescription: comp !== "None" ? "Documented complication" : "",
    postProcedureCheckDone: true,
    postVitals: { hr: 82, bp: "120/70", spo2: 98 },
    deviceCreated: i < 5,
    deviceId: i < 5 ? `DEV-${pad(i + 1)}` : null,
  };
});
fs.writeFileSync(path.join(dir, "procedureLogs.json"), JSON.stringify(procedureLogs, null, 2));

// Transfusion log (10)
const transfusionLog = Array.from({ length: 10 }, (_, i) => {
  const p = patients[i % 6];
  const reaction = i === 7 || i === 8;
  return {
    transId: `TRN-${pad(i + 1)}`,
    icuEncounterId: p.icuEncounterId,
    uhid: p.uhid,
    productType: i % 2 === 0 ? "Packed Red Blood Cells (pRBC)" : "Fresh Frozen Plasma (FFP)",
    bloodGroup: "B Positive",
    crossMatchDone: true,
    unitId: `BB-${1000 + i}`,
    volume_ml: 250,
    preVitals: { hr: 78, bp: "118/72", temp: 37, spo2: 97 },
    startTime: isoHoursAgo(i * 12),
    fifteenMinVitals: { hr: 80, bp: "120/74", temp: 37.2, spo2: 96 },
    reactionObserved: reaction,
    reactionType: reaction ? (i === 7 ? "Febrile Non-Haemolytic" : "Allergic-Urticarial") : null,
    reactionOnsetTime: reaction ? isoHoursAgo(i * 12 - 0.25) : null,
    reactionDescription: reaction ? "Reaction documented" : "",
    transfusionStopped: reaction,
    managementGiven: reaction ? "Antipyretics given" : "",
    doctorNotified: reaction,
    bloodBankNotified: reaction,
    postVitals: { hr: 76, bp: "116/70", temp: 37, spo2: 98 },
    endTime: isoHoursAgo(i * 12 - 2),
    administeredBy: pick(nurses),
    secondCheckBy: pick(nurses),
    outcome: reaction ? "Stopped — Reaction" : "Completed",
  };
});
fs.writeFileSync(path.join(dir, "transfusionLog.json"), JSON.stringify(transfusionLog, null, 2));

// ICU Services (40)
const serviceDefs = [
  ["ICU-BED", "ICU Bed Day", "Bed", 5000], ["HDU-BED", "HDU Bed Day", "Bed", 3000], ["NICU-BED", "NICU Bed Day", "Bed", 4000],
  ["VENT-DAY", "Ventilator Day", "Device", 3500], ["CL-DAY", "Central Line Day", "Device", 500], ["UC-DAY", "Urinary Catheter Day", "Device", 200],
  ["AL-DAY", "Arterial Line Day", "Device", 400], ["NOREPI", "Norepinephrine per vial", "Medication", 1800], ["PROP", "Propofol 200mg per vial", "Medication", 600],
  ["PTZ", "Piperacillin-Tazobactam 4.5g", "Medication", 450], ["MER", "Meropenem 1g per vial", "Medication", 800],
  ["CL-INS", "Central Line Insertion", "Procedure", 2500], ["ETT", "Endotracheal Intubation", "Procedure", 3000],
  ["CT-INS", "Chest Tube Insertion", "Procedure", 3500], ["BRONCH", "Bronchoscopy", "Procedure", 8000], ["TRACH", "Tracheostomy", "Procedure", 12000],
  ["AL-INS", "Arterial Line Insertion", "Procedure", 1500], ["PARA", "Paracentesis", "Procedure", 2500],
  ["PRBC", "pRBC Transfusion", "Blood Product", 1500], ["FFP", "FFP Transfusion", "Blood Product", 800], ["PC", "Platelet Concentrate", "Blood Product", 2200],
  ["NURS", "ICU Nursing Care per day", "Consumable", 1500], ["PHYSIO", "Physiotherapy session", "Consumable", 500], ["DIET", "Dietitian consultation", "Consumable", 300],
];
const icuServices = serviceDefs.map(([serviceCode, serviceName, category, unitRate], i) => ({
  serviceCode, serviceName, category, unitRate,
  unit: category === "Bed" || category === "Device" ? "per day" : category === "Procedure" ? "per procedure" : "per unit",
  hsnCode: `HSN${9000 + i}`,
}));
while (icuServices.length < 40) {
  icuServices.push({ serviceCode: `SVC-${pad(icuServices.length + 1)}`, serviceName: `ICU Service ${icuServices.length + 1}`, category: "Consumable", unitRate: 200, unit: "per unit", hsnCode: `HSN${9100 + icuServices.length}` });
}
fs.writeFileSync(path.join(dir, "icuServices.json"), JSON.stringify(icuServices, null, 2));

// Family communication (12)
const familyCommunicationLog = Array.from({ length: 12 }, (_, i) => {
  const p = patients[i % 6];
  return {
    commId: `FC-${pad(i + 1)}`,
    icuEncounterId: p.icuEncounterId,
    uhid: p.uhid,
    communicatedAt: isoHoursAgo(i * 10),
    communicatedBy: pick(nurses),
    communicatedByRole: "ICU Nurse",
    mode: pick(["In Person", "Phone", "Video Call"]),
    familyMembers: [{ name: "Family Member", relationship: "Spouse", contact: "9876543210" }],
    conditionUpdate: "Patient remains critically ill but stable",
    questionsRaised: "When can we visit?",
    responsesGiven: "Visiting hours explained",
    goalsOfCareDiscussed: i < 2,
    codeStatusDiscussed: i < 2 ? true : null,
    codeStatusChangeRequested: i === 2,
    palliativeCareDiscussed: false,
    spiritualSupportRequested: false,
    consentObtained: i % 3 === 0,
    consentFor: i % 3 === 0 ? "Procedure" : null,
    familyEmotionalState: pick(["Calm and understanding", "Anxious", "Distressed"]),
    nextCommunicationAt: isoHoursAgo(-24),
  };
});
fs.writeFileSync(path.join(dir, "familyCommunicationLog.json"), JSON.stringify(familyCommunicationLog, null, 2));

// Prone positioning (5)
const pronePositioningLog = Array.from({ length: 5 }, (_, i) => {
  const p = patients[i % 2];
  return {
    proneId: `PRONE-${pad(i + 1)}`,
    icuEncounterId: p.icuEncounterId,
    uhid: p.uhid,
    proneStartTime: isoHoursAgo(12 + i * 8),
    proneEndTime: isoHoursAgo(8 + i * 8),
    durationMins: 240,
    teamLead: pick(doctors),
    nursePerforming: pick(nurses),
    staffCount: 5,
    safetyChecklistComplete: true,
    preProneVitals: { hr: 90, bp: "110/65", spo2: 92 },
    postProneVitals: { hr: 88, bp: "112/68", spo2: 95 },
    prePronePFRatio: 120,
    postPronePFRatio: i < 2 ? 150 : 125,
    pfImprovement_percent: i < 2 ? 25 : 4,
    responseClassification: i < 2 ? "Responder" : "Non-Responder",
    complications: i === 4 ? "ETT dislodgement — repositioned" : "None",
    notes: "",
  };
});
fs.writeFileSync(path.join(dir, "pronePositioningLog.json"), JSON.stringify(pronePositioningLog, null, 2));

// Braden assessments (15)
const bradenAssessments = Array.from({ length: 15 }, (_, i) => {
  const p = patients[i % 8];
  const total = i < 4 ? 9 + (i % 3) : 14 + (i % 5);
  const risk = total <= 9 ? "Very High Risk" : total <= 12 ? "High Risk" : total <= 14 ? "Moderate Risk" : total <= 18 ? "Mild Risk" : "No Risk";
  return {
    bradenId: `BRD-${pad(i + 1)}`,
    icuEncounterId: p.icuEncounterId,
    uhid: p.uhid,
    assessedAt: isoHoursAgo(i * 8),
    assessedBy: pick(nurses),
    subscaleScores: { sensory: 2, moisture: 2, activity: 1, mobility: 1, nutrition: 2, friction: 2 },
    totalScore: total,
    riskLevel: risk,
    preventionPlan: total <= 18 ? "Reposition every 2 hours; heel protectors applied" : "",
    shiftPeriod: i % 2 === 0 ? "Day" : "Night",
  };
});
fs.writeFileSync(path.join(dir, "bradenAssessments.json"), JSON.stringify(bradenAssessments, null, 2));

// Pressure injuries (8)
const pressureInjuries = Array.from({ length: 8 }, (_, i) => ({
  woundId: `WND-${pad(i + 1)}`,
  icuEncounterId: patients[i % 4].icuEncounterId,
  uhid: patients[i % 4].uhid,
  location: pick(["Sacrum", "Heel", "Occiput", "Trochanter"]),
  stage: pick(["Stage 1", "Stage 2", "Stage 3"]),
  length_cm: 2 + (i % 3),
  width_cm: 1.5 + (i % 2),
  depth_cm: i > 4 ? 0.5 : null,
  woundBed: "Granulation",
  exudate: "Scanty",
  odour: "None",
  periwoundSkin: "Normal",
  woundCareOrdered: "Clean with NS, apply Mepilex border",
  reviewedBy: pick(doctors),
  firstDocumentedAt: isoHoursAgo(72),
  lastAssessedAt: isoHoursAgo(4),
  trend: i < 2 ? "Healing" : i < 4 ? "Stable" : "Worsening",
  notes: "",
}));
fs.writeFileSync(path.join(dir, "pressureInjuries.json"), JSON.stringify(pressureInjuries, null, 2));

// Code blue logs (3)
const codeBlueLogs = [
  {
    codeId: "CODE-001", icuEncounterId: "ENC-003", uhid: "UH-2025-00003", codeCalledAt: isoHoursAgo(6),
    codeCalledBy: pick(nurses), codeType: "Cardiac Arrest", initialRhythm: "VF/pVT",
    cprStartedAt: isoHoursAgo(5.9), cprBy: pick(nurses),
    events: [
      { time: isoHoursAgo(5.9), eventType: "CPR Resumed", details: "CPR started", performedBy: pick(nurses) },
      { time: isoHoursAgo(5.85), eventType: "Defibrillation", details: "Shock delivered at 200 J", performedBy: pick(doctors) },
      { time: isoHoursAgo(5.8), eventType: "ROSC", details: "ROSC achieved", performedBy: pick(doctors) },
    ],
    roscAchieved: true, roscTime: isoHoursAgo(5.8), postRoscVitals: { hr: 95, bp: "100/60", spo2: 96 },
    codeEndTime: isoHoursAgo(5.7), codeDurationMins: 12, outcome: "ROSC",
    teamLeader: pick(doctors), teamMembers: [{ name: pick(nurses), role: "Nurse" }], debriefConducted: true, debriefNotes: "",
  },
  {
    codeId: "CODE-002", icuEncounterId: "ENC-005", uhid: "UH-2025-00005", codeCalledAt: isoHoursAgo(48),
    codeCalledBy: pick(nurses), codeType: "Cardiac Arrest", initialRhythm: "Asystole",
    cprStartedAt: isoHoursAgo(47.9), cprBy: pick(nurses), events: [],
    roscAchieved: false, roscTime: null, postRoscVitals: null,
    codeEndTime: isoHoursAgo(47.5), codeDurationMins: 25, outcome: "Death — Family Decision DNR",
    teamLeader: pick(doctors), teamMembers: [], debriefConducted: true, debriefNotes: "Family decision",
  },
  {
    codeId: "CODE-003", icuEncounterId: "ENC-002", uhid: "UH-2025-00002", codeCalledAt: isoHoursAgo(2),
    codeCalledBy: pick(nurses), codeType: "Respiratory Arrest", initialRhythm: "PEA",
    cprStartedAt: isoHoursAgo(1.9), cprBy: pick(nurses), events: [],
    roscAchieved: false, roscTime: null, postRoscVitals: null,
    codeEndTime: null, codeDurationMins: null, outcome: "Ongoing",
    teamLeader: pick(doctors), teamMembers: [], debriefConducted: false, debriefNotes: "",
  },
];
fs.writeFileSync(path.join(dir, "codeBlueLogs.json"), JSON.stringify(codeBlueLogs, null, 2));

// NICU feeding (25)
const nicuPatients = patients.filter((p) => p.unitType === "NICU");
const nicuFeedingLog = [];
let feedNum = 1;
for (const p of nicuPatients) {
  let weight = 1200;
  for (let f = 0; f < 8; f++) {
    if (f > 2) weight += 15;
    else weight -= 20;
    nicuFeedingLog.push({
      feedId: `FEED-${pad(feedNum++)}`,
      icuEncounterId: p.icuEncounterId,
      uhid: p.uhid,
      feedNumber: f + 1,
      feedTime: isoHoursAgo(f * 3),
      feedType: pick(["Expressed Breast Milk (EBM)", "Formula", "Breastfeed"]),
      feedRoute: "Nasogastric (NG)",
      preResidual_ml: f > 0 ? 5 : null,
      residualCharacter: f > 0 ? "Clear" : null,
      residualAction: f > 0 ? "Discarded" : null,
      volumeOrdered_ml: 30,
      volumeGiven_ml: 28,
      toleranceObserved: f % 4 === 0 ? ["Vomiting"] : ["Good Tolerance"],
      breastfeedLatchQuality: null,
      breastfeedDuration_mins: null,
      weightToday_grams: f === 0 ? weight : null,
      tpnRate_mlHr: null,
      caloriesEstimate_kcalKgDay: 110,
      proteinEstimate_gKgDay: 3.5,
      nurseOnDuty: pick(nurses),
      notes: "",
    });
  }
}
while (nicuFeedingLog.length < 25) {
  const p = nicuPatients[0];
  nicuFeedingLog.push({ feedId: `FEED-${pad(feedNum++)}`, icuEncounterId: p.icuEncounterId, uhid: p.uhid, feedNumber: feedNum, feedTime: isoHoursAgo(feedNum), feedType: "Formula", feedRoute: "Nasogastric (NG)", preResidual_ml: null, residualCharacter: null, residualAction: null, volumeOrdered_ml: 25, volumeGiven_ml: 25, toleranceObserved: ["Good Tolerance"], breastfeedLatchQuality: null, breastfeedDuration_mins: null, weightToday_grams: null, tpnRate_mlHr: null, caloriesEstimate_kcalKgDay: 105, proteinEstimate_gKgDay: 3.2, nurseOnDuty: pick(nurses), notes: "" });
}
fs.writeFileSync(path.join(dir, "nicuFeedingLog.json"), JSON.stringify(nicuFeedingLog.slice(0, 25), null, 2));

// NICU assessments
const nicuAssessments = nicuPatients.map((p, i) => ({
  assessmentId: `NASS-${pad(i + 1)}`,
  icuEncounterId: p.icuEncounterId,
  uhid: p.uhid,
  assessedAt: isoHoursAgo(24),
  gestationalAgeWeeks: 32 + i,
  birthWeightGrams: 1200 + i * 100,
  apgar1: 6 + i,
  apgar5: 8 + i,
  riskScore: "Moderate",
  notes: "",
}));
fs.writeFileSync(path.join(dir, "nicuAssessments.json"), JSON.stringify(nicuAssessments, null, 2));

// Kangaroo care
const kangarooCareLog = nicuPatients.map((p, i) => ({
  kmcId: `KMC-${pad(i + 1)}`,
  icuEncounterId: p.icuEncounterId,
  uhid: p.uhid,
  sessionDate: today,
  durationMins: 60 + i * 15,
  performedBy: pick(nurses),
  motherName: "Mother",
  notes: "KMC session completed",
}));
fs.writeFileSync(path.join(dir, "kangarooCareLog.json"), JSON.stringify(kangarooCareLog, null, 2));

// Investigation orders
const investigationOrders = patients.slice(0, 8).map((p, i) => ({
  orderId: `INV-${pad(i + 1)}`,
  icuEncounterId: p.icuEncounterId,
  uhid: p.uhid,
  testName: pick(["CBC", "Renal Panel", "ABG", "Chest X-Ray", "Blood Culture"]),
  orderedAt: isoHoursAgo(i * 4),
  orderedBy: pick(doctors),
  status: "Completed",
  priority: "Routine",
}));
fs.writeFileSync(path.join(dir, "investigationOrders.json"), JSON.stringify(investigationOrders, null, 2));

// Discharges
const icuDischarges = [
  { dischargeId: "DIS-001", icuEncounterId: "ENC-010", uhid: "UH-2025-00010", dischargeType: "Step-Down", dischargeDate: isoHoursAgo(48), notes: "Transferred to ward" },
];
fs.writeFileSync(path.join(dir, "icuDischarges.json"), JSON.stringify(icuDischarges, null, 2));

// Billing drafts
fs.writeFileSync(path.join(dir, "billingDrafts.json"), JSON.stringify([], null, 2));

console.log("ICU mock JSON seed complete —", fs.readdirSync(dir).filter((f) => f.endsWith(".json")).length, "files");
