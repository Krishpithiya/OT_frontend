const fs = require("fs");
const path = require("path");
const dir = __dirname;
const receptionDir = path.join(dir, "..", "reception");
const today = "2026-06-08";

const patients = JSON.parse(fs.readFileSync(path.join(receptionDir, "patients.json"), "utf8"));
const doctors = JSON.parse(fs.readFileSync(path.join(receptionDir, "doctors.json"), "utf8"));

function pad(n, w = 5) { return String(n).padStart(w, "0"); }
function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x.toISOString().split("T")[0];
}
function isoNow(offsetMins = 0) {
  return new Date(Date.now() - offsetMins * 60000).toISOString();
}

// chiefComplaintCodes.json
const chiefComplaintCodes = [
  { code: "CC001", label: "Fever", bodySystem: "General" },
  { code: "CC002", label: "Cough", bodySystem: "Respiratory" },
  { code: "CC003", label: "Cold", bodySystem: "ENT" },
  { code: "CC004", label: "Headache", bodySystem: "Neurology" },
  { code: "CC005", label: "Chest Pain", bodySystem: "Cardiology" },
  { code: "CC006", label: "Abdominal Pain", bodySystem: "GI" },
  { code: "CC007", label: "Nausea/Vomiting", bodySystem: "GI" },
  { code: "CC008", label: "Diarrhoea", bodySystem: "GI" },
  { code: "CC009", label: "Back Pain", bodySystem: "MSK" },
  { code: "CC010", label: "Joint Pain", bodySystem: "MSK" },
  { code: "CC011", label: "Breathlessness", bodySystem: "Respiratory" },
  { code: "CC012", label: "Dizziness", bodySystem: "Neurology" },
  { code: "CC013", label: "Fatigue", bodySystem: "General" },
  { code: "CC014", label: "Skin Rash", bodySystem: "Dermatology" },
  { code: "CC015", label: "Eye Complaints", bodySystem: "Ophthalmology" },
  { code: "CC016", label: "Ear Pain", bodySystem: "ENT" },
  { code: "CC017", label: "Throat Pain", bodySystem: "ENT" },
  { code: "CC018", label: "Urinary Complaints", bodySystem: "Urology" },
  { code: "CC019", label: "Menstrual Complaints", bodySystem: "Gynecology" },
  { code: "CC020", label: "Follow-up", bodySystem: "General" },
  ...Array.from({ length: 30 }, (_, i) => ({
    code: `CC${String(21 + i).padStart(3, "0")}`,
    label: ["Weakness", "Palpitations", "Swelling", "Constipation", "Burning Urination", "Weight Loss", "Weight Gain", "Insomnia", "Anxiety", "Depression", "Leg Pain", "Neck Pain", "Dental Pain", "Allergy", "Wound Check"][i % 15],
    bodySystem: ["General", "Cardiology", "General", "GI", "Urology", "General", "General", "Psychiatry", "Psychiatry", "Psychiatry", "MSK", "MSK", "Dental", "Allergy", "Surgery"][i % 15],
  })),
];
fs.writeFileSync(path.join(dir, "chiefComplaintCodes.json"), JSON.stringify(chiefComplaintCodes, null, 2));

