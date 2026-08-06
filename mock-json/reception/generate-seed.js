const fs = require("fs");
const path = require("path");
const dir = __dirname;
const today = "2026-06-08";

const names = [
  ["Rajesh Kumar", "Male", "B+", "Mumbai"],
  ["Priya Sharma", "Female", "O+", "Pune"],
  ["Amit Patel", "Male", "A+", "Ahmedabad"],
  ["Sunita Reddy", "Female", "AB+", "Hyderabad"],
  ["Vikram Singh", "Male", "O-", "Delhi"],
  ["Anita Desai", "Female", "B-", "Mumbai"],
  ["Suresh Iyer", "Male", "A-", "Chennai"],
  ["Kavita Nair", "Female", "O+", "Kochi"],
  ["Rahul Mehta", "Male", "B+", "Surat"],
  ["Deepa Joshi", "Female", "A+", "Nagpur"],
  ["Arun Menon", "Male", "AB-", "Thiruvananthapuram"],
  ["Meera Krishnan", "Female", "O+", "Bangalore"],
  ["Sanjay Gupta", "Male", "B+", "Jaipur"],
  ["Pooja Agarwal", "Female", "A+", "Lucknow"],
  ["Kiran Rao", "Male", "O+", "Visakhapatnam"],
  ["Lakshmi Pillai", "Female", "B+", "Kozhikode"],
  ["Harish Choudhary", "Male", "A+", "Bhopal"],
  ["Nisha Verma", "Female", "O-", "Indore"],
  ["Gopal Das", "Male", "B-", "Kolkata"],
  ["Rekha Banerjee", "Female", "AB+", "Kolkata"],
  ["Mohammed Ali", "Male", "O+", "Lucknow"],
  ["Fatima Khan", "Female", "A+", "Mumbai"],
  ["Ravi Shankar", "Male", "B+", "Chennai"],
  ["Geeta Patel", "Female", "O+", "Vadodara"],
  ["Manoj Tiwari", "Male", "A-", "Varanasi"],
  ["Shalini Rao", "Female", "B+", "Mysore"],
  ["Dinesh Kulkarni", "Male", "O+", "Pune"],
  ["Anjali Deshmukh", "Female", "A+", "Nashik"],
  ["Prakash Nair", "Male", "B+", "Thrissur"],
  ["Sneha Iyer", "Female", "O+", "Coimbatore"],
];
const tpas = ["Star Health", "Medi Assist", "Paramount TPA", "Raksha TPA", "Heritage Health", "Family Health Plan", "", ""];
const mlcIds = ["MLC-20250608-001", "MLC-20250608-002", "MLC-20250607-003", "MLC-20250606-004", "MLC-20250605-005"];
const mlcPatients = [2, 7, 12, 19, 25];

