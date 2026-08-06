const fs = require("fs");
const path = require("path");

const dir = __dirname;
const doctors = JSON.parse(
  fs.readFileSync(path.join(dir, "../reception/doctors.json"), "utf8")
);
const patients = JSON.parse(
  fs.readFileSync(path.join(dir, "../reception/patients.json"), "utf8")
);

const districts = [
  { name: "Rajkot", code: "GJ-RJK", count: 8 },
  { name: "Ahmedabad", code: "GJ-AHD", count: 4 },
  { name: "Surat", code: "GJ-SRT", count: 3 },
  { name: "Jamnagar", code: "GJ-JMN", count: 3 },
  { name: "Bhavnagar", code: "GJ-BVN", count: 2 },
];

const names = [
  "Ramesh Kumar", "Priya Sharma", "Amit Patel", "Sunita Reddy", "Vikram Singh",
  "Anita Desai", "Suresh Iyer", "Kavita Nair", "Rahul Mehta", "Deepa Joshi",
  "Arun Menon", "Meera Shah", "Kiran Rao", "Pooja Agarwal", "Sanjay Gupta",
  "Lata Verma", "Harsh Joshi", "Nisha Patel", "Ravi Desai", "Baby of Priya",
];

function abhaNum(i) {
  const base = String(43000000000000 + i * 1111111111).slice(0, 14);
  return `${base.slice(0, 2)}-${base.slice(2, 6)}-${base.slice(6, 10)}-${base.slice(10, 14)}`;
}

function abhaAddr(name, dob, i) {
  const parts = name.toLowerCase().replace(/[^a-z\s]/g, "").split(" ").filter(Boolean);
  const fn = parts[0] || "user";
  const ln = parts[parts.length - 1] || "health";
  const year = new Date(dob).getFullYear();
  return `${fn}.${ln}${year % 100}@abdm`;
}

let districtIdx = 0;
let districtCount = 0;
function nextDistrict() {
  const d = districts[districtIdx];
  districtCount++;
  if (districtCount >= d.count) { districtIdx++; districtCount = 0; }
  return d || districts[0];
}

const abhaProfiles = names.map((name, i) => {
  const p = patients[i % patients.length];
  const dob = i === 18 ? "2015-06-12" : i === 19 ? "2018-03-20" : i >= 16 ? "1955-01-15" : `19${70 + (i % 30)}-${String((i % 12) + 1).padStart(2, "0")}-15`;
  const gender = i % 3 === 1 || i === 5 || i === 7 ? "F" : "M";
  const dist = nextDistrict();
  const kycVerified = i < 5;
  const pmjayLinked = i < 3;
  const mobile = `98${String(76543210 + i).slice(-8)}`;
  return {
    id: `ABHA-MOCK-${String(i + 1).padStart(3, "0")}`,
    abhaNumber: abhaNum(i + 1),
    abhaAddress: abhaAddr(name, dob, i),
    name,
    gender,
    dob,
    yearOfBirth: new Date(dob).getFullYear(),
    mobile,
    mobileMasked: `98XXXXX${mobile.slice(-3)}`,
    email: `${name.toLowerCase().replace(/\s+/g, ".")}@email.com`,
    aadhaarLinked: kycVerified,
    kycStatus: kycVerified ? "VERIFIED" : "PENDING",
    kycMode: kycVerified ? "AADHAAR_OTP" : "MOBILE_OTP",
    profilePhoto: null,
    address: {
      line: `${10 + i}, Main Road`,
      district: dist.name,
      state: "GUJARAT",
      stateCode: "GJ",
      pincode: String(360000 + i * 11),
      country: "India",
    },
    createdAt: "2023-06-10T11:23:00Z",
    lastUpdated: "2024-02-14T08:45:00Z",
    abhdStatus: "ACTIVE",
    linkedHospitalPatientId: p?.uhid || `UH-2024-${String(i + 1).padStart(5, "0")}`,
    linkedRecords: {
      opConsultations: 2 + (i % 5),
      diagnosticReports: 1 + (i % 4),
      prescriptions: 2 + (i % 6),
      dischargeSummaries: i % 3,
      immunizationRecords: i % 2,
      wellnessRecords: 0,
    },
    pmjayBeneficiaryId: pmjayLinked ? `GJ-WB-${String(120394 + i).padStart(6, "0")}-001` : null,
    pmjayLinked,
    consentCount: 2 + (i % 3),
    activeConsents: i % 4 === 0 ? 0 : 1,
    facilityLinkedAt: "2024-01-15T09:30:00Z",
    ...(i === 18 || i === 19 ? { guardianAbha: abhaAddr("Priya Sharma", "1990-01-01", 0) } : {}),
  };
});