// icdCodes.json
const icdBase = [
  ["J06.9", "Acute upper respiratory infection, unspecified", "Respiratory"],
  ["J18.9", "Pneumonia, unspecified organism", "Respiratory"],
  ["J45.909", "Unspecified asthma, uncomplicated", "Respiratory"],
  ["A09", "Infectious gastroenteritis and colitis", "GI"],
  ["B34.9", "Viral infection, unspecified", "Infectious"],
  ["E11.9", "Type 2 diabetes mellitus without complications", "Endocrine"],
  ["E11.65", "Type 2 diabetes with hyperglycemia", "Endocrine"],
  ["I10", "Essential (primary) hypertension", "Cardiovascular"],
  ["I25.10", "Atherosclerotic heart disease", "Cardiovascular"],
  ["K21.0", "Gastro-esophageal reflux disease with esophagitis", "GI"],
  ["K29.70", "Gastritis, unspecified, without bleeding", "GI"],
  ["K59.00", "Constipation, unspecified", "GI"],
  ["M54.5", "Low back pain", "MSK"],
  ["M79.3", "Panniculitis, unspecified", "MSK"],
  ["N39.0", "Urinary tract infection, site not specified", "Urology"],
  ["R05", "Cough", "Symptoms"],
  ["R50.9", "Fever, unspecified", "Symptoms"],
  ["R51", "Headache", "Symptoms"],
  ["R10.9", "Unspecified abdominal pain", "Symptoms"],
  ["S52.501A", "Unspecified fracture of right radius, initial", "Injury"],
  ["Z00.00", "General adult medical examination", "Preventive"],
  ["Z23", "Encounter for immunization", "Preventive"],
];
const icdCodes = [...icdBase];
for (let i = icdBase.length; i < 120; i++) {
  const cat = ["Respiratory", "GI", "Cardiovascular", "MSK", "Symptoms", "Endocrine"][i % 6];
  icdCodes.push([`R${String(10 + (i % 80)).padStart(2, "0")}.${i % 9}`, `Clinical finding ${i}`, cat]);
}
fs.writeFileSync(path.join(dir, "icdCodes.json"), JSON.stringify(icdCodes.map(([code, description, category]) => ({ code, description, category })), null, 2));

// medicines.json
const medicineNames = [
  ["Metformin", "Metformin", "Antidiabetic"], ["Amlodipine", "Amlodipine", "Antihypertensive"],
  ["Atorvastatin", "Atorvastatin", "Statin"], ["Pantoprazole", "Pantoprazole", "PPI"],
  ["Amoxicillin", "Amoxicillin", "Antibiotic"], ["Azithromycin", "Azithromycin", "Antibiotic"],
  ["Ciprofloxacin", "Ciprofloxacin", "Antibiotic"], ["Paracetamol", "Paracetamol", "Analgesic"],
  ["Diclofenac", "Diclofenac", "NSAID"], ["Metronidazole", "Metronidazole", "Antibiotic"],
  ["Omeprazole", "Omeprazole", "PPI"], ["Losartan", "Losartan", "Antihypertensive"],
  ["Atenolol", "Atenolol", "Beta Blocker"], ["Glimepiride", "Glimepiride", "Antidiabetic"],
  ["Levothyroxine", "Levothyroxine", "Thyroid"],
];
const medicines = [];
for (let i = 0; i < 100; i++) {
  const base = medicineNames[i % medicineNames.length];
  const generic = base[1];
  const interact = i % 7 === 0 ? ["Warfarin"] : i % 11 === 0 ? ["Metformin"] : [];
  medicines.push({
    rxNormCode: `RXN-${pad(i + 1, 5)}`,
    medicineName: i < 15 ? base[0] : `${base[0]} ${["500mg", "250mg", "10mg"][i % 3]}`,
    genericName: generic,
    category: base[2],
    strengthOptions: ["250mg", "500mg", "1g"],
    routeOptions: ["Oral", "IV", "Topical"],
    frequencyOptions: ["OD", "BD", "TDS", "QID", "SOS"],
    commonDurations: ["3 days", "5 days", "7 days", "14 days"],
    interactionsWith: interact,
    isNarcotic: i === 42,
    isLASA: i % 23 === 0,
    lasaPair: i % 23 === 0 ? "Metformin" : null,
    requiresCautionNote: i % 17 === 0,
    commonSideEffects: ["Nausea", "Dizziness"],
  });
}
fs.writeFileSync(path.join(dir, "medicines.json"), JSON.stringify(medicines, null, 2));

// services.json
const serviceTemplates = [
  ["CONS-GEN", "General Consultation", "Consultation", 300],
  ["CONS-SPEC", "Specialist Consultation", "Consultation", 600],
  ["ECG", "ECG", "ECG", 150],
  ["DRESS-S", "Small Dressing", "Dressing", 100],
  ["DRESS-L", "Large Dressing", "Dressing", 500],
  ["INJ-IM", "IM Injection", "Injection", 80],
  ["CBC", "Complete Blood Count", "Investigation", 350],
  ["LFT", "Liver Function Test", "Investigation", 450],
  ["RFT", "Renal Function Test", "Investigation", 400],
  ["XRAY", "X-Ray Chest PA", "Investigation", 400],
  ["USG-ABD", "USG Abdomen", "Investigation", 800],
];
const services = [];
for (let i = 0; i < 60; i++) {
  const t = serviceTemplates[i % serviceTemplates.length];
  services.push({
    serviceCode: `${t[0]}-${pad(i + 1, 3)}`,
    serviceName: t[1],
    category: t[2],
    baseRate: t[3] + (i % 5) * 50,
    hsnCode: "9993",
    taxPercent: 0,
  });
}
fs.writeFileSync(path.join(dir, "services.json"), JSON.stringify(services, null, 2));

