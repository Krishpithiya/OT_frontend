const fs = require("fs");
const path = require("path");
const dir = __dirname;
const receptionDir = path.join(dir, "..", "reception");
const opdDir = path.join(dir, "..", "opd");
const today = "2026-06-08";

const patients = JSON.parse(fs.readFileSync(path.join(receptionDir, "patients.json"), "utf8"));
const doctors = JSON.parse(fs.readFileSync(path.join(receptionDir, "doctors.json"), "utf8"));
let invOrders = [];
try {
  invOrders = JSON.parse(fs.readFileSync(path.join(opdDir, "investigationOrders.json"), "utf8"));
} catch { /* optional */ }

const pad = (n, w = 5) => String(n).padStart(w, "0");
const isoAt = (h, m = 0) => `${today}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00.000Z`;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

const studyTypes = ["X-Ray", "CT", "MRI", "USG", "Mammography", "Fluoroscopy", "DEXA", "Angiography"];
const modalities = ["CT", "MRI", "X-Ray", "USG", "Mammography", "Fluoroscopy", "DEXA"];
const bodyParts = ["Chest", "Abdomen", "Brain", "Spine", "Knee", "Pelvis", "Shoulder", "Hip", "Neck", "Liver"];
const urgencies = ["Routine", "Urgent", "STAT"];
const sources = ["OPD", "IPD", "Emergency", "Direct"];
const orderStatuses = ["Ordered", "Scheduled", "In Worklist", "In Progress", "Completed", "Cancelled"];
const contrastTypes = ["None", "IV", "Oral", "Rectal", "Other"];
const pregnancyStatuses = ["Not Applicable", "Negative", "Positive", "Unknown"];

const radiologistNames = [
  "Dr. Priya Mehta", "Dr. Anil Sharma", "Dr. Kavita Desai", "Dr. Rohit Patel",
  "Dr. Neha Gupta", "Dr. Suresh Iyer", "Dr. Meena Joshi", "Dr. Vikram Singh",
  "Dr. Divya Reddy", "Dr. Arjun Nair", "Dr. Lakshmi Rao", "Dr. Sanjay Kulkarni",
];
const techNames = [
  "Rahul Verma", "Sneha Shah", "Amit Joshi", "Pooja Agarwal", "Kiran Nair",
  "Deepak Menon", "Anjali Rao", "Vikash Singh", "Nisha Patel", "Gaurav Desai",
  "Swati Kulkarni", "Manish Gupta", "Rekha Iyer", "Harsh Mehta", "Lata Sharma",
];
const rooms = {
  CT: "CT Suite 1", MRI: "MRI Bay 2", "X-Ray": "X-Ray Room 3", USG: "USG Room 1",
  Mammography: "Mammo Suite", Fluoroscopy: "Fluoro Room", DEXA: "DEXA Room",
};

const radiologists = radiologistNames.map((name, i) => ({
  radiologistId: `RAD-${pad(i + 1, 3)}`,
  name,
  designation: i < 2 ? "Senior Consultant" : "Consultant Radiologist",
  subspecialty: ["Neuroradiology", "Musculoskeletal", "Chest", "Abdomen", "Women's Imaging", "General"][i % 6],
  phone: `98${71000000 + i}`,
  isOnDuty: i % 3 !== 2,
  currentQueueCount: rand(2, 12),
  maxQueueCount: 15,
  avgReportTAT: rand(30, 90),
  signatureName: name.replace("Dr. ", ""),
  eSignatureAvailable: true,
  photoUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=Rad${i}`,
}));

const technicians = techNames.map((name, i) => ({
  technicianId: `TECH-${pad(i + 1, 3)}`,
  name,
  designation: i < 3 ? "Senior Technologist" : "Radiology Technologist",
  modalitySpecialty: pick(modalities.concat(["Mixed"])),
  phone: `98${72000000 + i}`,
  shift: ["Morning", "Afternoon", "Night"][i % 3],
  roomName: rooms[pick(modalities)],
  currentLoad: rand(1, 8),
  maxLoad: 10,
  isOnDuty: i % 4 !== 3,
  photoUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=Tech${i}`,
}));

const modalityList = modalities.map((m, i) => ({
  modalityId: `MOD-${pad(i + 1, 3)}`,
  modality: m,
  roomName: rooms[m],
  floor: 1 + (i % 3),
  status: i === 5 ? "Maintenance" : i % 4 === 0 ? "Busy" : "Open",
  currentStudyCount: rand(2, 12),
  dailyCapacity: m === "MRI" ? 12 : m === "CT" ? 18 : 24,
  currentDelayMins: rand(0, 45),
  technicianId: technicians[i % technicians.length].technicianId,
  radiologistId: radiologists[i % radiologists.length].radiologistId,
  pacsConnected: i !== 5,
  dicomMwLAvailable: i !== 5,
  notes: i === 5 ? "Scheduled maintenance until 14:00" : "",
}));