const consentStatuses = [
  { status: "GRANTED", purpose: "CAREMGT" },
  { status: "GRANTED", purpose: "HPAYMT" },
  { status: "GRANTED", purpose: "PATRQT" },
  { status: "GRANTED", purpose: "BTG", btg: true },
  { status: "DENIED", purpose: "DSRCH" },
  { status: "DENIED", purpose: "HPAYMT" },
  { status: "EXPIRED", purpose: "CAREMGT" },
  { status: "EXPIRED", purpose: "CAREMGT" },
  { status: "REVOKED", purpose: "CAREMGT" },
  { status: "REQUESTED", purpose: "CAREMGT" },
  { status: "REQUESTED", purpose: "HPAYMT" },
  { status: "REQUESTED", purpose: "DSRCH" },
  { status: "GRANTED", purpose: "CAREMGT", external: true },
  { status: "GRANTED", purpose: "CAREMGT", external: true },
  { status: "GRANTED", purpose: "BTG", btg: true, guardian: true },
];

const consentRecords = consentStatuses.map((cs, i) => {
  const profile = abhaProfiles[i % abhaProfiles.length];
  const doc = doctors[i % doctors.length];
  const created = cs.status === "EXPIRED" ? "2023-06-15T09:15:00Z" : cs.status === "REQUESTED" ? new Date(Date.now() - 3600000).toISOString() : "2024-06-15T09:15:00Z";
  const expires = cs.status === "EXPIRED" ? "2023-12-15T23:59:59Z" : "2024-12-15T23:59:59Z";
  const granted = cs.status === "GRANTED";
  return {
    consentRequestId: `CR-20240615-${String(i + 1).padStart(4, "0")}`,
    status: cs.status,
    createdAt: created,
    updatedAt: granted ? "2024-06-15T09:18:32Z" : created,
    expiresAt: expires,
    patientAbhaNumber: profile.abhaNumber,
    patientAbhaAddress: profile.abhaAddress,
    patientName: profile.name,
    requestedBy: {
      doctorName: doc.name,
      doctorId: doc.doctorId,
      hprId: `HPR-33-2024-${String(91 + i).padStart(4, "0")}`,
      department: doc.department,
      designation: doc.designation,
    },
    hiu: { id: "HFR-GJ-H-2024-0551", name: "Lifeline Multispeciality Hospital" },
    hip: cs.external
      ? { id: "HFR-GJ-H-2022-0310", name: "Civil Hospital Rajkot" }
      : { id: "HFR-GJ-H-2024-0551", name: "Lifeline Multispeciality Hospital" },
    purpose: {
      code: cs.purpose,
      display: cs.purpose === "CAREMGT" ? "Care Management" : cs.purpose === "BTG" ? "Break the Glass" : cs.purpose === "HPAYMT" ? "Healthcare Payment" : cs.purpose === "DSRCH" ? "Research" : "Patient Requested",
      description: "For patient care and treatment at this facility",
    },
    hiTypes: ["OPConsultation", "DiagnosticReport", "Prescription"],
    dateRange: { from: "2022-01-01T00:00:00Z", to: "2024-06-15T23:59:59Z" },
    permission: {
      accessMode: "VIEW",
      dataEraseAt: expires,
      frequency: { unit: "HOUR", value: 24, repeats: 0 },
    },
    ...(cs.btg ? { btgReason: "Patient unconscious", guardianConsent: !!cs.guardian } : {}),
    ...(cs.status === "DENIED" ? { denialReason: "Patient declined data sharing for this purpose" } : {}),
    ...(cs.status === "REVOKED" ? { revokedBy: profile.abhaAddress, revokeReason: "Patient revoked consent via PHR app" } : {}),
    consentArtifact: granted ? {
      id: `CA-20240615-${String(i + 1).padStart(4, "0")}`,
      createdAt: "2024-06-15T09:18:32Z",
      signature: `MOCK-SHA256-SIG-${String(i).padStart(32, "0")}`,
      valid: true,
    } : null,
    notification: {
      sentAt: created,
      channel: "PHR_APP",
      acknowledged: granted || cs.status === "DENIED",
      respondedAt: granted || cs.status === "DENIED" ? "2024-06-15T09:18:32Z" : null,
      responseTime: granted ? "3m 2s" : null,
    },
    fetchedRecords: granted ? {
      count: 7,
      fetchedAt: "2024-06-15T09:19:45Z",
      breakdown: { OPConsultation: 3, DiagnosticReport: 2, Prescription: 2 },
    } : null,
    auditLog: [
      { event: "CONSENT_REQUESTED", actor: doc.doctorId, timestamp: created },
      { event: "NOTIFICATION_SENT", actor: "ABDM_GATEWAY", timestamp: created },
      ...(granted ? [{ event: "CONSENT_GRANTED", actor: profile.abhaAddress, timestamp: "2024-06-15T09:18:32Z" }] : []),
      ...(cs.status === "DENIED" ? [{ event: "CONSENT_DENIED", actor: profile.abhaAddress, timestamp: "2024-06-15T09:20:00Z" }] : []),
    ],
  };
});