fs.writeFileSync(path.join(dir, "hospitalConfig.json"), JSON.stringify({
  name: "MediCore Multispeciality Hospital",
  address: "123 Healthcare Avenue, Andheri East, Mumbai 400069",
  phone: "+91 22 4000 1234",
  logoUrl: "/logo-placeholder.png",
  doctorRegPrefix: "MCI",
}, null, 2));

// appointments.json
const apptStatuses = ["Scheduled", "Confirmed", "Checked-in", "In-Progress", "Done", "No-show", "Cancelled", "Rescheduled"];
const apptTypes = ["New", "Follow-up", "Walk-in", "Emergency", "Tele"];
const bookedViaList = ["Front Desk", "Online", "Phone", "App"];
const appointments = [];
for (let i = 0; i < 50; i++) {
  const p = patients[i % patients.length];
  const d = doctors[i % doctors.length];
  const dayOffset = Math.floor(i / 8);
  const slotDate = addDays(today, dayOffset > 0 ? dayOffset - 1 : 0);
  const slotTime = d.slots[i % d.slots.length];
  appointments.push({
    appointmentId: `APT-${slotDate.replace(/-/g, "")}-${pad(i + 1)}`,
    uhid: p.uhid,
    patientName: p.fullName,
    age: p.age,
    gender: p.gender,
    mobile: p.mobile,
    doctorId: d.doctorId,
    doctorName: d.name,
    department: d.department,
    specialty: d.department,
    slotDate,
    slotTime,
    slotDuration: 15,
    appointmentType: apptTypes[i % apptTypes.length],
    status: dayOffset === 0 ? apptStatuses[i % 5] : "Scheduled",
    tokenNumber: dayOffset === 0 && i < 20 ? `T${pad(i + 1, 3)}` : null,
    bookedVia: bookedViaList[i % bookedViaList.length],
    bookedAt: isoNow(60 * (i + 1)),
    confirmedAt: isoNow(50 * (i + 1)),
    smsConfirmationSent: i % 2 === 0,
    cancellationReason: null,
    rescheduleCount: i % 10 === 0 ? 1 : 0,
    notes: i % 4 === 0 ? "Referred from GP" : "",
    referringDoctor: i % 7 === 0 ? "Dr. External" : null,
  });
}
fs.writeFileSync(path.join(dir, "appointments.json"), JSON.stringify(appointments, null, 2));

// opdQueue.json
const queueStatuses = ["Waiting for Nurse", "Vitals Done", "Waiting for Doctor", "In Consultation", "Done", "No-show", "Skipped"];
const priorities = ["Normal", "Senior", "Emergency", "Pregnant", "Differently-abled"];
const opdQueue = [];
for (let i = 0; i < 35; i++) {
  const p = patients[i % patients.length];
  const d = doctors[i % doctors.length];
  const apt = appointments[i];
  const status = queueStatuses[Math.min(i % 7, 4)];
  opdQueue.push({
    queueId: `Q-${pad(i + 1, 3)}`,
    tokenNumber: `T${pad(i + 1, 3)}`,
    uhid: p.uhid,
    patientName: p.fullName,
    age: p.age,
    gender: p.gender,
    appointmentId: apt.appointmentId,
    doctorId: d.doctorId,
    doctorName: d.name,
    department: d.department,
    room: d.currentOpdRoom,
    status,
    priority: priorities[i % priorities.length],
    checkedInAt: isoNow(120 - i * 3),
    calledByNurseAt: status !== "Waiting for Nurse" ? isoNow(90 - i * 2) : null,
    vitalsCompletedAt: ["Vitals Done", "Waiting for Doctor", "In Consultation", "Done"].includes(status) ? isoNow(70 - i) : null,
    consultationStartedAt: ["In Consultation", "Done"].includes(status) ? isoNow(40 - i) : null,
    consultationEndedAt: status === "Done" ? isoNow(20 - i) : null,
    estimatedCallTime: d.slots[i % d.slots.length],
    waitMinutes: 5 + (i % 45),
    counterOpen: i % 8 !== 0,
  });
}
fs.writeFileSync(path.join(dir, "opdQueue.json"), JSON.stringify(opdQueue, null, 2));