const billingMappings = [];
let mapIdx = 0;
studyTypes.forEach((st) => {
  bodyParts.slice(0, 4).forEach((bp) => {
    mapIdx++;
    const base = st === "MRI" ? 8500 : st === "CT" ? 4500 : st === "X-Ray" ? 600 : st === "USG" ? 1200 : 2000;
    billingMappings.push({
      mappingId: `MAP-${pad(mapIdx, 3)}`,
      studyType: st,
      bodyPart: bp,
      procedureCode: `RAD-${st.slice(0, 2).toUpperCase()}-${pad(mapIdx, 3)}`,
      serviceName: `${st} ${bp}`,
      baseRate: base,
      gstRate: 5,
      isGstExempt: false,
      hsnSacCode: "999311",
      department: "Radiology",
      billingCategory: "Radiology",
      defaultCharge: base,
      urgentChargeMultiplier: 1.25,
      notes: "",
    });
  });
});

const orders = [];
for (let i = 1; i <= 50; i++) {
  const p = patients[(i - 1) % patients.length];
  const doc = doctors[(i - 1) % doctors.length];
  const st = pick(studyTypes);
  const mod = st === "Angiography" ? "CT" : st === "DEXA" ? "DEXA" : st;
  const urg = i <= 3 ? "STAT" : i <= 10 ? "Urgent" : pick(urgencies);
  const status = orderStatuses[Math.min(i % 6, 5)];
  const hasAcc = status !== "Ordered" && status !== "Cancelled";
  orders.push({
    orderId: `RAD-ORD-2026-${pad(i)}`,
    uhid: p.uhid,
    patientName: p.fullName,
    age: p.age,
    gender: p.gender,
    mobile: p.mobile,
    sourceModule: pick(sources),
    sourceEncounterId: i % 3 === 0 ? `CON-${pad(i)}` : i % 3 === 1 ? `ADM-${pad(i)}` : null,
    orderedAt: isoAt(7 + (i % 10), i % 60),
    orderedByDoctorId: doc.doctorId,
    orderedByDoctorName: doc.name,
    department: pick(["General Medicine", "Orthopedics", "Neurology", "Surgery", "Emergency"]),
    studyType: st,
    bodyPart: pick(bodyParts),
    clinicalIndication: pick(["Rule out fracture", "Chronic pain evaluation", "Follow-up scan", "Pre-operative assessment", "Suspected mass"]),
    urgency: urg,
    contrastRequired: st === "CT" || st === "MRI" ? Math.random() > 0.4 : false,
    contrastType: st === "CT" ? pick(["IV", "None"]) : "None",
    pregnancyStatus: p.gender === "Female" && p.age < 50 ? pick(pregnancyStatuses) : "Not Applicable",
    allergyAlert: i % 8 === 0,
    allergyNotes: i % 8 === 0 ? "Contrast allergy - Iodine" : "",
    preferredDate: today,
    preferredTimeSlot: `${9 + (i % 8)}:00`,
    status,
    accessionNumber: hasAcc ? `ACC-2026-${pad(i)}` : null,
    procedureCode: `RAD-${mod.slice(0, 2).toUpperCase()}-${pad(i % 20 + 1, 3)}`,
    billingStatus: status === "Ordered" ? "Not Charged" : pick(["Charged", "Partially Charged", "Charged"]),
    notes: "",
  });
}

const slotTimes = ["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00"];
const schedules = modalities.map((mod, mi) => {
  const booked = orders.filter((o) => (o.studyType === mod || (mod === "CT" && o.studyType === "Angiography")) && o.status !== "Cancelled").slice(0, 8);
  const slots = slotTimes.map((t, si) => {
    const ord = booked[si];
    return {
      slotTime: t,
      isAvailable: !ord,
      orderId: ord?.orderId ?? null,
      accessionNumber: ord?.accessionNumber ?? null,
      patientName: ord?.patientName ?? null,
      studyType: ord?.studyType ?? null,
      bodyPart: ord?.bodyPart ?? null,
      urgency: ord?.urgency ?? null,
      durationMins: mod === "MRI" ? 45 : mod === "CT" ? 30 : 15,
      prepNotes: ord?.contrastRequired ? "NPO 4 hours, creatinine check" : "",
    };
  });
  return {
    scheduleId: `SCH-${pad(mi + 1, 3)}`,
    modality: mod,
    date: today,
    roomName: rooms[mod],
    technicianId: technicians[mi % technicians.length].technicianId,
    roomStatus: modalityList[mi].status,
    slots,
    blockedReasons: modalityList[mi].status === "Maintenance" ? ["Equipment calibration"] : [],
    maxSlots: slotTimes.length,
    currentLoad: booked.length,
    estimatedDelayMins: modalityList[mi].currentDelayMins,
  };
});