const healthRecords = abhaProfiles.slice(0, 5).map((profile) => ({
  patientAbhaNumber: profile.abhaNumber,
  records: [
    {
      id: "HR-OP-20240210-001",
      type: "OPConsultation",
      typeDisplay: "OP Consultation",
      date: "2024-02-10",
      facilityName: "Civil Hospital Rajkot",
      facilityId: "HFR-GJ-H-2022-0310",
      facilityType: "Government",
      doctorName: "Dr. Anand Shah",
      doctorSpecialty: "General Medicine",
      chiefComplaint: "Fever with body aches for 3 days",
      diagnosis: [{ code: "A90", display: "Dengue fever, unspecified", certainty: "Confirmed" }],
      vitalSigns: { bp: "118/76 mmHg", pulse: "92 bpm", temp: "102.4°F", spo2: "97%", weight: "72 kg" },
      notes: "Patient presents with high-grade fever. NS1 positive. Advised rest and hydration.",
      criticalFlag: false,
      followUpDate: "2024-02-14",
    },
    {
      id: "HR-DR-20240211-001",
      type: "DiagnosticReport",
      typeDisplay: "Diagnostic Report",
      date: "2024-02-11",
      facilityName: "PathCare Diagnostics",
      facilityId: "HFR-GJ-L-2021-0089",
      facilityType: "Private Lab",
      doctorName: "Dr. Meena Patel",
      doctorSpecialty: "Pathology",
      reportName: "Complete Blood Count (CBC)",
      category: "LAB",
      findings: [
        { test: "Hemoglobin", value: "13.2", unit: "g/dL", refRange: "13-17", flag: "NORMAL" },
        { test: "Platelet Count", value: "98000", unit: "/µL", refRange: "150000-400000", flag: "LOW" },
      ],
      impression: "Thrombocytopenia — consistent with dengue fever",
      criticalFlag: true,
      criticalReason: "Platelet count below 1 lakh",
      reportUrl: null,
    },
    {
      id: "HR-RX-20240210-001",
      type: "Prescription",
      typeDisplay: "Prescription",
      date: "2024-02-10",
      facilityName: "Civil Hospital Rajkot",
      facilityId: "HFR-GJ-H-2022-0310",
      facilityType: "Government",
      doctorName: "Dr. Anand Shah",
      hprVerified: true,
      medications: [
        { name: "Paracetamol 650mg", sig: "TID × 5 days", route: "Oral", qty: 15 },
      ],
      criticalFlag: false,
    },
    {
      id: "HR-DS-20231105-001",
      type: "DischargeSummary",
      typeDisplay: "Discharge Summary",
      date: "2023-11-05",
      facilityName: "Rajkot Civil Hospital",
      facilityId: "HFR-GJ-H-2022-0310",
      facilityType: "Government",
      doctorName: "Dr. Kavita Mehta",
      doctorSpecialty: "Surgery",
      admissionDate: "2023-10-29",
      dischargeDate: "2023-11-05",
      admissionDiagnosis: "Acute Appendicitis",
      dischargeDiagnosis: "Post-appendectomy, uncomplicated",
      procedures: ["Laparoscopic appendectomy"],
      pmjayClaimId: "CLM-GJ-2023-45678",
      dischargeCondition: "Stable",
      followUpInstructions: "Review after 7 days.",
      criticalFlag: false,
    },
    {
      id: "HR-IMM-20220315-001",
      type: "ImmunizationRecord",
      typeDisplay: "Immunization Record",
      date: "2022-03-15",
      facilityName: "Urban PHC Rajkot",
      facilityId: "HFR-GJ-PHC-2019-0041",
      facilityType: "Government PHC",
      vaccine: "COVID-19 (Covishield)",
      dose: "Dose 2",
      batchNumber: "4120Z01",
      manufacturer: "Serum Institute of India",
      administrator: "ANM Kamla Bai",
      nextDoseDate: null,
      certificateId: "COVID-CERT-GJ-8734651",
      criticalFlag: false,
    },
  ],
}));

