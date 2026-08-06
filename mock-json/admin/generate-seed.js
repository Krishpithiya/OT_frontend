const fs = require("fs");
const path = require("path");

const dir = __dirname;
const BASE_DATE = "2026-06-08";
const HOSPITAL_NAME = "MediCore Multi-Speciality Hospital";
const HOSPITAL_CITY = "Ahmedabad";

const DEPARTMENTS = [
  "Cardiology", "Orthopedics", "General Medicine", "General Surgery", "Obstetrics & Gynecology",
  "Pediatrics", "Neurology", "Nephrology", "Oncology", "Pulmonology", "Gastroenterology", "ENT",
  "Emergency", "Radiology", "Anesthesiology",
];

const MODULE_NAMES = [
  "Reception", "OPD", "IPD", "Lab", "Radiology", "Pharmacy", "Billing", "Reports", "Sysadmin",
];

const FIRST_NAMES = [
  "Aarav", "Vivaan", "Aditya", "Arjun", "Rohan", "Karan", "Nikhil", "Suresh", "Rajesh", "Amit",
  "Priya", "Ananya", "Kavya", "Sneha", "Pooja", "Neha", "Divya", "Meera", "Lakshmi", "Kavita",
  "Sanjay", "Vikram", "Rahul", "Deepak", "Manish", "Harish", "Gaurav", "Nisha", "Ritu", "Swati",
];

const LAST_NAMES = [
  "Sharma", "Patel", "Desai", "Mehta", "Joshi", "Rao", "Iyer", "Nair", "Singh", "Gupta",
  "Reddy", "Kulkarni", "Shah", "Chatterjee", "Banerjee", "Menon", "Pillai", "Verma", "Agarwal", "Malhotra",
];

const PERMISSION_ACTIONS = [
  "View", "Create", "Edit", "Delete", "Approve", "Export", "Print", "Configure", "Override", "Audit",
];

const ROLE_DEFS = [
  ["ROLE-001", "System Admin", "IT", "Full platform configuration and tenant controls", true],
  ["ROLE-002", "IT Admin", "IT", "Infrastructure, integrations, and device management", true],
  ["ROLE-003", "Security Officer", "Security", "Access reviews, MFA, and audit compliance", true],
  ["ROLE-004", "Super Admin", "Management", "Hospital-wide administrative override access", true],
  ["ROLE-005", "Support Desk", "IT", "Helpdesk triage and user unlock workflows", false],
  ["ROLE-006", "Hospital Administrator", "Management", "Operational policies and module governance", false],
  ["ROLE-007", "Medical Director", "Clinical", "Clinical governance and approval escalations", false],
  ["ROLE-008", "Nursing Superintendent", "Clinical", "Ward operations and nursing roster oversight", false],
  ["ROLE-009", "HOD Clinical", "Clinical", "Department head privileges for clinical modules", false],
  ["ROLE-010", "Reception Supervisor", "Non-Clinical", "Front desk queue and appointment governance", false],
  ["ROLE-011", "Billing Manager", "Non-Clinical", "Billing, refunds, and day-close approvals", false],
  ["ROLE-012", "Lab Incharge", "Clinical", "Laboratory orders, QC, and result release", false],
  ["ROLE-013", "Pharmacy Manager", "Clinical", "Pharmacy inventory and dispensing controls", false],
  ["ROLE-014", "Radiology Lead", "Clinical", "Imaging workflow and PACS integration", false],
  ["ROLE-015", "Consultant Doctor", "Clinical", "OPD/IPD clinical documentation access", false],
];

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pad(n, w = 2) { return String(n).padStart(w, "0"); }
function round2(n) { return Math.round(n * 100) / 100; }

function parseDate(iso) { return new Date(iso + "T00:00:00"); }