const wlStatuses = ["Pending Prep", "Ready for Scan", "In Scan", "Images Sent", "QC Pending", "Completed"];
const worklist = orders.filter((o) => o.accessionNumber && o.status !== "Cancelled").slice(0, 40).map((o, i) => {
  const mod = o.studyType === "Angiography" ? "CT" : o.studyType === "DEXA" ? "DEXA" : o.studyType;
  const ws = wlStatuses[Math.min(i % 6, 5)];
  return {
    worklistId: `WL-${pad(i + 1)}`,
    accessionNumber: o.accessionNumber,
    orderId: o.orderId,
    uhid: o.uhid,
    patientName: o.patientName,
    age: o.age,
    gender: o.gender,
    studyType: o.studyType,
    bodyPart: o.bodyPart,
    modality: mod,
    clinicalIndication: o.clinicalIndication,
    priority: o.urgency,
    status: ws,
    scheduledAt: isoAt(9 + (i % 8)),
    arrivedAt: ws !== "Pending Prep" ? isoAt(8 + (i % 8), 15) : null,
    prepStartedAt: ["Ready for Scan", "In Scan", "Images Sent", "QC Pending", "Completed"].includes(ws) ? isoAt(9 + (i % 7), 0) : null,
    scanStartedAt: ["In Scan", "Images Sent", "QC Pending", "Completed"].includes(ws) ? isoAt(9 + (i % 7), 20) : null,
    scanCompletedAt: ["Images Sent", "QC Pending", "Completed"].includes(ws) ? isoAt(9 + (i % 7), 45) : null,
    technicianId: technicians[i % technicians.length].technicianId,
    technicianName: technicians[i % technicians.length].name,
    roomName: rooms[mod] || rooms.CT,
    contrastRequired: o.contrastRequired,
    fastingRequired: o.contrastRequired,
    pregnancyCheckDone: o.pregnancyStatus !== "Unknown",
    allergyVerified: !o.allergyAlert || i % 3 !== 0,
    imagesSentToPacsAt: ["Images Sent", "QC Pending", "Completed"].includes(ws) ? isoAt(10 + (i % 6), 0) : null,
    qcFlag: ws === "QC Pending",
    qcNotes: ws === "QC Pending" ? "Motion artifact review" : "",
    notes: "",
  };
});

const studyStatuses = ["Archived", "Reading", "Reported", "Released", "Critical", "Recalled"];
const studies = orders.filter((o) => o.accessionNumber).slice(0, 50).map((o, i) => {
  const mod = o.studyType === "Angiography" ? "CT" : o.studyType === "DEXA" ? "DEXA" : o.studyType;
  const rad = radiologists[i % radiologists.length];
  const tech = technicians[i % technicians.length];
  const ss = studyStatuses[Math.min(i % 6, 4)];
  const critical = ss === "Critical" || (i % 12 === 0);
  return {
    studyId: `STD-${pad(i + 1)}`,
    accessionNumber: o.accessionNumber,
    orderId: o.orderId,
    uhid: o.uhid,
    patientName: o.patientName,
    age: o.age,
    gender: o.gender,
    studyType: o.studyType,
    bodyPart: o.bodyPart,
    modality: mod,
    indication: o.clinicalIndication,
    studyDate: today,
    studyTime: `${9 + (i % 8)}:${String((i * 7) % 60).padStart(2, "0")}`,
    status: ss,
    radiologistId: rad.radiologistId,
    radiologistName: rad.name,
    technicianId: tech.technicianId,
    technicianName: tech.name,
    imageCount: rand(80, 400),
    seriesCount: rand(3, 12),
    dicomStudyUid: `1.2.840.113619.2.55.${1000000 + i}`,
    dicomSeriesUids: Array.from({ length: rand(2, 5) }, (_, j) => `1.2.840.113619.2.55.${1000000 + i}.${j}`),
    pacsPath: `/pacs/archive/${today}/${o.accessionNumber}`,
    lastViewedAt: ss === "Reading" ? isoAt(11 + (i % 5)) : null,
    criticalFinding: critical,
    criticalFindingText: critical ? "Acute intracranial hemorrhage suspected" : "",
    reportId: ["Reported", "Released", "Critical"].includes(ss) ? `RPT-${pad(i + 1)}` : null,
    billingStatus: o.billingStatus,
    externalShareStatus: i % 10 === 0 ? "Shared" : "None",
    notes: "",
  };
});