const pmjayBeneficiaries = abhaProfiles.slice(0, 10).map((profile, i) => ({
  beneficiaryId: profile.pmjayBeneficiaryId || `GJ-WB-${String(120394 + i).padStart(6, "0")}-001`,
  urn: `PMJAY-GJ-2024-${7834562 + i}`,
  scheme: "AB-PMJAY",
  stateScheme: "MA VATSALYA YOJANA",
  name: profile.name,
  fatherName: "Suresh Kumar",
  dob: profile.dob,
  gender: profile.gender === "F" ? "Female" : "Male",
  mobile: profile.mobile,
  aadhaarLinked: profile.aadhaarLinked,
  state: "Gujarat",
  stateCode: "GJ",
  district: profile.address.district,
  districtCode: "GJ-RJK",
  address: `${profile.address.line}, ${profile.address.district} - ${profile.address.pincode}`,
  cardStatus: "ACTIVE",
  cardGeneratedOn: "2022-01-14",
  annualLimit: 500000,
  usedAmount: 45200 + i * 5000,
  availableBalance: 500000 - (45200 + i * 5000),
  familySize: 3,
  familyMembers: [
    { name: profile.name, relation: "Self", dob: profile.dob, gender: profile.gender === "F" ? "Female" : "Male", uid: profile.pmjayBeneficiaryId, abhaLinked: true },
    { name: "Spouse Member", relation: "Spouse", dob: "1996-07-22", gender: "Female", uid: `GJ-WB-${String(120394 + i).padStart(6, "0")}-002`, abhaLinked: false },
  ],
  activeAdmission: null,
  claimHistory: i < 3 ? [{
    claimId: "CLM-GJ-2023-45678",
    claimAmount: 45200,
    approvedAmount: 45200,
    procedure: "Laparoscopic Appendectomy",
    hbpCode: "HBP2003",
    admissionDate: "2023-10-29",
    dischargeDate: "2023-11-05",
    hospital: "Rajkot Civil Hospital",
    status: "SETTLED",
    settlementDate: "2023-11-20",
    rejectionReason: null,
  }] : [],
  eligiblePackageCategories: ["General Surgery", "General Medicine", "Orthopedics", "Gynecology"],
  eCardQrData: `PMJAY|GJ|${profile.pmjayBeneficiaryId}|${profile.name.toUpperCase()}|${profile.dob}|${profile.gender}|${profile.mobile}|ACTIVE`,
}));

