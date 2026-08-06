const fs = require("fs");
const path = require("path");
const dir = __dirname;
const receptionDir = path.join(dir, "..", "reception");
const opdDir = path.join(dir, "..", "opd");
const today = "2026-06-08";

const patients = JSON.parse(fs.readFileSync(path.join(receptionDir, "patients.json"), "utf8"));
const doctors = JSON.parse(fs.readFileSync(path.join(receptionDir, "doctors.json"), "utf8"));
let consultations = [];
try {
  consultations = JSON.parse(fs.readFileSync(path.join(opdDir, "consultations.json"), "utf8"));
} catch { /* optional */ }

const cities = ["Mumbai", "Ahmedabad", "Pune", "Delhi", "Hyderabad", "Chennai", "Jaipur", "Surat"];
const tpas = ["Star Health", "Medi Assist", "Paramount TPA", "Raksha TPA", "Heritage Health", "Family Health Plan", "United India", "New India Assurance"];

function pad(n, w = 5) { return String(n).padStart(w, "0"); }
function isoNow(m = 0) { return new Date(Date.now() - m * 60000).toISOString(); }
function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x.toISOString().split("T")[0];
}

const wardDefs = [
  { wardId: "W-GEN-M", wardName: "General Male", wardType: "General", floor: 2, wing: "East", charge: 1500, beds: 12 },
  { wardId: "W-GEN-F", wardName: "General Female", wardType: "General", floor: 2, wing: "West", charge: 1500, beds: 12 },
  { wardId: "W-SEMI", wardName: "Semi-Private", wardType: "Semi-Private", floor: 3, wing: "North", charge: 3500, beds: 10 },
  { wardId: "W-PRIV", wardName: "Private", wardType: "Private", floor: 4, wing: "South", charge: 6000, beds: 8 },
  { wardId: "W-ICU", wardName: "ICU", wardType: "ICU", floor: 5, wing: "Critical", charge: 12000, beds: 10 },
  { wardId: "W-HDU", wardName: "HDU", wardType: "HDU", floor: 5, wing: "Critical", charge: 8000, beds: 8 },
  { wardId: "W-PAED", wardName: "Paediatric", wardType: "Paediatric", floor: 3, wing: "East", charge: 2000, beds: 10 },
  { wardId: "W-MAT", wardName: "Maternity", wardType: "Maternity", floor: 4, wing: "East", charge: 2500, beds: 10 },
];