const patients = names.map((n, i) => {
  const yr = i < 15 ? 2024 : 2025;
  const num = String(i + 1).padStart(5, "0");
  const mobile = "9" + String(8700000000 + i * 1234567).slice(0, 9);
  const isMlc = mlcPatients.includes(i);
  const dob = new Date(1960 + (i % 40), i % 12, (i % 28) + 1).toISOString().split("T")[0];
  const age = 2026 - parseInt(dob.slice(0, 4));
  return {
    uhid: `UH-${yr}-${num}`,
    fullName: n[0],
    dob,
    age,
    gender: n[1],
    bloodGroup: n[2],
    mobile,
    email: n[0].toLowerCase().replace(" ", ".") + "@email.com",
    address: { line1: `${i + 10} MG Road`, city: n[3], pincode: String(400000 + i * 100), state: "Maharashtra" },
    aadharLastFour: String(1000 + i),
    insuranceTpaName: tpas[i % tpas.length],
    policyNumber: tpas[i % tpas.length] ? `POL-${10000 + i}` : "",
    policyValidity: tpas[i % tpas.length] ? "2026-12-31" : "",
    abhaId: i % 3 === 0 ? `14-1234-5678-${9000 + i}` : "",
    photoUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(n[0])}`,
    registrationDate: `${yr}-0${(i % 9) + 1}-15`,
    lastVisitDate: today,
    visitCount: 1 + (i % 12),
    primaryDiagnosis: ["Hypertension", "Diabetes Type 2", "Fever", "Back Pain", "Asthma", "Migraine"][i % 6],
    consentSms: true,
    consentWhatsapp: i % 2 === 0,
    consentEmail: i % 3 === 0,
    duplicateFlag: i === 14,
    mlcFlag: isMlc,
    mlcId: isMlc ? mlcIds[mlcPatients.indexOf(i)] : null,
  };
});
fs.writeFileSync(path.join(dir, "patients.json"), JSON.stringify(patients, null, 2));

const depts = ["General Medicine", "Cardiology", "Orthopedics", "Pediatrics", "Gynecology", "Dermatology", "ENT", "Ophthalmology", "Neurology", "Gastroenterology", "Pulmonology", "Urology"];
const doctors = Array.from({ length: 15 }, (_, i) => ({
  doctorId: `DR-${String(i + 1).padStart(3, "0")}`,
  name: `Dr. ${["Agarwal", "Banerjee", "Chopra", "Desai", "Fernandes", "Gupta", "Hegde", "Iyer", "Joshi", "Kapoor", "Lal", "Menon", "Nair", "Patel", "Reddy"][i]}`,
  designation: i < 5 ? "Senior Consultant" : "Consultant",
  department: depts[i % 12],
  qualifications: "MBBS, MD",
  availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  slots: ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00"],
  currentOpdRoom: ["G-101", "C-201", "O-301", "P-401", "GY-501", "D-601", "E-701", "OP-801", "N-901", "GA-1001", "PU-1101", "U-1201"][i % 12],
  avgConsultationMins: 12 + (i % 8),
  isAvailableToday: i !== 7,
}));
fs.writeFileSync(path.join(dir, "doctors.json"), JSON.stringify(doctors, null, 2));

const statuses = ["Scheduled", "Confirmed", "Checked-in", "No-show", "Cancelled", "Rescheduled", "Pending Confirmation"];
const types = ["New", "Follow-up", "Emergency", "Tele"];
const bookedVia = ["Walk-in", "Phone", "Online", "Kiosk", "App", "WhatsApp Bot"];
const appointments = [];
for (let i = 0; i < 52; i++) {
  const p = patients[i % patients.length];
  const d = doctors[i % doctors.length];
  const dayOffset = i < 40 ? (i % 8) : 0;
  const date = new Date("2026-06-08");
  date.setDate(date.getDate() + dayOffset);
  const slotDate = date.toISOString().split("T")[0];
  const hour = 9 + (i % 8);
  const isOnline = i >= 40;
  appointments.push({
    appointmentId: `APT-2025-${String(i + 1).padStart(5, "0")}`,
    uhid: isOnline && i % 3 === 0 ? "" : p.uhid,
    patientName: isOnline && i % 3 === 0 ? ["Rohan Verma", "Kavya Shah", "Isha Malhotra", "Tarun Bose"][i % 4] : p.fullName,
    patientMobile: isOnline && i % 3 === 0 ? `98${String(10000000 + i)}` : p.mobile,
    doctorId: d.doctorId,
    doctorName: d.name,
    department: d.department,
    slot: { date: slotDate, time: `${String(hour).padStart(2, "0")}:${i % 2 === 0 ? "00" : "30"}` },
    type: types[i % types.length],
    status: isOnline ? "Pending Confirmation" : statuses[i % 6],
    tokenNumber: i < 40 ? `T${String(i + 1).padStart(3, "0")}` : "",
    notes: "",
    bookedVia: isOnline ? bookedVia[2 + (i % 3)] : bookedVia[i % 4],
    bookedAt: `${slotDate}T08:00:00.000Z`,
  });
}
fs.writeFileSync(path.join(dir, "appointments.json"), JSON.stringify(appointments, null, 2));

const queueStatuses = ["Waiting", "In Progress", "Done", "Cancelled"];
const priorities = ["Normal", "Senior", "Emergency", "Differently-abled"];
const queue = Array.from({ length: 40 }, (_, i) => {
  const apt = appointments[i];
  const waitMins = 5 + (i % 45);
  const called = new Date(`2026-06-08T${apt.slot.time}`);
  called.setMinutes(called.getMinutes() - waitMins);
  return {
    tokenNumber: apt.tokenNumber,
    uhid: apt.uhid,
    patientName: apt.patientName,
    doctorId: apt.doctorId,
    appointmentId: apt.appointmentId,
    status: queueStatuses[i % 4 === 3 ? 3 : i % 3],
    calledAt: i % 4 === 1 ? called.toISOString() : null,
    waitingSince: called.toISOString(),
    estimatedCallTime: apt.slot.time,
    priority: priorities[i % 10 === 0 ? 2 : i % 7 === 0 ? 1 : 0],
  };
});
fs.writeFileSync(path.join(dir, "queue.json"), JSON.stringify(queue, null, 2));

const rels = ["Spouse", "Parent", "Child", "Sibling", "Friend", "Caretaker"];
const visitors = Array.from({ length: 20 }, (_, i) => {
  const p = patients[i % patients.length];
  const entry = new Date(`2026-06-08T${String(8 + (i % 10)).padStart(2, "0")}:00:00`);
  const overstay = i < 3;
  return {
    passId: `VP-20250608-${String(i + 1).padStart(3, "0")}`,
    visitorName: `Visitor ${i + 1}`,
    mobile: `98${String(20000000 + i)}`,
    relationship: rels[i % rels.length],
    patientUhid: p.uhid,
    patientName: p.fullName,
    ward: ["General Ward A", "General Ward B", "Semi-Private", "Private", "ICU"][i % 5],
    purpose: ["General Visit", "Medical Discussion", "Emergency", "Caretaker Duty"][i % 4],
    entryTime: entry.toISOString(),
    exitTime: i % 4 === 0 ? new Date(entry.getTime() + 3600000).toISOString() : null,
    status: overstay ? "Overstay" : i % 4 === 0 ? "Exited" : "Active",
    photo: `https://api.dicebear.com/7.x/avataaars/svg?seed=visitor${i}`,
  };
});
fs.writeFileSync(path.join(dir, "visitors.json"), JSON.stringify(visitors, null, 2));