// vitals.json
const vitals = [];
for (let i = 0; i < 25; i++) {
  const q = opdQueue[i];
  vitals.push({
    vitalId: `VIT-${pad(i + 1)}`,
    queueId: q.queueId,
    uhid: q.uhid,
    recordedAt: isoNow(60 - i * 2),
    recordedBy: "Nurse Patel",
    bp: { systolic: 110 + (i % 30), diastolic: 70 + (i % 15) },
    pulse: 72 + (i % 20),
    temperature: 36.5 + (i % 10) * 0.1,
    tempUnit: "C",
    weight: 55 + (i % 30),
    height: 155 + (i % 25),
    bmi: 22 + (i % 8),
    spo2: 96 + (i % 4),
    rbs: i % 3 === 0 ? 110 + i : null,
    respiratoryRate: 16 + (i % 6),
    painScale: i % 11,
    chiefComplaint: chiefComplaintCodes[i % chiefComplaintCodes.length].label,
    chiefComplaintCoded: chiefComplaintCodes[i % chiefComplaintCodes.length].code,
    allergiesConfirmed: true,
    nurseNotes: i % 2 === 0 ? "Patient cooperative" : "",
  });
}
fs.writeFileSync(path.join(dir, "vitals.json"), JSON.stringify(vitals, null, 2));

// consultations.json
const consultations = [];
for (let i = 0; i < 20; i++) {
  const q = opdQueue[i];
  const icd = icdCodes[i % icdCodes.length];
  consultations.push({
    consultationId: `CON-${pad(i + 1)}`,
    queueId: q.queueId,
    uhid: q.uhid,
    doctorId: q.doctorId,
    startedAt: isoNow(45 - i),
    completedAt: i < 8 ? isoNow(30 - i) : null,
    durationMins: 12 + (i % 10),
    subjective: {
      chiefComplaint: vitals[i]?.chiefComplaint ?? "Fever",
      historyOfPresentIllness: "Patient presents with symptoms for 3 days",
      pastHistory: ["Hypertension"],
      familyHistory: "Father - DM",
      socialHistory: { smoking: "Never", alcohol: "Occasional", tobacco: "Never", occupation: "Office worker" },
    },
    objective: {
      generalExamination: "Well oriented, afebrile",
      systemicExamination: { cvs: "S1S2 normal", respiratory: "Clear", abdomen: "Soft", cns: "Normal", msk: "Normal", skin: "Normal" },
      localExamination: "",
    },
    assessment: {
      diagnosisList: [{ icdCode: icd.code, icdDescription: icd.description, diagnosisType: "Primary", notes: "" }],
      clinicalImpression: icd.description,
    },
    plan: {
      treatmentPlan: "Conservative management",
      disposition: ["SendHome", "Follow-up", "Refer", "Admit", "Daycare"][i % 5],
      followUpInDays: i % 5 === 1 ? 7 : null,
      followUpNotes: i % 5 === 1 ? "Review with reports" : null,
    },
    referralDetails: null,
    admissionRequest: null,
    internalNotes: "",
  });
}
fs.writeFileSync(path.join(dir, "consultations.json"), JSON.stringify(consultations, null, 2));