const nurses = Array.from({ length: 15 }, (_, i) => ({
  nurseId: `NRS-IPD-${pad(i + 1, 3)}`,
  name: ["Anita Patel", "Sunita Desai", "Kavita Shah", "Meena Joshi", "Pooja Mehta", "Ritu Agarwal", "Neha Gupta", "Divya Reddy", "Lakshmi Iyer", "Sneha Nair", "Rekha Singh", "Geeta Verma", "Manisha Rao", "Swati Kulkarni", "Deepa Menon"][i],
  designation: i < 3 ? "Charge Nurse" : i < 8 ? "Senior Nurse" : "Staff Nurse",
  wardAssignment: [wardDefs[i % 8].wardId],
  currentShift: ["Morning", "Afternoon", "Night", "Off"][i % 4],
  currentPatientLoad: 4 + (i % 6),
  maxPatientCapacity: 8,
  isOnDuty: i % 4 !== 3,
  contactNumber: `98${70000000 + i}`,
  photoUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=Nurse${i}`,
}));

const wards = wardDefs.map((w, wi) => {
  const occupied = Math.floor(w.beds * (0.5 + (wi % 3) * 0.1));
  return {
    wardId: w.wardId,
    wardName: w.wardName,
    wardType: w.wardType,
    totalBeds: w.beds,
    occupiedBeds: occupied,
    cleaningBeds: wi % 2,
    reservedBeds: wi % 3 === 0 ? 1 : 0,
    blockedBeds: 0,
    floorNumber: w.floor,
    wingName: w.wing,
    chargePerDay: w.charge,
    headNurseId: nurses[wi % nurses.length].nurseId,
    assignedDoctorIds: doctors.slice(0, 3).map((d) => d.doctorId),
    status: "Active",
    currentLoad: Math.round((occupied / w.beds) * 100),
  };
});

const beds = [];
let bedIdx = 0;
wardDefs.forEach((w) => {
  for (let b = 1; b <= w.beds; b++) {
    bedIdx++;
    const roomNum = `${100 + Math.floor((b - 1) / 2)}`;
    const statuses = ["Available", "Occupied", "Occupied", "Cleaning", "Reserved", "Blocked"];
    const status = b <= wards.find((x) => x.wardId === w.wardId).occupiedBeds ? "Occupied"
      : b === w.beds ? "Cleaning" : statuses[b % statuses.length];
    beds.push({
      bedId: `BED-${pad(bedIdx, 4)}`,
      bedNumber: `${w.wardId.split("-")[1]}-${String.fromCharCode(65 + (b % 26))}-${pad(b, 2)}`,
      wardId: w.wardId,
      wardName: w.wardName,
      roomNumber: roomNum,
      roomType: w.wardType === "ICU" ? "ICU" : w.wardType === "HDU" ? "HDU" : w.wardType,
      status,
      currentPatientUhid: null,
      currentPatientName: null,
      reservedForUhid: null,
      reservedForName: null,
      admissionId: null,
      isolationRequired: w.wardId === "W-ICU" && b % 5 === 0,
      isolationTypes: w.wardId === "W-ICU" && b % 5 === 0 ? ["Contact"] : [],
      specialEquipment: w.wardId === "W-ICU" ? ["Oxygen", "Monitor"] : b % 4 === 0 ? ["Oxygen"] : [],
      genderRestriction: w.wardId === "W-GEN-M" ? "Male" : w.wardId === "W-GEN-F" ? "Female" : "Any",
      isIcuBed: w.wardType === "ICU",
      isHduBed: w.wardType === "HDU",
      lastCleanedAt: isoNow(120),
      cleanedBy: nurses[bedIdx % nurses.length].name,
      blockedReason: status === "Blocked" ? "Maintenance" : null,
      bedChargePerDay: w.charge,
    });
  }
});

const ipdDoctors = doctors.map((d, i) => ({
  ...d,
  ipdWardAssignment: [wardDefs[i % wardDefs.length].wardId, wardDefs[(i + 1) % wardDefs.length].wardId],
  ipdVisitSchedule: i % 2 === 0 ? "Both" : "Morning",
  avgRoundDurationMins: 12 + (i % 8),
  onCallToday: i < 4,
  onCallPhone: `98${71000000 + i}`,
}));

const admissionRequests = Array.from({ length: 20 }, (_, i) => {
  const p = patients[i % patients.length];
  const doc = doctors[i % doctors.length];
  const ward = wardDefs[i % wardDefs.length];
  const cons = consultations[i % Math.max(consultations.length, 1)];
  const statuses = ["Pending", "Pending", "Approved", "Waitlisted", "Admitted", "Rejected"];
  return {
    requestId: `REQ-${today.replace(/-/g, "")}-${pad(i + 1)}`,
    uhid: p.uhid,
    patientName: p.fullName,
    age: p.age,
    gender: p.gender,
    mobile: p.mobile,
    bloodGroup: p.bloodGroup,
    requestedAt: isoNow(60 * (i + 1)),
    requestedBy: doc.doctorId,
    requestedByName: doc.name,
    requestedByRole: i % 3 === 0 ? "Front Desk" : "Doctor",
    sourceModule: ["OPD", "Reception", "Emergency", "Direct"][i % 4],
    opdEncounterId: cons?.consultationId ?? null,
    opdDate: today,
    opdDoctorName: doc.name,
    opdDiagnosis: cons?.assessment?.clinicalImpression ?? "Admission for further management",
    admittingDepartment: doc.department,
    admittingSpecialty: doc.department,
    preferredWard: ward.wardName,
    preferredBedType: ward.wardType,
    urgency: ["Elective", "Semi-Urgent", "Emergency"][i % 3],
    admissionType: ["Elective", "Emergency", "Daycare", "Planned Surgery"][i % 4],
    clinicalNotes: `Clinical admission request for ${p.fullName}. Requires inpatient care.`,
    vitalsFromOpd: { bp: "128/82", pulse: 78, temp: 37.1, spo2: 97, weight: 68, height: 170 },
    allergiesFromOpd: i % 5 === 0 ? ["Penicillin"] : [],
    mlcFlag: p.mlcFlag,
    mlcId: p.mlcId,
    triageLevelFromOpd: i % 4 === 0 ? "Orange" : null,
    insuranceTpaName: p.insuranceTpaName,
    policyNumber: p.policyNumber,
    policyValidity: p.policyValidity,
    preAuthLimit: 150000,
    preAuthStatus: ["Not Applied", "Pending", "Approved", "Rejected"][i % 4],
    depositPaidAtReception: 10000 + i * 500,
    depositReceiptNumber: `RCP-${pad(i + 1)}`,
    status: statuses[i % statuses.length],
    rejectionReason: null,
    approvedBy: statuses[i % statuses.length] === "Approved" ? "Admin User" : null,
    approvedAt: statuses[i % statuses.length] === "Approved" ? isoNow(30) : null,
    allocatedBedId: null,
    allocatedBedNumber: null,
    allocatedWard: null,
  };
});

const admissions = [];
const occupiedBeds = beds.filter((b) => b.status === "Occupied");
occupiedBeds.slice(0, 25).forEach((bed, i) => {
  const p = patients[i % patients.length];
  const doc = doctors[i % doctors.length];
  const nurse = nurses[i % nurses.length];
  const admId = `ADM-2026-${pad(i + 1)}`;
  const admDate = addDays(today, -(i % 10));
  admissions.push({
    admissionId: admId,
    uhid: p.uhid,
    patientName: p.fullName,
    age: p.age,
    gender: p.gender,
    bloodGroup: p.bloodGroup,
    mobile: p.mobile,
    photoUrl: p.photoUrl,
    admissionRequestId: admissionRequests[i % admissionRequests.length]?.requestId ?? null,
    opdEncounterId: consultations[i % Math.max(consultations.length, 1)]?.consultationId ?? null,
    admissionDate: admDate,
    admissionTime: "10:30",
    admissionType: "Elective",
    admittingDoctorId: doc.doctorId,
    admittingDoctorName: doc.name,
    attendingConsultants: [{ doctorId: doc.doctorId, name: doc.name, specialty: doc.department }],
    primaryNurseId: nurse.nurseId,
    primaryNurseName: nurse.name,
    wardId: bed.wardId,
    wardName: bed.wardName,
    bedId: bed.bedId,
    bedNumber: bed.bedNumber,
    roomNumber: bed.roomNumber,
    roomType: bed.roomType,
    bedChargePerDay: bed.bedChargePerDay,
    admittingDiagnosis: "Hypertension with complications",
    conditionOnArrival: ["Stable", "Serious", "Critical"][i % 3],
    vitalsOnAdmission: { bp: "130/85", pulse: 80, temp: 37, spo2: 96, weight: 70, height: 172, painScore: 3 },
    allergies: i % 4 === 0 ? [{ allergen: "Penicillin", type: "Drug", severity: "Severe" }] : [],
    mlcFlag: p.mlcFlag,
    mlcId: p.mlcId,
    triageLevel: null,
    isolationRequired: bed.isolationRequired,
    isolationTypes: bed.isolationTypes,
    fallRiskScore: ["Low", "Medium", "High"][i % 3],
    mobilityStatus: ["Ambulatory", "Assisted", "Bed Rest"][i % 3],
    skinCondition: "Intact",
    nutritionalStatus: "Normal",
    dietPreference: "General",
    attendantName: "Family Member",
    attendantRelationship: "Spouse",
    attendantMobile: `98${72000000 + i}`,
    attendantAltMobile: "",
    insuranceTpaName: p.insuranceTpaName,
    policyNumber: p.policyNumber,
    policyValidity: p.policyValidity,
    preAuthStatus: "Approved",
    depositPaid: 15000,
    depositReceiptNumber: `DEP-${pad(i + 1)}`,
    corporateFlag: i % 7 === 0,
    corporateCompanyName: i % 7 === 0 ? "TCS Ltd" : null,
    corporateEmployeeId: i % 7 === 0 ? `EMP-${i}` : null,
    abhaId: p.abhaId,
    expectedLos: 5 + (i % 5),
    targetDischargeDate: addDays(admDate, 5 + (i % 5)),
    status: i < 22 ? "Admitted" : ["Discharge Ready", "Discharged"][i % 2],
    dischargeDate: null,
    dischargeType: null,
    consentSigned: true,
    financialCounsellingDone: i % 3 !== 0,
    totalEstimatedCost: 85000 + i * 2000,
    notes: "",
  });
  bed.currentPatientUhid = p.uhid;
  bed.currentPatientName = p.fullName;
  bed.admissionId = admId;
});

const services = [];
const svcCats = ["Bed Charges", "Nursing", "Consultation", "Procedure", "Investigation", "Pharmacy", "Diet", "Equipment", "Consumable", "OT Charges"];
for (let i = 0; i < 60; i++) {
  services.push({
    serviceCode: `SVC-${pad(i + 1, 4)}`,
    serviceName: `${svcCats[i % svcCats.length]} - Service ${i + 1}`,
    category: svcCats[i % svcCats.length],
    baseRate: 500 + (i % 20) * 250,
    hsnCode: `9993${i % 10}`,
    taxPercent: 5,
  });
}

const nursingOrders = [];
admissions.slice(0, 15).forEach((adm, ai) => {
  ["Diet", "Monitoring", "IV Access", "Fall Precautions"].forEach((cat, ci) => {
    nursingOrders.push({
      orderId: `NO-${pad(nursingOrders.length + 1, 5)}`,
      admissionId: adm.admissionId,
      uhid: adm.uhid,
      patientName: adm.patientName,
      bedNumber: adm.bedNumber,
      wardId: adm.wardId,
      category: cat,
      instruction: `${cat} instruction for ${adm.patientName}`,
      frequency: ["Daily", "4-hourly", "Continuous", "PRN"][ci % 4],
      priority: ci === 0 ? "Routine" : "Urgent",
      orderedBy: adm.admittingDoctorName,
      orderedByRole: "Doctor",
      orderedAt: isoNow(100 + ai),
      startTime: isoNow(100),
      endTime: null,
      status: "Active",
      discontinuedBy: null,
      discontinuedAt: null,
      discontinuedReason: null,
      acknowledgedBy: adm.primaryNurseName,
      acknowledgedAt: isoNow(90),
      lastDoneAt: null,
      notes: "",
    });
  });
});

const marEntries = [];
const medNames = ["Paracetamol", "Amoxicillin", "Metformin", "Amlodipine", "Pantoprazole", "Ceftriaxone"];
admissions.slice(0, 6).forEach((adm) => {
  medNames.forEach((med, mi) => {
    marEntries.push({
      marId: `MAR-${pad(marEntries.length + 1, 5)}`,
      admissionId: adm.admissionId,
      uhid: adm.uhid,
      patientName: adm.patientName,
      bedNumber: adm.bedNumber,
      wardId: adm.wardId,
      medicineId: `MED-${mi}`,
      medicineName: med,
      genericName: med.toLowerCase(),
      dose: mi % 2 === 0 ? "500" : "1",
      unit: mi % 2 === 0 ? "mg" : "g",
      route: "Oral",
      frequency: "TDS",
      scheduledTimes: ["08:00", "14:00", "20:00", "02:00"],
      prescribedByDoctorId: adm.admittingDoctorId,
      prescribedByDoctorName: adm.admittingDoctorName,
      startDate: adm.admissionDate,
      endDate: addDays(today, 7),
      isNarcotic: mi === 5,
      isLasa: mi === 4,
      allergyFlag: mi === 1 && adm.allergies.length > 0,
      allergyWarningText: mi === 1 && adm.allergies.length > 0 ? "Penicillin allergy" : null,
      sourceModule: mi % 2 === 0 ? "OPD" : "IPD",
      doses: ["08:00", "14:00", "20:00", "02:00"].map((t, ti) => ({
        scheduledTime: t,
        status: ti === 0 ? "Administered" : ti === 1 ? "Scheduled" : "Scheduled",
        administeredBy: ti === 0 ? adm.primaryNurseName : null,
        administeredAt: ti === 0 ? isoNow(200) : null,
        heldReason: null,
        refusedReason: null,
        scannedDrugCode: null,
        notes: "",
      })),
    });
  });
});

const nursingFlowsheets = [];
admissions.slice(0, 6).forEach((adm) => {
  for (let h = 6; h <= 18; h++) {
    const bpSys = 110 + (h % 5) * 8;
    nursingFlowsheets.push({
      flowsheetId: `FS-${pad(nursingFlowsheets.length + 1, 5)}`,
      admissionId: adm.admissionId,
      uhid: adm.uhid,
      patientName: adm.patientName,
      bedNumber: adm.bedNumber,
      wardId: adm.wardId,
      entryTime: `${today}T${pad(h, 2)}:00:00`,
      enteredBy: adm.primaryNurseName,
      shift: h < 14 ? "Morning" : "Afternoon",
      bp: { systolic: bpSys, diastolic: 70 + (h % 4) * 3 },
      pulse: 72 + (h % 6),
      temperature: 36.8 + (h % 3) * 0.2,
      tempUnit: "C",
      spo2: h === 12 ? 88 : 96 + (h % 3),
      respiratoryRate: 16 + (h % 4),
      painScore: h % 5,
      intakeOral: 200,
      intakeIv: 500,
      intakeOther: 0,
      outputUrine: 150,
      outputDrain: 0,
      outputOther: 0,
      fallRiskScore: adm.fallRiskScore,
      mobilityStatus: adm.mobilityStatus,
      consciousness: "Alert",
      skinCondition: "Intact",
      remarks: "",
      abnormalFlags: h === 12 ? ["spo2"] : bpSys > 140 ? ["bp"] : [],
      criticalFlags: h === 12 ? ["spo2"] : [],
    });
  }
});

const dischargePlans = admissions.slice(0, 10).map((adm, i) => ({
  planId: `DP-${pad(i + 1, 5)}`,
  admissionId: adm.admissionId,
  uhid: adm.uhid,
  patientName: adm.patientName,
  bedNumber: adm.bedNumber,
  wardId: adm.wardId,
  attendingDoctorId: adm.admittingDoctorId,
  targetDischargeDate: adm.targetDischargeDate,
  expectedDischargeTime: "11:00",
  dischargeReadiness: ["Not Started", "In Progress", "Medically Ready", "Pending Billing", "Ready to Discharge"][i % 5],
  clinicalClearance: i > 2,
  nursingClearance: i > 3,
  billingClearance: i > 4,
  documentsReady: false,
  familyInformed: i > 1,
  dischargeType: "Routine",
  followUpDate: addDays(today, 14),
  followUpDoctorId: adm.admittingDoctorId,
  followUpDoctorName: adm.admittingDoctorName,
  followUpDepartment: "General Medicine",
  followUpInstructions: "Follow up in OPD",
  homeMedications: [{ medicineName: "Paracetamol", dose: "500mg", frequency: "TDS", duration: "5 days", instructions: "After food" }],
  homeEquipmentNeeded: [],
  transportArrangement: "Own",
  familyEducationDone: false,
  financialCounsellingDone: true,
  nursingChecklistItems: [
    { item: "Identity verified", isDone: i > 0 },
    { item: "Medications packed", isDone: i > 2 },
  ],
  notes: "",
  createdAt: isoNow(500),
  lastUpdatedAt: isoNow(100),
}));

const dischargeSummaries = admissions.slice(0, 8).map((adm, i) => ({
  summaryId: `DS-${pad(i + 1, 5)}`,
  admissionId: adm.admissionId,
  uhid: adm.uhid,
  patientName: adm.patientName,
  age: adm.age,
  gender: adm.gender,
  bloodGroup: adm.bloodGroup,
  photoUrl: adm.photoUrl,
  abhaId: adm.abhaId,
  admissionNumber: adm.admissionId,
  admissionDate: adm.admissionDate,
  dischargeDate: i < 5 ? today : null,
  wardName: adm.wardName,
  bedNumber: adm.bedNumber,
  attendingDoctorId: adm.admittingDoctorId,
  attendingDoctorName: adm.admittingDoctorName,
  attendingDoctorDesignation: "Consultant",
  attendingDoctorRegNumber: "MCI-12345",
  consultingDoctors: adm.attendingConsultants,
  chiefComplaint: "Fever and weakness",
  admittingDiagnosis: adm.admittingDiagnosis,
  finalDiagnosisPrimary: { icdCode: "I10", icdDescription: "Essential hypertension" },
  finalDiagnosisSecondary: [],
  procedures: [],
  hospitalCourse: "Patient admitted and managed conservatively. Improved significantly.",
  investigationsSummary: [{ testName: "CBC", date: adm.admissionDate, result: "WNL", referenceRange: "Normal", isAbnormal: false }],
  medicationsOnDischarge: dischargePlans[i]?.homeMedications ?? [],
  dischargeAdvice: "Rest at home. Take medications as prescribed. Report warning signs immediately.",
  followUpInstructions: "Follow up in 2 weeks",
  warningSignsToWatch: ["Fever", "Breathlessness"],
  nextAppointmentDate: addDays(today, 14),
  nextAppointmentDoctor: adm.admittingDoctorName,
  conditionAtDischarge: "Improved",
  dischargeTypeAtSummary: "Routine",
  mlcFlag: adm.mlcFlag,
  mlcId: adm.mlcId,
  status: i === 0 ? "Draft" : i < 5 ? "Final" : "Draft",
  createdAt: isoNow(400),
  lastUpdatedAt: isoNow(50),
  finalizedAt: i === 0 ? null : i < 5 ? isoNow(40) : null,
  fhirPushStatus: "Not Pushed",
}));

const deathLamaRecords = [
  { recordId: "DL-001", type: "Death", admissionId: admissions[20]?.admissionId, uhid: admissions[20]?.uhid, patientName: admissions[20]?.patientName, age: 78, gender: "Male", wardName: admissions[20]?.wardName, bedNumber: admissions[20]?.bedNumber, attendingDoctorId: doctors[0].doctorId, attendingDoctorName: doctors[0].name, attendingDoctorRegNumber: "MCI-111", timeOfDeath: "14:30", dateOfDeath: addDays(today, -2), causeOfDeath: "Cardiac arrest", placeOfDeath: "ICU", certifyingDoctorName: doctors[0].name, certifyingDoctorRegNumber: "MCI-111", certificationTime: isoNow(3000), mlcFlag: false, mlcId: null, policeStation: null, officerName: null, intimationTime: null, firNumber: null, bodyHandoverTo: { name: "Son", relationship: "Child", mobile: "9876543210", idType: "Aadhaar", idNumber: "XXXX" }, bodyHandoverTime: isoNow(2900), witness1Name: "Nurse A", witness1Designation: "Staff Nurse", witness2Name: "Nurse B", witness2Designation: "Senior Nurse", valuablesReturned: true, valuablesList: ["Watch"], postMortemRequired: false, deathCertificateRefNumber: null, instructionsGivenToFamily: true, createdAt: isoNow(3000) },
  { recordId: "DL-002", type: "LAMA", admissionId: admissions[21]?.admissionId, uhid: admissions[21]?.uhid, patientName: admissions[21]?.patientName, wardName: admissions[21]?.wardName, bedNumber: admissions[21]?.bedNumber, requestTime: isoNow(2000), requestedBy: "Guardian", reason: "Financial Constraints", doctorInformedName: doctors[1].name, doctorInformedAt: isoNow(1990), doctorRecommendation: "Advised to continue treatment", risksExplainedToPatient: true, patientOrGuardianSigned: true, signerName: "Guardian", signerRelationship: "Spouse", witnessNurseName: nurses[0].name, pendingDuesAmount: 12000, medicationsProvided: 3, followUpAdvised: true, followUpDate: addDays(today, 7), followUpDoctor: doctors[1].name, createdAt: isoNow(1980) },
];

const billingEstimates = admissions.slice(0, 12).map((adm, i) => ({
  estimateId: `EST-${pad(i + 1, 5)}`,
  admissionId: adm.admissionId,
  uhid: adm.uhid,
  patientName: adm.patientName,
  admissionType: adm.admissionType,
  wardName: adm.wardName,
  bedType: adm.roomType,
  estimatedLos: adm.expectedLos,
  packageName: null,
  packageRate: null,
  bedChargePerDay: adm.bedChargePerDay,
  totalBedCharge: adm.bedChargePerDay * adm.expectedLos,
  nursingChargePerDay: 800,
  totalNursingCharge: 800 * adm.expectedLos,
  doctorVisitChargePerDay: 1500,
  totalDoctorCharge: 1500 * adm.expectedLos,
  dietChargePerDay: 400,
  totalDietCharge: 400 * adm.expectedLos,
  procedureCharges: [],
  investigationCharges: [{ testName: "CBC", amount: 450 }],
  pharmacyEstimatePerDay: 600,
  totalPharmacyEstimate: 600 * adm.expectedLos,
  grossTotal: adm.totalEstimatedCost,
  insuranceCoverage: 50000,
  patientPayable: adm.totalEstimatedCost - 50000,
  depositPaid: adm.depositPaid,
  netOutstanding: Math.max(0, adm.totalEstimatedCost - 50000 - adm.depositPaid),
  estimateSharedWithFamily: i % 2 === 0,
  financialCounsellingDone: adm.financialCounsellingDone,
  createdAt: isoNow(600),
  lastUpdatedAt: isoNow(100),
}));

const waitlist = admissionRequests.filter((r) => r.status === "Waitlisted").slice(0, 8).map((r, i) => ({
  waitlistId: `WL-${pad(i + 1, 4)}`,
  requestId: r.requestId,
  uhid: r.uhid,
  patientName: r.patientName,
  age: r.age,
  gender: r.gender,
  mobile: r.mobile,
  requestedWard: r.preferredWard,
  preferredBedType: r.preferredBedType,
  urgency: r.urgency,
  requestAge: 2 + i * 2,
  position: i + 1,
  estimatedBedAvailability: addDays(today, 1),
  alternateWardOffered: null,
  alternateWardAccepted: false,
  escalationFlag: i > 4,
  escalationReason: i > 4 ? "Waiting > 8 hours" : null,
  addedAt: r.requestedAt,
  notes: "",
}));

const wardRoundNotes = admissions.slice(0, 12).map((adm, i) => ({
  roundNoteId: `RN-${pad(i + 1, 5)}`,
  admissionId: adm.admissionId,
  uhid: adm.uhid,
  patientName: adm.patientName,
  bedNumber: adm.bedNumber,
  wardId: adm.wardId,
  doctorId: adm.admittingDoctorId,
  doctorName: adm.admittingDoctorName,
  roundDate: today,
  roundTime: `${8 + (i % 4)}:30`,
  shiftLabel: "Morning",
  subjective: "Patient reports improved appetite",
  objective: "Vitals stable",
  assessment: "Improving",
  plan: "Continue current management",
  pendingLabResults: [],
  activeIssues: ["Hypertension"],
  actionsOrdered: ["Continue medications"],
  dischargeFlag: i % 5 === 0,
  transferRisk: null,
  reviewedAt: isoNow(50),
  markedReviewedBy: adm.admittingDoctorName,
}));

const progressNotes = wardRoundNotes.map((r) => ({
  noteId: r.roundNoteId,
  admissionId: r.admissionId,
  uhid: r.uhid,
  patientName: r.patientName,
  bedNumber: r.bedNumber,
  doctorId: r.doctorId,
  doctorName: r.doctorName,
  noteType: "Progress Note",
  noteDate: r.roundDate,
  noteTime: r.roundTime,
  shiftLabel: r.shiftLabel,
  content: `S: ${r.subjective}\nO: ${r.objective}\nA: ${r.assessment}\nP: ${r.plan}`,
  createdAt: isoNow(80),
}));

const handovers = Array.from({ length: 8 }, (_, i) => ({
  handoverId: `HO-${pad(i + 1, 4)}`,
  shiftDate: addDays(today, -(i % 3)),
  outgoingShift: ["Morning", "Afternoon", "Night"][i % 3],
  incomingShift: ["Afternoon", "Night", "Morning"][(i + 1) % 3],
  wardId: wardDefs[i % wardDefs.length].wardId,
  outgoingStaffId: nurses[i].nurseId,
  outgoingStaffName: nurses[i].name,
  outgoingStaffRole: "Nurse",
  incomingStaffId: nurses[(i + 1) % nurses.length].nurseId,
  incomingStaffName: nurses[(i + 1) % nurses.length].name,
  incomingStaffRole: "Nurse",
  admissionsThisShift: [{ patientName: admissions[i]?.patientName ?? "Patient", bedNumber: admissions[i]?.bedNumber ?? "A-01" }],
  dischargesThisShift: [],
  transfersThisShift: [],
  deathsLamaThisShift: [],
  criticalPatients: admissions[i]?.conditionOnArrival === "Critical" ? [{ patientName: admissions[i].patientName, bedNumber: admissions[i].bedNumber, criticalNote: "Monitor closely" }] : [],
  overdueMARDoses: [],
  pendingInvestigations: [],
  activeAlerts: [],
  bedsUnderCleaning: beds.filter((b) => b.status === "Cleaning").slice(0, 2).map((b) => b.bedNumber),
  handoverNotes: "Routine handover completed",
  incomingAcknowledged: i % 2 === 0,
  incomingAcknowledgedAt: i % 2 === 0 ? isoNow(20) : null,
  createdAt: isoNow(100 + i),
  printedAt: null,
}));

const alertTypes = ["Critical Vitals", "Missed MAR Dose", "MAR Allergy Match", "Discharge Delay", "Long Stay Flag", "Admission Request Pending", "Waitlist Escalation"];
const alerts = Array.from({ length: 20 }, (_, i) => {
  const adm = admissions[i % admissions.length];
  return {
    alertId: `ALT-IPD-${pad(i + 1, 4)}`,
    type: alertTypes[i % alertTypes.length],
    severity: i % 5 === 0 ? "Critical" : i % 3 === 0 ? "Warning" : "Info",
    message: `${alertTypes[i % alertTypes.length]} for ${adm.patientName}`,
    relatedUhid: adm.uhid,
    relatedPatientName: adm.patientName,
    relatedBedNumber: adm.bedNumber,
    relatedWardName: adm.wardName,
    timestamp: isoNow(10 * i),
    isRead: i > 12,
    actionRequired: "Review patient chart",
    contextData: { admissionId: adm.admissionId },
  };
});

const bedCensus = Array.from({ length: 30 }, (_, i) => {
  const d = addDays(today, -(29 - i));
  const total = beds.length;
  const occupied = 45 + (i % 10);
  return {
    date: d,
    totalBeds: total,
    occupiedBeds: occupied,
    availableBeds: total - occupied - 5,
    cleaningBeds: 3,
    reservedBeds: 2,
    blockedBeds: 0,
    bor: Math.round((occupied / total) * 100),
    admissionsToday: 3 + (i % 4),
    dischargesToday: 2 + (i % 3),
    deathsToday: i % 10 === 0 ? 1 : 0,
    lamaToday: i % 15 === 0 ? 1 : 0,
    transfersIn: 1,
    transfersOut: 1,
    avgLos: 4.2 + (i % 3) * 0.3,
    byWard: wards.map((w) => ({ wardId: w.wardId, wardName: w.wardName, occupied: w.occupiedBeds, available: w.totalBeds - w.occupiedBeds, bor: w.currentLoad })),
  };
});

const wardTransfers = admissions.slice(0, 5).map((adm, i) => {
  const fromBed = beds.find((b) => b.bedId === adm.bedId);
  const toBed = beds.find((b) => b.status === "Available" && b.wardId !== adm.wardId);
  return {
    transferId: `TRF-${pad(i + 1, 5)}`,
    admissionId: adm.admissionId,
    uhid: adm.uhid,
    patientName: adm.patientName,
    fromBedId: adm.bedId,
    fromBedNumber: adm.bedNumber,
    fromWardId: adm.wardId,
    fromWardName: adm.wardName,
    fromRoomNumber: adm.roomNumber,
    toBedId: toBed?.bedId ?? adm.bedId,
    toBedNumber: toBed?.bedNumber ?? adm.bedNumber,
    toWardId: toBed?.wardId ?? adm.wardId,
    toWardName: toBed?.wardName ?? adm.wardName,
    toRoomNumber: toBed?.roomNumber ?? adm.roomNumber,
    transferType: ["Bed-to-Bed", "Ward-to-Ward", "ICU Step-up"][i % 3],
    transferReason: "Clinical upgrade",
    approvedByDoctorId: adm.admittingDoctorId,
    approvedByDoctorName: adm.admittingDoctorName,
    transferredAt: isoNow(500 + i * 10),
    transferredByNurseId: adm.primaryNurseId,
    transferredByNurseName: adm.primaryNurseName,
    receivingNurseId: nurses[(i + 2) % nurses.length].nurseId,
    receivingNurseName: nurses[(i + 2) % nurses.length].name,
    handoverNotes: { currentCondition: "Stable", activeOrdersSummary: "Continue meds", pendingInvestigations: "CBC pending", medicationNotes: "", specialPrecautions: "" },
    specialEquipmentUsed: ["Oxygen"],
    isolationContinued: false,
    fromBedStatusAfter: "Cleaning",
    toBedStatusAfter: "Occupied",
  };
});

const files = {
  wards: wards,
  beds: beds,
  admissionRequests: admissionRequests,
  admissions: admissions,
  wardTransfers: wardTransfers,
  nursingOrders: nursingOrders,
  mar: marEntries,
  nursingFlowsheets: nursingFlowsheets,
  dischargePlans: dischargePlans,
  dischargeSummaries: dischargeSummaries,
  deathLamaRecords: deathLamaRecords,
  billingEstimates: billingEstimates,
  waitlist: waitlist,
  wardRoundNotes: wardRoundNotes,
  handovers: handovers,
  alerts: alerts,
  bedCensus: bedCensus,
  nurses: nurses,
  services: services,
  progressNotes: progressNotes,
  doctors: ipdDoctors,
};

Object.entries(files).forEach(([name, data]) => {
  fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify(data, null, 2));
  console.log(`Wrote ${name}.json (${Array.isArray(data) ? data.length : 1} records)`);
});