const alertTypes = ["Duplicate", "Insurance Expiry", "No-show", "Overstay Visitor", "Bed Request", "Emergency Walk-in"];
const severities = ["Info", "Warning", "Critical"];
const alerts = Array.from({ length: 15 }, (_, i) => {
  const p = patients[i % patients.length];
  return {
    alertId: `ALT-${String(i + 1).padStart(4, "0")}`,
    type: alertTypes[i % alertTypes.length],
    severity: severities[i % 3],
    message: `${alertTypes[i % alertTypes.length]} alert for ${p.fullName}`,
    relatedUhid: p.uhid,
    relatedName: p.fullName,
    timestamp: new Date(Date.now() - i * 3600000).toISOString(),
    isRead: i > 4,
  };
});
fs.writeFileSync(path.join(dir, "alerts.json"), JSON.stringify(alerts, null, 2));

const services = [
  ["CONS-001", "OPD Consultation", 500, "999311"],
  ["ECG-001", "12-Lead ECG", 350, "999312"],
  ["XRAY-001", "Chest X-Ray", 450, "999313"],
  ["DRESS-001", "Wound Dressing", 200, "999314"],
  ["LAB-001", "CBC Panel", 300, "999315"],
  ["LAB-002", "Lipid Profile", 650, "999316"],
  ["USG-001", "Abdominal USG", 1200, "999317"],
  ["INJ-001", "Injection Administration", 150, "999318"],
  ["NEB-001", "Nebulization", 250, "999319"],
  ["IV-001", "IV Cannulation", 300, "999320"],
];
const allServices = [];
for (let i = 0; i < 30; i++) {
  const s = services[i % services.length];
  allServices.push({
    code: s[0].replace("001", String(i + 1).padStart(3, "0")),
    name: s[1],
    rate: s[2] + (i % 5) * 50,
    hsnCode: s[3],
  });
}
fs.writeFileSync(path.join(dir, "services.json"), JSON.stringify(allServices, null, 2));

const mlcCases = mlcPatients.map((pi, i) => ({
  mlcId: mlcIds[i],
  uhid: patients[pi].uhid,
  patientName: patients[pi].fullName,
  natureOfCase: ["Road Accident", "Assault", "Burns", "Poisoning", "Fall"][i],
  broughtBy: ["Police", "Ambulance", "Self", "Bystander", "Family"][i],
  policeIntimationRequired: i % 2 === 0,
  policeStationName: i % 2 === 0 ? "Andheri Police Station" : "",
  intimationSentAt: i % 2 === 0 ? "2026-06-08T10:30:00.000Z" : null,
  reportingOfficerName: i % 2 === 0 ? "SI Ramesh Patil" : "",
  createdAt: `2026-06-0${8 - i}T09:00:00.000Z`,
}));
fs.writeFileSync(path.join(dir, "mlcCases.json"), JSON.stringify(mlcCases, null, 2));

const wards = [
  { ward: "General Ward A", category: "General", beds: 15, ratePerDay: 1500 },
  { ward: "General Ward B", category: "General", beds: 15, ratePerDay: 1500 },
  { ward: "Semi-Private", category: "Semi-Private", beds: 12, ratePerDay: 3500 },
  { ward: "Private", category: "Private", beds: 10, ratePerDay: 6000 },
  { ward: "ICU", category: "ICU", beds: 8, ratePerDay: 12000 },
];
const beds = [];
let bedNum = 1;
wards.forEach((w) => {
  for (let i = 0; i < w.beds; i++) {
    const occupied = bedNum % 5 === 0;
    beds.push({
      bedId: `BED-${String(bedNum).padStart(3, "0")}`,
      bedNumber: `${w.ward.charAt(0)}${i + 1}`,
      ward: w.ward,
      category: w.category,
      ratePerDay: w.ratePerDay,
      status: occupied ? "Occupied" : bedNum % 7 === 0 ? "Under Cleaning" : bedNum % 11 === 0 ? "Reserved" : "Available",
      patientUhid: occupied ? patients[bedNum % patients.length].uhid : null,
      patientName: occupied ? patients[bedNum % patients.length].fullName : null,
    });
    bedNum++;
  }
});
fs.writeFileSync(path.join(dir, "beds.json"), JSON.stringify(beds, null, 2));