// prescriptions.json
const prescriptions = [];
for (let i = 0; i < 15; i++) {
  const c = consultations[i];
  const med = medicines[i % 5];
  prescriptions.push({
    prescriptionId: `RX-${pad(i + 1)}`,
    consultationId: c.consultationId,
    uhid: c.uhid,
    doctorId: c.doctorId,
    doctorName: doctors.find((d) => d.doctorId === c.doctorId)?.name ?? "Dr.",
    doctorRegNo: "MCI-12345",
    issuedAt: isoNow(25 - i),
    printedAt: i % 2 === 0 ? isoNow(20 - i) : null,
    sentToPharmacyAt: i % 3 === 0 ? isoNow(18 - i) : null,
    medicines: [{
      rxNormCode: med.rxNormCode,
      medicineName: med.medicineName,
      genericName: med.genericName,
      dose: "1", unit: "tablet", route: "Oral", frequency: "BD", timing: "After Food",
      duration: 5, durationUnit: "Days", quantity: 10, instructions: "Complete course",
      isDDIFlagged: false, isLASAFlagged: med.isLASA, isNarcotic: med.isNarcotic,
    }],
    adviceText: "Rest and fluids",
    dietAdvice: "Normal diet",
    activityRestrictions: "Light activity",
    followUpNote: "Review in 7 days",
    status: ["Draft", "Issued", "Sent to Pharmacy", "Dispensed"][i % 4],
    ddiAcknowledged: true,
  });
}
fs.writeFileSync(path.join(dir, "prescriptions.json"), JSON.stringify(prescriptions, null, 2));

// investigationOrders.json
const investigationOrders = [];
for (let i = 0; i < 20; i++) {
  const c = consultations[i % consultations.length];
  const svc = services[i % services.length];
  const orderType = ["Lab", "Radiology", "ECG", "USG"][i % 4];
  investigationOrders.push({
    orderId: `ORD-${pad(i + 1)}`,
    consultationId: c.consultationId,
    uhid: c.uhid,
    doctorId: c.doctorId,
    orderedAt: isoNow(30 - i),
    tests: [{
      testCode: svc.serviceCode,
      testName: svc.serviceName,
      orderType,
      urgency: ["Routine", "Urgent", "STAT"][i % 3],
      clinicalIndication: "Clinical suspicion",
    }],
    routedTo: orderType === "Lab" ? "LIS" : orderType === "Radiology" ? "RIS" : "ECG Unit",
    status: ["Ordered", "Sample Collected", "Processing", "Report Ready", "Cancelled"][i % 5],
    reportAvailableAt: i % 5 === 3 ? isoNow(10 - i) : null,
    criticalValue: i === 3,
    reportNotes: i % 5 === 3 ? "Within normal limits" : null,
    results: i % 5 === 3 ? [{ parameter: "Hb", result: "13.5", reference: "12-16", flag: "N" }] : [],
    doctorNotified: i !== 3,
  });
}
fs.writeFileSync(path.join(dir, "investigationOrders.json"), JSON.stringify(investigationOrders, null, 2));

// referrals.json
const referrals = [];
for (let i = 0; i < 10; i++) {
  const c = consultations[i];
  referrals.push({
    referralId: `REF-${pad(i + 1)}`,
    consultationId: c.consultationId,
    uhid: c.uhid,
    fromDoctorId: c.doctorId,
    toDoctorId: i % 2 === 0 ? doctors[(i + 1) % doctors.length].doctorId : null,
    toHospitalName: i % 2 === 1 ? "Apollo Hospital" : null,
    specialty: doctors[(i + 1) % doctors.length].department,
    urgency: ["Routine", "Urgent", "Emergency"][i % 3],
    clinicalSummary: "Requires specialist opinion",
    reasonForReferral: "Further evaluation needed",
    referralType: i % 2 === 0 ? "Internal" : "External",
    status: ["Generated", "Acknowledged", "Appointment Booked", "Completed"][i % 4],
    generatedAt: isoNow(20 - i),
    printedAt: null,
  });
}
fs.writeFileSync(path.join(dir, "referrals.json"), JSON.stringify(referrals, null, 2));