function addDays(iso, days) {
  const d = parseDate(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

function randomIndianName() {
  return pick(FIRST_NAMES) + " " + pick(LAST_NAMES);
}

function uniqueNames(count) {
  const set = new Set();
  while (set.size < count) set.add(randomIndianName());
  return [...set];
}

function isoDateTime(offsetMinutes = 0) {
  return new Date(Date.now() - offsetMinutes * 60000).toISOString();
}

function indianMobile(seed = 0) {
  const prefixes = ["6", "7", "8", "9"];
  const p = prefixes[seed % prefixes.length];
  const rest = String(100000000 + (seed * 7919 + rand(0, 999999)) % 900000000).padStart(9, "0");
  return (p + rest).slice(0, 10);
}

function slugUser(name) {
  return name.toLowerCase().replace(/\s+/g, ".").replace(/[^a-z.]/g, "");
}

const written = [];

function writeJson(filename, data) {
  const fp = path.join(dir, filename);
  fs.writeFileSync(fp, JSON.stringify(data, null, 2), "utf8");
  written.push(filename);
  console.log("Written:", filename);
}


function buildRoles() {
  return ROLE_DEFS.map(([roleId, roleName, category, description, isSystemRole], i) => ({
    roleId,
    roleName,
    category,
    description,
    userCount: rand(2, 12),
    isSystemRole,
    status: i === 14 ? "Active" : pick(["Active", "Active", "Active", "Disabled"]),
    createdAt: isoDateTime(rand(50000, 200000)),
    updatedAt: isoDateTime(rand(1000, 50000)),
    notes: pick(["Standard HMS role", "Mapped from HR master", "NABH access review 2026", ""]),
  }));
}

function buildPermissions() {
  const features = [
    "Dashboard", "Patient Registry", "Appointments", "Queue", "Consultation", "Prescription",
    "Admission", "Bed Management", "Orders", "Results", "Billing", "Payments", "Reports",
    "User Management", "Role Matrix", "Integrations", "Audit Trail", "Settings", "Templates",
    "Notifications", "Devices", "Backups", "Approvals", "Helpdesk",
  ];
  const rows = [];
  let idx = 0;
  while (rows.length < 120) {
    const moduleName = MODULE_NAMES[idx % MODULE_NAMES.length];
    const featureName = features[Math.floor(idx / MODULE_NAMES.length) % features.length];
    const action = PERMISSION_ACTIONS[idx % PERMISSION_ACTIONS.length];
    const permissionKey = moduleName.toLowerCase() + "." + featureName.toLowerCase().replace(/\s+/g, "_") + "." + action.toLowerCase();
    if (!rows.some((r) => r.permissionKey === permissionKey)) {
      rows.push({
        permissionId: "PERM-" + pad(rows.length + 1, 3),
        moduleName,
        featureName,
        action,
        permissionKey,
        description: action + " access for " + featureName + " in " + moduleName,
        isCritical: action === "Delete" || action === "Override" || action === "Configure",
        defaultRoles: [pick(ROLE_DEFS)[1], pick(ROLE_DEFS)[1]].filter((v, i, a) => a.indexOf(v) === i),
        sensitiveData: featureName.includes("Patient") || featureName.includes("Billing"),
        requiresApproval: action === "Override" || action === "Delete",
        notes: "",
      });
    }
    idx += 1;
  }
  return rows;
}

function buildRolePermissions(permissions, roles) {
  const keys = permissions.map((p) => p.permissionKey);
  return roles.map((role, i) => {
    const sliceStart = Math.floor((keys.length / roles.length) * i);
    const sliceEnd = i === roles.length - 1 ? keys.length : Math.floor((keys.length / roles.length) * (i + 1));
    let permissionKeys = keys.slice(sliceStart, sliceEnd);
    if (role.roleName === "Super Admin" || role.roleName === "System Admin") {
      permissionKeys = keys.slice();
    }
    const restricted = keys.filter((k) => !permissionKeys.includes(k)).slice(0, rand(3, 8));
    const overridePermissions = role.isSystemRole ? keys.filter((k) => k.includes(".override.")).slice(0, 3) : [];
    return {
      roleId: role.roleId,
      roleName: role.roleName,
      permissionKeys,
      restrictedPermissions: restricted,
      overridePermissions,
      notes: pick(["Reviewed Q2 2026", "ABDM least-privilege", ""]),
    };
  });
}

function buildUsers(roles) {
  const names = uniqueNames(60);
  const designations = [
    "Senior Consultant", "Consultant", "Staff Nurse", "Billing Executive", "Lab Technician",
    "Pharmacist", "Radiographer", "Receptionist", "System Analyst", "Security Analyst",
  ];
  const modules = MODULE_NAMES;
  return names.map((fullName, i) => {
    const role = roles[i % roles.length];
    const dept = DEPARTMENTS[i % DEPARTMENTS.length];
    const username = slugUser(fullName) + (i > 25 ? String(i) : "");
    const mobile = indianMobile(i + 1);
    const statuses = ["Active", "Active", "Active", "Disabled", "Locked", "Pending Approval"];
    const ward = i % 4 === 0 ? [ "WARD-" + pad(rand(1, 15), 3) ] : null;
    return {
      userId: "USR-" + pad(i + 1, 4),
      fullName,
      username,
      mobile,
      email: username + "@medicore.in",
      roleId: role.roleId,
      roleName: role.roleName,
      department: dept,
      designation: pick(designations),
      status: pick(statuses),
      lastLoginAt: isoDateTime(rand(30, 80000)),
      createdAt: isoDateTime(rand(100000, 400000)),
      createdBy: pick(names),
      photoUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=" + encodeURIComponent(fullName),
      staffCode: "STF-" + pad(i + 1, 4),
      employeeId: "EMP-2024-" + pad(i + 1, 4),
      onDuty: i % 3 !== 0,
      defaultModule: pick(modules),
      wardAssignment: ward,
      notes: "",
    };
  });
}

function buildDepartments() {
  return DEPARTMENTS.map((departmentName, i) => ({
    departmentId: "DEPT-" + pad(i + 1, 3),
    departmentName,
    headOfDepartment: "Dr. " + randomIndianName(),
    staffCount: rand(18, 85),
    activePatients: rand(12, 120),
    revenueMTD: rand(450000, 3200000),
    pendingBills: rand(5, 45),
    complaintsOpen: rand(0, 6),
    averageWaitTimeMins: rand(12, 55),
    utilizationPercent: rand(62, 96),
    status: pick(["Active", "Active", "Limited", "Inactive"]),
    notes: "",
  }));
}

function buildWards() {
  const wardTypes = ["General", "ICU", "NICU", "PICU", "HDU", "Private", "Semi-Private", "Day Care", "Maternity", "Isolation"];
  const wings = ["East Wing", "West Wing", "North Block", "South Block", "Tower A", "Tower B"];
  return Array.from({ length: 18 }, (_, i) => {
    const totalBeds = rand(12, 40);
    const occupied = rand(6, totalBeds - 2);
    const cleaning = rand(0, 2);
    const reserved = rand(0, 3);
    const blocked = rand(0, 2);
    const available = Math.max(0, totalBeds - occupied - cleaning - reserved - blocked);
    return {
      wardId: "WARD-" + pad(i + 1, 3),
      wardName: pick(wardTypes) + " Ward " + (i + 1),
      wardType: pick(wardTypes),
      floorNumber: rand(1, 8),
      wingName: pick(wings),
      totalBeds,
      occupiedBeds: occupied,
      availableBeds: available,
      cleaningBeds: cleaning,
      reservedBeds: reserved,
      blockedBeds: blocked,
      headNurse: randomIndianName(),
      assignedDoctor: "Dr. " + randomIndianName(),
      status: pick(["Active", "Active", "Maintenance", "Closed"]),
      notes: "",
    };
  });
}


function buildServiceMasters() {
  const categories = ["Consultation", "Procedure", "Investigation", "Nursing", "Room Rent", "Package", "Consumable"];
  const serviceNames = [
    "OPD Consultation", "IPD Doctor Visit", "ECG", "2D Echo", "CBC Panel", "MRI Brain", "CT Abdomen",
    "X-Ray Chest", "Ultrasound Abdomen", "Dialysis Session", "Physiotherapy", "Nebulization",
    "ICU Bed Day", "General Ward Bed Day", "OT Minor", "OT Major", "Angiography", "Endoscopy",
    "Colonoscopy", "Biopsy", "Blood Transfusion", "Vaccination", "Health Checkup", "Ambulance",
    "Dressing", "Suturing", "Catheterization", "Ventilator Day", "CPAP", "Labor Room Package",
    "Normal Delivery Package", "LSCS Package", "Knee Replacement Package", "CABG Package",
    "Chemotherapy Cycle", "Radiation Planning", "PET Scan", "Bone Densitometry", "Holter Monitor",
    "Stress Test", "Pulmonary Function Test", "Sleep Study", "Audiometry", "Dental Extraction",
    "Cataract Surgery", "Lasik Evaluation", "Skin Grafting", "Liver Function Panel", "Renal Panel",
  ];
  return serviceNames.map((serviceName, i) => {
    const baseRate = rand(150, 85000);
    const gstRate = pick([0, 5, 12, 18]);
    return {
      serviceCode: "SRV-" + pad(i + 1, 4),
      serviceName,
      category: pick(categories),
      department: pick(DEPARTMENTS),
      baseRate,
      gstRate,
      hsnSacCode: pick(["999311", "999312", "30049099", "90189099"]),
      active: i % 11 !== 0,
      taxable: gstRate > 0,
      ipdEligible: i % 3 !== 2,
      opdEligible: i % 4 !== 3,
      packageEligible: i % 5 === 0,
      defaultDiscount: pick([0, 0, 5, 10]),
      notes: "",
    };
  });
}

function buildRateMasters(services) {
  const payerTypes = ["Cash", "Corporate", "TPA Cashless", "Ayushman Bharat", "CGHS", "ESIC", "Insurance"];
  const wardTypes = ["General", "Semi-Private", "Private", "ICU", "NICU", "Day Care"];
  const rows = [];
  let n = 0;
  while (rows.length < 55) {
    const svc = services[n % services.length];
    const rate = svc.baseRate + rand(-200, 1500);
    rows.push({
      rateId: "RATE-" + pad(rows.length + 1, 4),
      itemType: pick(["Service", "Procedure", "Bed", "Investigation"]),
      itemCode: svc.serviceCode,
      itemName: svc.serviceName,
      department: svc.department,
      rate: Math.max(50, rate),
      minRate: Math.max(50, Math.round(rate * 0.85)),
      maxRate: Math.round(rate * 1.25),
      effectiveFrom: addDays(BASE_DATE, -rand(30, 400)),
      effectiveTo: addDays(BASE_DATE, rand(180, 720)),
      payerType: pick(payerTypes),
      wardType: pick(wardTypes),
      gstRate: svc.gstRate,
      notes: "",
    });
    n += 1;
  }
  return rows;
}

function buildModuleSettings(roles) {
  const defs = [
    ["MOD-REC", "Reception", "/reception", "#0EA5E9"],
    ["MOD-OPD", "OPD", "/opd", "#22C55E"],
    ["MOD-IPD", "IPD", "/ipd", "#8B5CF6"],
    ["MOD-LAB", "Lab", "/lab", "#F59E0B"],
    ["MOD-RAD", "Radiology", "/radiology", "#EC4899"],
    ["MOD-PHR", "Pharmacy", "/pharmacy", "#14B8A6"],
    ["MOD-BIL", "Billing", "/billing", "#EF4444"],
    ["MOD-RPT", "Reports", "/reports", "#6366F1"],
    ["MOD-ADM", "Sysadmin", "/admin", "#64748B"],
  ];
  return defs.map(([moduleId, moduleName, routePrefix, colorTheme], i) => ({
    moduleId,
    moduleName,
    enabled: i !== 7 || true,
    visibleInLauncher: true,
    defaultRoleVisibility: ROLE_DEFS.slice(i, i + 4).map((r) => r[1]),
    colorTheme,
    routePrefix,
    printEnabled: moduleName !== "Sysadmin",
    alertsEnabled: true,
    auditEnabled: true,
    notes: "",
  }));
}

function buildFeatureFlags() {
  const flags = [
    ["ABDM consent capture", "Enable ABHA linkage prompts at registration", "Global", ""],
    ["OPD e-prescription", "Digital prescriptions with pharmacy routing", "Module", "OPD"],
    ["IPD nursing charting", "Structured vitals and intake-output charting", "Module", "IPD"],
    ["Lab auto-verification", "Auto-release routine lab results within limits", "Module", "Lab"],
    ["PACS viewer embed", "Embedded DICOM viewer in radiology worklist", "Module", "Radiology"],
    ["Pharmacy e-invoice", "GST e-invoice generation for retail sales", "Module", "Pharmacy"],
    ["Billing UPI QR", "Dynamic UPI QR on patient bills", "Module", "Billing"],
    ["Reports drilldown", "Cross-module drilldown from MIS dashboards", "Module", "Reports"],
    ["MFA for admins", "Mandatory MFA for privileged roles", "Role", "System Admin"],
    ["Session idle timeout", "Force logout after inactivity", "Global", ""],
    ["WhatsApp appointment reminders", "Outbound WhatsApp for OPD slots", "Module", "Reception"],
    ["TPA pre-auth API", "Real-time cashless pre-authorization", "Module", "Billing"],
    ["Dark mode launcher", "Hospital launcher dark theme", "Global", ""],
    ["Audit export CSV", "Bulk audit log export for compliance", "Module", "Sysadmin"],
    ["Helpdesk SLA timers", "SLA countdown on help tickets", "Module", "Sysadmin"],
    ["Bed blocking workflow", "Temporary bed block with reason codes", "Module", "IPD"],
    ["Radiology critical alerts", "SMS for critical imaging findings", "Module", "Radiology"],
    ["Inventory reorder alerts", "Low-stock alerts for pharmacy store", "Module", "Pharmacy"],
    ["GST HSN validation", "Validate HSN/SAC on service master save", "Module", "Billing"],
    ["Role approval matrix", "Dual approval for sensitive permissions", "Global", ""],
  ];
  return flags.map(([flagName, description, scope, moduleName], i) => ({
    flagId: "FF-" + pad(i + 1, 3),
    flagName,
    description,
    enabled: i % 5 !== 4,
    scope,
    moduleName: moduleName || pick(MODULE_NAMES),
    roleName: scope === "Role" ? moduleName : pick(ROLE_DEFS)[1],
    createdAt: isoDateTime(rand(20000, 150000)),
    createdBy: randomIndianName(),
    notes: "",
  }));
}

function buildTemplates() {
  const types = ["Print", "Email", "SMS", "WhatsApp", "Consent", "Report"];
  return Array.from({ length: 25 }, (_, i) => ({
    templateId: "TPL-" + pad(i + 1, 3),
    templateName: pick([
      "OPD Visit Summary", "IPD Discharge Summary", "Lab Report Header", "Radiology Report Footer",
      "Payment Receipt", "Advance Receipt", "Consent General Surgery", "Consent Anesthesia",
      "Appointment Confirmation SMS", "Bill Final", "Credit Note", "Refund Voucher",
      "NABH Incident Form", "Birth Certificate Request", "Death Summary", "Referral Letter",
      "Prescription Pad", "TPA Pre-Auth Letter", "GST Tax Invoice", "Corporate Bill Cover",
      "Queue Token", "Wristband Label", "Blood Request Form", "OT Checklist", "Pharmacy Label",
    ]),
    templateType: pick(types),
    moduleName: pick(MODULE_NAMES),
    version: "v" + rand(1, 4) + "." + rand(0, 9),
    active: i % 7 !== 6,
    updatedAt: isoDateTime(rand(1000, 90000)),
    updatedBy: randomIndianName(),
    fields: ["patientName", "uhid", "date", "doctorName", "amount"].slice(0, rand(3, 5)),
    notes: "",
  }));
}

function buildNotifications() {
  return Array.from({ length: 20 }, (_, i) => ({
    ruleId: "NTF-" + pad(i + 1, 3),
    ruleName: pick([
      "Critical lab result", "Bed occupancy threshold", "Failed backup", "Integration sync failure",
      "Pending approval SLA", "Large refund request", "Duplicate patient merge", "MFA lockout",
      "Device offline", "GST filing reminder", "License expiry", "Password expiry",
    ]),
    triggerEvent: pick(["CREATE", "UPDATE", "THRESHOLD", "SCHEDULE", "FAILURE"]),
    moduleName: pick(MODULE_NAMES),
    severity: pick(["Info", "Warning", "Critical"]),
    recipients: [randomIndianName(), randomIndianName()].filter((v, idx, a) => a.indexOf(v) === idx),
    channels: pick([["Email"], ["SMS", "Email"], ["In-App"], ["WhatsApp", "SMS"]]),
    active: i % 6 !== 5,
    templateName: "TPL-" + pad(rand(1, 25), 3),
    cooldownMins: pick([5, 15, 30, 60, 120]),
    notes: "",
  }));
}

function buildIntegrations() {
  const defs = [
    ["HL7 ADT", "HL7", "IPD", "Connected", "https://integration.medicore.in/hl7/adt", "API Key"],
    ["HL7 ORU Lab", "HL7", "Lab", "Connected", "https://integration.medicore.in/hl7/oru", "API Key"],
    ["REST Patient API", "API", "Reception", "Connected", "https://api.medicore.in/v1/patients", "OAuth2"],
    ["SMS Gateway", "SMS", "Reception", "Connected", "https://sms.provider.in/send", "API Key"],
    ["WhatsApp Business", "SMS", "Reception", "Configuring", "https://graph.facebook.com/v18.0", "OAuth2"],
    ["DICOM PACS", "DICOM", "Radiology", "Connected", "dicom://pacs.medicore.in:104", "Certificate"],
    ["RIS Worklist", "API", "Radiology", "Connected", "https://ris.medicore.in/worklist", "Basic"],
    ["TPA Cashless API", "TPA", "Billing", "Connected", "https://tpa.starhealth.in/preauth", "OAuth2"],
    ["GST e-Invoice", "GST", "Billing", "Connected", "https://einvoice1.gst.gov.in", "Certificate"],
    ["ABDM HIP", "ABDM", "Reception", "Connected", "https://abdm.gov.in/hip", "OAuth2"],
    ["ABDM HIU", "ABDM", "Reports", "Configuring", "https://abdm.gov.in/hiu", "OAuth2"],
    ["Pharmacy ERP", "API", "Pharmacy", "Connected", "https://erp.medicore.in/pharmacy", "API Key"],
    ["Payment Gateway", "API", "Billing", "Connected", "https://pay.razorpay.com/v1", "API Key"],
    ["Biometric SSO", "API", "Sysadmin", "Failed", "https://sso.medicore.in/biometric", "SAML"],
    ["Email SMTP", "API", "Sysadmin", "Connected", "smtp://mail.medicore.in:587", "Basic"],
  ];
  return defs.map(([integrationName, type, moduleName, status, endpoint, authType], i) => ({
    integrationId: "INT-" + pad(i + 1, 3),
    integrationName,
    type,
    moduleName,
    status,
    lastSyncAt: status === "Failed" ? isoDateTime(rand(5000, 20000)) : isoDateTime(rand(10, 5000)),
    endpoint,
    authType,
    owner: randomIndianName(),
    notes: pick(["Production", "DR site failover enabled", "Pending credential rotation", ""]),
  }));
}


function buildAuditLogs(users) {
  const actions = ["LOGIN", "LOGOUT", "CREATE", "UPDATE", "DELETE", "EXPORT", "APPROVE", "CONFIGURE", "VIEW"];
  const entities = ["User", "Role", "Permission", "Service", "Rate", "Integration", "Template", "Device", "Backup"];
  return Array.from({ length: 200 }, (_, i) => {
    const user = users[i % users.length];
    return {
      auditId: "AUD-" + pad(i + 1, 6),
      userId: user.userId,
      userName: user.fullName,
      roleName: user.roleName,
      moduleName: pick(MODULE_NAMES),
      actionType: pick(actions),
      entityType: pick(entities),
      entityId: pick(entities).toUpperCase().slice(0, 3) + "-" + pad(rand(1, 999), 4),
      details: pick(["Updated record", "Exported CSV", "Approved request", "Viewed dashboard", "Changed configuration"]),
      ipAddress: "103." + rand(10, 250) + "." + rand(10, 250) + "." + rand(10, 250),
      performedAt: isoDateTime(rand(10, 120000)),
      severity: pick(["Info", "Info", "Warning", "Critical"]),
      status: pick(["Success", "Success", "Warning", "Failed"]),
      notes: "",
    };
  });
}

function buildSessionLogs(users) {
  const browsers = ["Chrome 125", "Edge 125", "Firefox 126", "Safari 17"];
  const devices = ["Desktop", "Laptop", "Tablet", "Mobile"];
  return Array.from({ length: 50 }, (_, i) => {
    const user = users[i % users.length];
    const active = i < 8;
    const loginAt = isoDateTime(rand(30, 50000));
    return {
      sessionId: "SES-" + pad(i + 1, 5),
      userId: user.userId,
      userName: user.fullName,
      roleName: user.roleName,
      deviceType: pick(devices),
      browser: pick(browsers),
      ipAddress: "49." + rand(10, 200) + "." + rand(10, 200) + "." + rand(10, 200),
      loginAt,
      logoutAt: active ? null : isoDateTime(rand(5, 20000)),
      active,
      location: HOSPITAL_CITY + ", Gujarat",
      riskScore: rand(0, 35),
      notes: "",
    };
  });
}

function buildDevices(users) {
  const types = ["Workstation", "Kiosk", "Barcode Scanner", "Label Printer", "Biometric", "Tablet", "Thin Client"];
  return Array.from({ length: 50 }, (_, i) => {
    const user = users[i % users.length];
    return {
      deviceId: "DEV-" + pad(i + 1, 4),
      deviceName: pick(types) + "-" + pad(i + 1, 3),
      deviceType: pick(types),
      department: pick(DEPARTMENTS),
      assignedToUserId: user.userId,
      assignedToUserName: user.fullName,
      status: pick(["Online", "Online", "Offline", "Warning", "Maintenance"]),
      lastSeenAt: isoDateTime(rand(5, 30000)),
      ipAddress: "192.168." + rand(1, 40) + "." + rand(10, 250),
      macAddress: "00:1A:2B:" + pad(rand(0, 255), 2).toUpperCase() + ":" + pad(rand(0, 255), 2).toUpperCase() + ":" + pad(rand(0, 255), 2).toUpperCase(),
      osVersion: pick(["Windows 11 23H2", "Windows 10 22H2", "Ubuntu 22.04", "Android 13"]),
      softwareVersion: "HMS-Client/" + rand(2, 4) + "." + rand(0, 9) + "." + rand(0, 20),
      notes: "",
    };
  });
}

function buildBackups() {
  const types = ["Full", "Incremental", "Differential", "Config Only"];
  const scopes = ["Database", "Documents", "PACS Archive", "Application Config"];
  return Array.from({ length: 30 }, (_, i) => {
    const status = pick(["Success", "Success", "Failed", "Running", "Scheduled"]);
    const startedAt = isoDateTime(rand(1000, 200000));
    return {
      backupId: "BKP-" + pad(i + 1, 4),
      backupType: pick(types),
      scope: pick(scopes),
      startedAt,
      completedAt: status === "Running" || status === "Scheduled" ? null : isoDateTime(rand(10, 5000)),
      status,
      fileSizeMb: rand(1200, 28000),
      location: pick(["\\\\nas01\\hms-backup", "s3://medicore-dr/backups", "Azure Blob hms-prod"]),
      retentionDays: pick([30, 60, 90, 180, 365]),
      triggeredBy: pick(["Scheduler", "System Admin", "IT Admin"]),
      notes: "",
    };
  });
}

function buildSystemHealth() {
  return Array.from({ length: 30 }, (_, i) => {
    const date = addDays(BASE_DATE, -29 + i);
    const dbHealth = pick(["Healthy", "Healthy", "Warning", "Degraded"]);
    return {
      date,
      uptimePercent: round2(rand(985, 999) / 10),
      responseTimeMins: round2(rand(80, 350) / 100),
      apiSuccessRatePercent: rand(96, 100),
      dbHealth,
      diskUsagePercent: rand(55, 88),
      cpuUsagePercent: rand(22, 78),
      memoryUsagePercent: rand(40, 82),
      backupStatus: pick(["Success", "Success", "Failed", "Scheduled"]),
      failedJobsCount: rand(0, 6),
      alertsCount: rand(0, 12),
      notes: "",
    };
  });
}

function buildApprovals() {
  const types = ["Refund", "Discount Override", "Role Change", "Rate Change", "Integration Credential", "Data Export"];
  return Array.from({ length: 50 }, (_, i) => {
    const status = pick(["Pending", "Approved", "Rejected", "Escalated"]);
    const requestedAt = isoDateTime(rand(500, 80000));
    return {
      approvalId: "APR-" + pad(i + 1, 4),
      requestType: pick(types),
      moduleName: pick(MODULE_NAMES),
      requestedBy: randomIndianName(),
      requestedByRole: pick(ROLE_DEFS)[1],
      requestedAt,
      approvalLevel: rand(1, 3),
      approverName: randomIndianName(),
      approverRole: pick(["Super Admin", "Medical Director", "Billing Manager", "Security Officer"]),
      status,
      resolvedAt: status === "Pending" ? null : isoDateTime(rand(10, 40000)),
      reason: pick(["Patient hardship", "Corporate contract", "Clinical urgency", "Policy exception"]),
      entityType: pick(["Bill", "User", "Service", "Integration"]),
      entityId: "ENT-" + pad(rand(1, 9999), 4),
      notes: "",
    };
  });
}

function buildAccessRequests() {
  return Array.from({ length: 40 }, (_, i) => {
    const status = pick(["Pending", "Approved", "Rejected", "Escalated"]);
    const requestedAt = isoDateTime(rand(500, 90000));
    return {
      requestId: "ARQ-" + pad(i + 1, 4),
      userName: randomIndianName(),
      requestedRole: pick(ROLE_DEFS)[1],
      requestedDepartment: pick(DEPARTMENTS),
      requestedModule: pick(MODULE_NAMES),
      reason: pick(["New joining", "Temporary cover", "Project assignment", "Role expansion"]),
      requestedAt,
      requestedBy: randomIndianName(),
      status,
      approvedBy: status === "Pending" ? null : randomIndianName(),
      approvedAt: status === "Pending" ? null : isoDateTime(rand(10, 30000)),
      notes: "",
    };
  });
}

function buildHelpQueue() {
  return Array.from({ length: 30 }, (_, i) => ({
    ticketId: "HLP-" + pad(i + 1, 4),
    requestedBy: randomIndianName(),
    requestedByRole: pick(ROLE_DEFS)[1],
    issueType: pick(["Access", "Printer", "Performance", "Data", "Training", "Bug"]),
    severity: pick(["Low", "Medium", "High", "Critical"]),
    moduleName: pick(MODULE_NAMES),
    summary: pick([
      "Cannot print OPD token", "Login failed after password reset", "Slow billing screen",
      "Lab result not visible", "Integration sync error", "Need role update",
    ]),
    details: "User reported issue from " + HOSPITAL_CITY + " campus.",
    status: pick(["Open", "In Progress", "Resolved", "Closed"]),
    createdAt: isoDateTime(rand(1000, 100000)),
    updatedAt: isoDateTime(rand(10, 50000)),
    assignedTo: pick(["Support Desk", "IT Admin", "Application Team"]),
    resolutionNotes: i % 3 === 0 ? "" : pick(["Cache cleared", "Role updated", "Printer mapped", "Escalated to vendor"]),
    notes: "",
  }));
}

function buildMfaSettings() {
  const names = [
    "Admin MFA mandatory", "Clinical MFA optional", "Billing step-up auth", "Remote access MFA",
    "Passwordless pilot", "SMS OTP fallback", "Authenticator app primary", "Biometric kiosk bypass",
  ];
  return names.map((settingName, i) => ({
    settingId: "MFA-" + pad(i + 1, 2),
    settingName,
    enabled: i !== 4,
    appliesToRoles: ROLE_DEFS.slice(i, i + 3).map((r) => r[1]),
    appliesToModules: MODULE_NAMES.slice(i % 5, (i % 5) + 3),
    gracePeriodMins: pick([0, 15, 30, 60]),
    backupMethods: pick([["SMS"], ["Email"], ["SMS", "Email"], ["Recovery Codes"]]),
    notes: "",
  }));
}

function buildDataRetention() {
  const policies = [
    ["Audit Logs", "AuditLog", 2555, "Archive"],
    ["Session Logs", "SessionLog", 365, "Purge"],
    ["Patient Documents", "ClinicalDocument", 3650, "Archive"],
    ["Billing Records", "FinancialRecord", 2555, "Archive"],
    ["Lab Results", "LabResult", 1825, "Archive"],
    ["Radiology Images", "DicomStudy", 3650, "Archive"],
    ["Helpdesk Tickets", "SupportTicket", 730, "Purge"],
    ["Notification Logs", "NotificationLog", 180, "Purge"],
    ["Backup Metadata", "BackupIndex", 1095, "Archive"],
    ["Access Requests", "AccessRequest", 730, "Purge"],
  ];
  return policies.map(([policyName, dataType, retentionDays, purgeMode], i) => ({
    policyId: "DRP-" + pad(i + 1, 2),
    policyName,
    dataType,
    retentionDays,
    purgeMode,
    legalHoldEnabled: i < 4,
    appliesToModules: MODULE_NAMES.slice(i % 4, (i % 4) + 3),
    notes: "",
  }));
}

const roles = buildRoles();
const permissions = buildPermissions();
const rolePermissions = buildRolePermissions(permissions, roles);
const users = buildUsers(roles);
const departments = buildDepartments();
const wards = buildWards();
const serviceMasters = buildServiceMasters();
const rateMasters = buildRateMasters(serviceMasters);
const moduleSettings = buildModuleSettings(roles);
const featureFlags = buildFeatureFlags();
const templates = buildTemplates();
const notifications = buildNotifications();
const integrations = buildIntegrations();
const auditLogs = buildAuditLogs(users);
const sessionLogs = buildSessionLogs(users);
const devices = buildDevices(users);
const backups = buildBackups();
const systemHealth = buildSystemHealth();
const approvals = buildApprovals();
const accessRequests = buildAccessRequests();
const helpQueue = buildHelpQueue();
const mfaSettings = buildMfaSettings();
const dataRetention = buildDataRetention();

writeJson("users.json", users);
writeJson("roles.json", roles);
writeJson("permissions.json", permissions);
writeJson("rolePermissions.json", rolePermissions);
writeJson("departments.json", departments);
writeJson("wards.json", wards);
writeJson("serviceMasters.json", serviceMasters);
writeJson("rateMasters.json", rateMasters);
writeJson("moduleSettings.json", moduleSettings);
writeJson("featureFlags.json", featureFlags);
writeJson("templates.json", templates);
writeJson("notifications.json", notifications);
writeJson("integrations.json", integrations);
writeJson("auditLogs.json", auditLogs);
writeJson("sessionLogs.json", sessionLogs);
writeJson("devices.json", devices);
writeJson("backups.json", backups);
writeJson("systemHealth.json", systemHealth);
writeJson("approvals.json", approvals);
writeJson("accessRequests.json", accessRequests);
writeJson("helpQueue.json", helpQueue);
writeJson("mfaSettings.json", mfaSettings);
writeJson("dataRetention.json", dataRetention);

console.log("\nHospital:", HOSPITAL_NAME, "-", HOSPITAL_CITY);
console.log("Total files written:", written.length);
