/**
 * Aligns reception patients, ABDM ABHA profiles, and PM-JAY beneficiaries for demo flows.
 * Run: node mock-json/scripts/align-patient-seeds.js
 */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const patientsPath = path.join(root, "reception", "patients.json");
const abhaPath = path.join(root, "abdm", "abha-profiles.json");
const beneficiariesPath = path.join(root, "pmjay", "beneficiaries.json");

const MATRIX = [
  { uhid: "UH-2024-00001", name: "Ramesh Kumar", abha: "43-0011-1111-1111", pmjay: "GJ-WB-120394-001", pmjayFlagged: true },
  { uhid: "UH-2024-00002", name: "Priya Sharma", abha: "43-0022-2222-2222", pmjay: "GJ-WB-120395-001", pmjayFlagged: true },
  { uhid: "UH-2024-00003", name: "Amit Patel", abha: "91-0022-3333-4444", pmjay: null, pmjayFlagged: false },
  { uhid: "UH-2024-00004", name: "Lakshmi Devi", abha: "55-0033-4444-5555", pmjay: "GJ-WB-120396-001", pmjayFlagged: true },
  { uhid: "UH-2024-00005", name: "Suresh Reddy", abha: null, pmjay: "GJ-WB-120397-001", pmjayFlagged: true },
  { uhid: "UH-2024-00006", name: "Kavita Singh", abha: "66-0044-5555-6666", pmjay: null, pmjayFlagged: false },
  { uhid: "UH-2024-00007", name: "Vikram Joshi", abha: "77-0055-6666-7777", pmjay: "GJ-WB-120398-001", pmjayFlagged: true },
  { uhid: "UH-2024-00008", name: "Anita Desai", abha: null, pmjay: null, pmjayFlagged: false },
  { uhid: "UH-2024-00009", name: "Mohammed Khan", abha: "88-0066-7777-8888", pmjay: "GJ-WB-120399-001", pmjayFlagged: true },
  { uhid: "UH-2024-00010", name: "Sunita Verma", abha: "99-0077-8888-9999", pmjay: null, pmjayFlagged: false },
];

const patients = JSON.parse(fs.readFileSync(patientsPath, "utf8"));
const abhaProfiles = JSON.parse(fs.readFileSync(abhaPath, "utf8"));
let beneficiaries = JSON.parse(fs.readFileSync(beneficiariesPath, "utf8"));

for (const row of MATRIX) {
  const p = patients.find((x) => x.uhid === row.uhid);
  if (!p) continue;
  p.fullName = row.name;
  if (row.abha) {
    p.abhaId = row.abha;
    p.kycStatus = "VERIFIED";
    p.abhaLinkMode = "link";
  }
  if (row.pmjay) {
    p.pmjayBeneficiaryId = row.pmjay;
    p.pmjayFlagged = row.pmjayFlagged;
  } else {
    delete p.pmjayBeneficiaryId;
    p.pmjayFlagged = false;
  }

  let profile = abhaProfiles.find((a) => a.linkedHospitalPatientId === row.uhid || a.abhaNumber === row.abha);
  if (row.abha && profile) {
    profile.name = row.name;
    profile.abhaNumber = row.abha;
    profile.linkedHospitalPatientId = row.uhid;
    profile.pmjayBeneficiaryId = row.pmjay;
    profile.pmjayLinked = !!row.pmjay;
  }

  if (row.pmjay) {
    let ben = beneficiaries.find((b) => b.beneficiaryId === row.pmjay);
    if (ben) {
      ben.name = row.name;
      ben.linkedUhid = row.uhid;
    }
  }
}

fs.writeFileSync(patientsPath, JSON.stringify(patients, null, 2));
fs.writeFileSync(abhaPath, JSON.stringify(abhaProfiles, null, 2));
fs.writeFileSync(beneficiariesPath, JSON.stringify(beneficiaries, null, 2));
console.log(`Aligned ${MATRIX.length} patients across reception, abdm, pmjay seeds.`);