const reportStatuses = ["Draft", "In Review", "Finalized", "Released", "Amended"];
const reports = studies.filter((s) => s.reportId).slice(0, 40).map((s, i) => {
  const rs = reportStatuses[Math.min(i % 5, 3)];
  return {
    reportId: s.reportId,
    studyId: s.studyId,
    accessionNumber: s.accessionNumber,
    orderId: s.orderId,
    uhid: s.uhid,
    patientName: s.patientName,
    age: s.age,
    gender: s.gender,
    studyType: s.studyType,
    bodyPart: s.bodyPart,
    modality: s.modality,
    radiologistId: s.radiologistId,
    radiologistName: s.radiologistName,
    status: rs,
    dictatedAt: isoAt(10 + (i % 6)),
    finalizedAt: ["Finalized", "Released"].includes(rs) ? isoAt(11 + (i % 5)) : null,
    releasedAt: rs === "Released" ? isoAt(12 + (i % 4)) : null,
    turnaroundMins: rand(25, 120),
    findings: `${s.bodyPart} ${s.studyType}: No acute abnormality. ${s.criticalFinding ? "CRITICAL: Acute finding noted." : "Structures appear within normal limits."}`,
    impression: s.criticalFinding ? "Critical finding - immediate clinical correlation advised" : "Essentially normal study",
    comparisonStudyDate: i % 4 === 0 ? "2025-12-15" : null,
    comparisonNotes: i % 4 === 0 ? "Stable compared to prior" : "",
    templateUsed: `${s.studyType} ${s.bodyPart}`,
    voiceDraftTranscript: "Patient history reviewed. Images acquired in standard protocol.",
    criticalFinding: s.criticalFinding,
    criticalFindingText: s.criticalFindingText,
    doctorNotifiedAt: s.criticalFinding && rs === "Released" ? isoAt(12 + (i % 4), 5) : null,
    doctorNotifiedBy: s.criticalFinding ? s.radiologistName : null,
    eSignatureName: s.radiologistName.replace("Dr. ", ""),
    eSignatureTime: rs === "Released" ? isoAt(12 + (i % 4), 10) : null,
    amendmentReason: "",
    amendmentHistory: [],
    notes: "",
  };
});

const queueStatuses = ["Waiting", "Called", "In Progress", "Completed", "No Show", "Rescheduled"];
const modalityQueues = worklist.slice(0, 40).map((w, i) => ({
  queueId: `QUE-${pad(i + 1)}`,
  modality: w.modality,
  roomName: w.roomName,
  accessionNumber: w.accessionNumber,
  orderId: w.orderId,
  uhid: w.uhid,
  patientName: w.patientName,
  studyType: w.studyType,
  bodyPart: w.bodyPart,
  priority: w.priority,
  status: queueStatuses[Math.min(i % 6, 3)],
  queuePosition: (i % 8) + 1,
  scheduledSlot: w.scheduledAt,
  arrivedAt: w.arrivedAt,
  calledAt: i % 3 === 0 ? isoAt(9 + (i % 7), 10) : null,
  technicianId: w.technicianId,
  radiologistId: radiologists[i % radiologists.length].radiologistId,
  preparationNotes: w.contrastRequired ? "IV access required" : "",
  contrastRequired: w.contrastRequired,
  fastingRequired: w.fastingRequired,
  patientReady: w.status !== "Pending Prep",
  billingCleared: i % 5 !== 0,
  estimatedStartTime: w.scheduledAt,
  estimatedEndTime: isoAt(10 + (i % 7), 30),
}));