// billingDrafts.json
const billingDrafts = [];
for (let i = 0; i < 15; i++) {
  const c = consultations[i % consultations.length];
  const rate = 300 + i * 50;
  billingDrafts.push({
    billId: `BILL-${pad(i + 1)}`,
    uhid: c.uhid,
    appointmentId: appointments[i].appointmentId,
    consultationId: c.consultationId,
    lineItems: [{
      itemCode: "CONS-GEN", itemName: "Consultation", category: "Consultation",
      quantity: 1, unitRate: rate, discountPercent: 0, finalAmount: rate,
    }],
    subtotal: rate,
    discountTotal: 0,
    taxTotal: 0,
    grandTotal: rate,
    paymentMode: ["Cash", "Card", "UPI", "Insurance", "Corporate"][i % 5],
    paymentStatus: ["Draft", "Collected", "Insurance Pending", "Waived"][i % 4],
    insuranceClaim: null,
    collectedAt: i % 4 === 1 ? isoNow(5) : null,
    receiptNumber: i % 4 === 1 ? `RCT-${today.replace(/-/g, "")}-${pad(i + 1)}` : null,
  });
}
fs.writeFileSync(path.join(dir, "billingDrafts.json"), JSON.stringify(billingDrafts, null, 2));

// followUps.json
const followUps = [];
for (let i = 0; i < 25; i++) {
  const p = patients[i % patients.length];
  const d = doctors[i % doctors.length];
  const dueOffset = i < 5 ? 0 : i < 10 ? -3 - (i % 5) : 1 + (i % 7);
  followUps.push({
    followUpId: `FU-${pad(i + 1)}`,
    uhid: p.uhid,
    patientName: p.fullName,
    mobile: p.mobile,
    doctorId: d.doctorId,
    dueDate: addDays(today, dueOffset),
    purpose: "Review with reports",
    status: dueOffset < 0 ? "Scheduled" : dueOffset === 0 ? "Scheduled" : "Scheduled",
    reminderSentAt: i % 3 === 0 ? isoNow(100) : null,
  });
}
fs.writeFileSync(path.join(dir, "followUps.json"), JSON.stringify(followUps, null, 2));

// noShowLog.json
const noShowLog = [];
for (let i = 0; i < 15; i++) {
  const apt = appointments[30 + (i % 10)];
  noShowLog.push({
    logId: `NSL-${pad(i + 1)}`,
    appointmentId: apt.appointmentId,
    uhid: apt.uhid,
    patientName: apt.patientName,
    doctorId: apt.doctorId,
    slotDateTime: `${apt.slotDate}T${apt.slotTime}`,
    actionType: ["No-show", "Cancelled", "Rescheduled"][i % 3],
    actionBy: ["Patient", "Front Desk", "Doctor", "System"][i % 4],
    reason: ["Patient Request", "Emergency", "Doctor Unavailable", "Duplicate Booking", "Transport Issue", "No Reason Given", "Other"][i % 7],
    reasonText: "",
    slotReleasedAt: isoNow(10 + i),
    rescheduledToAppointmentId: i % 3 === 2 ? appointments[0].appointmentId : null,
    loggedAt: isoNow(15 + i),
  });
}
fs.writeFileSync(path.join(dir, "noShowLog.json"), JSON.stringify(noShowLog, null, 2));

// opdMIS.json
const opdMIS = [];
for (let d = 0; d < 8; d++) {
  const date = addDays(today, -d);
  opdMIS.push({
    date,
    totalPatients: 80 + d * 5,
    newPatients: 30 + d,
    followUpPatients: 25,
    walkIns: 15,
    emergencies: 3,
    cancelled: 4,
    noShows: 5,
    avgWaitMins: 22 + d,
    avgConsultMins: 14,
    revenue: { consultation: 45000, procedures: 12000, investigations: 28000, total: 85000 },
    byDoctor: doctors.slice(0, 5).map((doc, i) => ({
      doctorId: doc.doctorId, doctorName: doc.name, count: 12 - i, revenue: 8000 - i * 500,
    })),
    bySpecialty: doctors.slice(0, 6).map((doc) => ({ specialty: doc.department, count: 8 + Math.floor(Math.random() * 5) })),
    byHour: Array.from({ length: 10 }, (_, h) => ({ hour: 9 + h, count: 5 + (h % 4) * 3 })),
    byDepartment: doctors.slice(0, 6).map((doc) => ({ department: doc.department, count: 10 })),
  });
}
fs.writeFileSync(path.join(dir, "opdMIS.json"), JSON.stringify(opdMIS, null, 2));

console.log("OPD seed files generated in", dir);