const hfrFacility = {
  facilityId: "HFR-GJ-H-2024-0551",
  facilityName: "Lifeline Multispeciality Hospital",
  facilityType: "Hospital",
  facilitySubType: "Multispeciality",
  ownership: "Private",
  ownershipSubType: "For-Profit",
  registrationNumber: "GJ-HOS-2019-004821",
  registrationAuthority: "Gujarat Medical Services Corporation",
  hfrRegisteredOn: "2022-08-15",
  hfrLastUpdated: "2024-03-10",
  abdmStatus: "ACTIVE",
  systemsIntegrated: ["HIS", "LIS", "RIS", "PACS"],
  address: {
    line: "Survey No. 24, University Road",
    landmark: "Near Atal Sarovar Lake",
    city: "Rajkot",
    district: "Rajkot",
    districtLGDCode: "GJ-RJK",
    state: "Gujarat",
    stateLGDCode: "GJ-24",
    pincode: "360005",
  },
  contact: {
    phone: "0281-2234567",
    mobile: "9016234567",
    email: "abdm@lifelinehospital.com",
    website: "www.lifelinehospital.com",
    abdmPOCName: "Mr. Rajesh Trivedi",
    abdmPOCEmail: "abdm.poc@lifelinehospital.com",
  },
  infrastructure: {
    beds: 200, icuBeds: 20, nicuBeds: 10, operationTheatres: 6,
    emergency24x7: true, bloodBank: true, pharmacy: true, diagnosticLab: true, imagingRadiology: true,
  },
  specialties: ["General Medicine", "General Surgery", "Cardiology", "Orthopedics", "Gynecology & Obstetrics", "Pediatrics", "Neurology", "Oncology"],
  pmjayEmpanelled: true,
  pmjayEmpanelmentId: "EMP-GJ-PMJAY-2022-00341",
  pmjayEmpanelledOn: "2022-10-01",
  abdmCompliance: {
    hipEnabled: true, hiuEnabled: true, consentManagerLinked: true, digitalSignatureActive: true,
    fhirCompliant: true, lastComplianceAudit: "2024-04-15", complianceScore: 94,
    nextAuditDue: "2024-10-15", abdmCertificateId: "ABDM-CERT-GJ-2022-0551",
  },
  gatewayConfig: {
    subscriberId: "HFR-GJ-H-2024-0551",
    clientId: "lifeline-rajkot",
    environment: "SANDBOX",
    gatewayBaseUrl: "https://dev.abdm.gov.in/gateway",
  },
};

const councils = ["Gujarat Medical Council", "Gujarat Medical Council", "Maharashtra Medical Council"];
const hprDoctors = doctors.map((doc, i) => ({
  doctorId: doc.doctorId,
  name: doc.name,
  hprId: `HPR-33-2024-${String(91 + i).padStart(4, "0")}`,
  hprRegisteredOn: "2022-09-10",
  hprLastUpdated: "2024-01-05",
  hprStatus: i >= 13 ? "PENDING" : i >= 11 ? "NOT_REGISTERED" : "VERIFIED",
  medicalCouncil: councils[i % councils.length],
  stateCode: "GJ",
  registrationNumber: `GMC-2014-${23456 + i}`,
  registrationYear: 2014,
  qualification: doc.qualifications,
  qualifyingInstitute: "BJ Medical College, Ahmedabad",
  specialty: doc.department,
  subSpecialty: doc.department,
  yearsOfExperience: 8 + (i % 12),
  digitalSignatureActive: i < 11,
  digitalSignatureCertExpiry: "2025-09-09",
  linkedFacilities: ["HFR-GJ-H-2024-0551"],
  teleconsultEnabled: false,
  abdmCompliantPrescription: i < 13,
}));

const specialties = ["General Surgery", "Orthopedics", "Cardiology", "Gynecology", "Pediatrics", "Neurology", "Oncology", "Nephrology", "Ophthalmology", "ENT"];
const packages = [];
let hbp = 2001;
specialties.forEach((spec) => {
  for (let j = 0; j < 5; j++) {
    packages.push({
      hbpCode: `HBP${hbp++}`,
      packageName: `${spec} Package ${j + 1}`,
      specialty: spec,
      packageRate: 8000 + j * 12000 + specialties.indexOf(spec) * 3000,
      duration: `${2 + (j % 4)}-${4 + (j % 3)} days`,
      implants: j % 3 === 0,
      preAuthRequired: true,
      emergencyPreAuthWaived: true,
      icdCodes: [`K3${j}`, `K35.${j}`],
      description: `Covers ${spec.toLowerCase()} procedure including surgeon, anaesthesia, OT, ward stay`,
    });
  }
});

const write = (name, data) => fs.writeFileSync(path.join(dir, name), JSON.stringify(data, null, 2));
write("abha-profiles.json", abhaProfiles);
write("consent-records.json", consentRecords);
write("health-records.json", healthRecords);
write("pmjay-beneficiaries.json", pmjayBeneficiaries);
write("hfr-facility.json", hfrFacility);
write("hpr-doctors.json", hprDoctors);
write("abdm-packages.json", packages);
console.log("ABDM seeds generated:", packages.length, "packages,", abhaProfiles.length, "profiles");