const alertTypes = ["Critical Finding", "Contrast Reaction", "Study Delay", "No Show", "Patient Mismatch", "Pregnancy Risk", "Unread Report", "QC Failure"];
const severities = ["Info", "Warning", "Critical"];
const criticalAlerts = Array.from({ length: 20 }, (_, i) => {
  const s = studies[i % studies.length];
  const type = alertTypes[i % alertTypes.length];
  return {
    alertId: `ALT-${pad(i + 1)}`,
    type,
    severity: type === "Critical Finding" ? "Critical" : severities[i % 3],
    message: `${type}: ${s.patientName} - ${s.studyType} ${s.bodyPart}`,
    relatedUhid: s.uhid,
    patientName: s.patientName,
    accessionNumber: s.accessionNumber,
    studyId: s.studyId,
    timestamp: isoAt(8 + (i % 10), i * 3),
    isRead: i % 3 === 0,
    acknowledgedBy: i % 3 === 0 ? "Dr. Admin" : null,
    acknowledgedAt: i % 3 === 0 ? isoAt(9 + (i % 8)) : null,
    doctorNotified: type === "Critical Finding",
    doctorNotifiedAt: type === "Critical Finding" ? isoAt(9 + (i % 8), 15) : null,
    escalationStatus: i % 4 === 0 ? "Escalated" : i % 3 === 0 ? "Acknowledged" : "Pending",
    notes: "",
  };
});

const archiveIndex = [];
for (let d = 0; d < 30; d++) {
  const date = new Date(today);
  date.setDate(date.getDate() - d);
  const dateStr = date.toISOString().split("T")[0];
  modalities.forEach((mod, mi) => {
    archiveIndex.push({
      archiveId: `ARC-${pad(archiveIndex.length + 1)}`,
      date: dateStr,
      modality: mod,
      totalStudies: rand(8, 22),
      reportedStudies: rand(6, 20),
      criticalStudies: rand(0, 2),
      pendingReports: rand(0, 4),
      avgTatMins: rand(35, 95),
      byBodyPart: bodyParts.slice(0, 4).map((bp) => ({ bodyPart: bp, count: rand(1, 6) })),
      byRadiologist: radiologists.slice(0, 3).map((r) => ({ radiologistName: r.name, count: rand(2, 8) })),
      notes: "",
    });
  });
}

const archiveShares = studies.slice(0, 10).map((s, i) => ({
  shareId: `SHR-${pad(i + 1)}`,
  studyId: s.studyId,
  accessionNumber: s.accessionNumber,
  uhid: s.uhid,
  patientName: s.patientName,
  sharedWithName: pick(["Dr. Referring", "Dr. External", "Family Member"]),
  sharedWithRole: pick(["Doctor", "External Specialist", "Patient Family", "Referring Doctor"]),
  sharedByRadiologist: s.radiologistName,
  sharedAt: isoAt(10 + (i % 5)),
  shareExpiry: "2026-06-15",
  shareLinkStatus: i % 5 === 0 ? "Expired" : "Active",
  notes: "",
}));

const dashboard = {
  date: today,
  ordersToday: orders.filter((o) => o.orderedAt.startsWith(today)).length,
  scheduledToday: orders.filter((o) => o.status === "Scheduled" || o.status === "In Worklist").length,
  inWorklist: worklist.filter((w) => !["Completed"].includes(w.status)).length,
  inProgress: worklist.filter((w) => w.status === "In Scan").length,
  completedToday: worklist.filter((w) => w.status === "Completed").length,
  reportedToday: reports.filter((r) => r.status === "Released").length,
  releasedToday: reports.filter((r) => r.releasedAt?.startsWith(today)).length,
  criticalFindings: studies.filter((s) => s.criticalFinding).length,
  noShows: modalityQueues.filter((q) => q.status === "No Show").length,
  avgTATMins: 62,
  pendingReports: reports.filter((r) => r.status === "Draft" || r.status === "In Review").length,
  modalityLoad: modalities.map((m) => ({
    modality: m,
    count: worklist.filter((w) => w.modality === m).length,
    loadPercent: rand(40, 95),
  })),
  radiologistLoad: radiologists.map((r) => ({
    radiologistId: r.radiologistId,
    count: r.currentQueueCount,
  })),
  technicianLoad: technicians.map((t) => ({
    technicianId: t.technicianId,
    count: t.currentLoad,
  })),
};

const write = (name, data) => fs.writeFileSync(path.join(dir, name), JSON.stringify(data, null, 2));
write("radiologyOrders.json", orders);
write("schedules.json", schedules);
write("technicianWorklist.json", worklist);
write("studies.json", studies);
write("reports.json", reports);
write("modalityQueues.json", modalityQueues);
write("criticalAlerts.json", criticalAlerts);
write("archiveIndex.json", archiveIndex);
write("billingMappings.json", billingMappings);
write("technicians.json", technicians);
write("radiologists.json", radiologists);
write("modalities.json", modalityList);
write("archiveShares.json", archiveShares);
write("radiologyDashboard.json", dashboard);
console.log("Radiology seed generated:", orders.length, "orders,", studies.length, "studies");