const admissionTypes = ["Elective", "Emergency", "Daycare"];
const urgencies = ["Normal", "Urgent"];
const admissionRequests = Array.from({ length: 8 }, (_, i) => {
  const p = patients[i + 5];
  const d = doctors[i % doctors.length];
  return {
    requestId: `ADM-REQ-${String(i + 1).padStart(4, "0")}`,
    uhid: p.uhid,
    patientName: p.fullName,
    admittingDoctorId: d.doctorId,
    admittingDoctor: d.name,
    department: d.department,
    admissionType: admissionTypes[i % 3],
    urgency: urgencies[i % 2],
    requestedAt: new Date(Date.now() - i * 7200000).toISOString(),
    status: "Pending",
  };
});
fs.writeFileSync(path.join(dir, "admissionRequests.json"), JSON.stringify(admissionRequests, null, 2));

const shiftHandovers = [
  {
    id: "SH-001",
    shiftPeriod: { start: "2026-06-07T22:00:00.000Z", end: "2026-06-08T06:00:00.000Z" },
    staffName: "Vikram Singh",
    incomingStaff: "Priya Sharma",
    notes: "Dr. Iyer on leave tomorrow. 2 pending admissions.",
    completedAt: "2026-06-08T06:05:00.000Z",
    summary: { totalRegistrations: 12, opdCheckins: 18, tokensIssued: 22, tokensClosed: 20, noShows: 2, admissionsProcessed: 1, copaymentsTotal: 4500, unresolvedAlerts: 3, pendingAdmissions: 2, activeVisitorPasses: 5 },
  },
  {
    id: "SH-002",
    shiftPeriod: { start: "2026-06-07T14:00:00.000Z", end: "2026-06-07T22:00:00.000Z" },
    staffName: "Anita Desai",
    incomingStaff: "Vikram Singh",
    notes: "MLC case in ER - coordinate with police.",
    completedAt: "2026-06-07T22:10:00.000Z",
    summary: { totalRegistrations: 15, opdCheckins: 20, tokensIssued: 25, tokensClosed: 23, noShows: 1, admissionsProcessed: 2, copaymentsTotal: 6200, unresolvedAlerts: 2, pendingAdmissions: 3, activeVisitorPasses: 7 },
  },
];
fs.writeFileSync(path.join(dir, "shiftHandovers.json"), JSON.stringify(shiftHandovers, null, 2));

const visitHistory = patients.slice(0, 20).map((p, i) => ({
  uhid: p.uhid,
  visits: Array.from({ length: 2 + (i % 4) }, (_, j) => ({
    date: `2026-0${5 - (j % 3)}-${String(10 + j).padStart(2, "0")}`,
    visitType: ["OPD", "IPD", "Emergency"][j % 3],
    doctor: doctors[j % doctors.length].name,
    diagnosis: ["Hypertension", "Fever", "Fracture", "Diabetes"][j % 4],
    disposition: ["Discharged", "Referred", "Admitted"][j % 3],
    hasRecords: j % 2 === 0,
  })),
}));
fs.writeFileSync(path.join(dir, "visitHistory.json"), JSON.stringify(visitHistory, null, 2));

const bills = patients.slice(0, 10).map((p, i) => ({
  uhid: p.uhid,
  pendingBills: [
    { id: `BILL-${i}-1`, serviceName: "OPD Consultation", amount: 500, date: today, status: i % 2 === 0 ? "Pending" : "Paid" },
    { id: `BILL-${i}-2`, serviceName: "Lab Tests", amount: 800, date: today, status: "Pending" },
  ],
  lastPayment: { amount: 500, date: "2026-06-01", method: "UPI" },
  insuranceBalance: p.insuranceTpaName ? 50000 - i * 1000 : 0,
}));
fs.writeFileSync(path.join(dir, "bills.json"), JSON.stringify(bills, null, 2));

const copayments = [];
fs.writeFileSync(path.join(dir, "copayments.json"), JSON.stringify(copayments, null, 2));

const admissions = [];
fs.writeFileSync(path.join(dir, "admissions.json"), JSON.stringify(admissions, null, 2));

console.log("All seed files generated");
