const fs = require("fs");
const path = require("path");

const dir = __dirname;
const BASE_DATE = "2026-06-08";
const HOSPITAL_NAME = "MediCore Multi-Speciality Hospital";
const HOSPITAL_CITY = "Ahmedabad";

const DEPARTMENTS = [
  "Cardiology", "Orthopedics", "General Medicine", "General Surgery", "Obstetrics & Gynecology",
  "Pediatrics", "Neurology", "Nephrology", "Oncology", "Pulmonology", "Gastroenterology", "ENT",
];

const SPECIALTIES = [
  "Interventional Cardiology", "Joint Replacement", "Internal Medicine", "Laparoscopic Surgery",
  "High-Risk Obstetrics", "Neonatology", "Stroke Care", "Dialysis", "Medical Oncology",
  "Critical Care", "Hepatology", "Rhinology", "Plastic Surgery", "Urology", "Dermatology",
  "Ophthalmology", "Psychiatry", "Endocrinology", "Rheumatology", "Vascular Surgery",
];

const PAYER_TYPES = [
  "Cash", "Credit Card", "UPI", "Corporate", "TPA Cashless", "Government Scheme",
  "Ayushman Bharat", "ESIC", "CGHS", "Insurance Reimbursement",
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

const LAB_TESTS = [
  "CBC", "LFT", "KFT", "HbA1c", "Lipid Profile", "TSH", "PT/INR", "Blood Culture", "Urine Routine",
  "CRP", "D-Dimer", "Troponin I", "BNP", "Vitamin D", "PSA", "HIV Combo", "HbsAg", "Thyroid Panel",
  "Electrolytes", "ABG", "Procalcitonin", "ESR", "Ferritin", "CA-125", "CEA", "AFP", "Beta HCG",
  "Coagulation Profile", "Serum Amylase", "Stool Occult Blood",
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

function addMonths(iso, months) {
  const d = parseDate(iso);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split("T")[0].slice(0, 7);
}

function monthLabel(ym) {
  const [y, m] = ym.split("-");
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return names[Number(m) - 1] + " " + y;
}

function randomIndianName() {
  return pick(FIRST_NAMES) + " " + pick(LAST_NAMES);
}

function randomDoctorName() {
  const prefixes = ["Dr.", "Dr."];
  return pick(prefixes) + " " + randomIndianName();
}

function uniqueDoctorNames(count) {
  const set = new Set();
  while (set.size < count) set.add(randomDoctorName());
  return [...set];
}

function isoDateTime(offsetMinutes = 0) {
  return new Date(Date.now() - offsetMinutes * 60000).toISOString();
}

const written = [];

function writeJson(filename, data) {
  const fp = path.join(dir, filename);
  fs.writeFileSync(fp, JSON.stringify(data, null, 2), "utf8");
  written.push(filename);
  console.log("Written:", filename);
}

function lastNMonths(n, endYm) {
  const [ey, em] = endYm.split("-").map(Number);
  const rows = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(ey, em - 1 - i, 1);
    rows.push(d.getFullYear() + "-" + pad(d.getMonth() + 1));
  }
  return rows;
}

const endMonth = BASE_DATE.slice(0, 7);
const monthKeys = lastNMonths(12, endMonth);


function buildReportsCatalog() {
  const categories = ["Financial", "Clinical", "Operational", "Quality", "Compliance", "Executive"];
  const roles = ["Admin", "CFO", "Medical Director", "HOD", "Nursing Superintendent", "Quality Manager"];
  const chartTypes = ["bar", "line", "pie", "stackedBar", "area", "table"];
  const modules = ["Billing", "OPD", "IPD", "Lab", "Pharmacy", "Radiology", "HR", "Inventory"];
  const defs = [
    ["RPT-001", "Daily MIS Dashboard", "Executive", "/reports/daily-mis", "Day-wise OPD/IPD and revenue snapshot", "Daily"],
    ["RPT-002", "Monthly MIS Summary", "Executive", "/reports/monthly-mis", "Consolidated monthly hospital performance", "Monthly"],
    ["RPT-003", "Revenue by Department", "Financial", "/reports/revenue-department", "Department-wise gross and net revenue", "Daily"],
    ["RPT-004", "Revenue by Doctor", "Financial", "/reports/revenue-doctor", "Consultant-wise revenue contribution", "Weekly"],
    ["RPT-005", "Payer Mix Analysis", "Financial", "/reports/payer-mix", "Cash, corporate, TPA and scheme split", "Monthly"],
    ["RPT-006", "Expense vs Income", "Financial", "/reports/expense-income", "Operating expense ratio trends", "Monthly"],
    ["RPT-007", "Billing Analysis", "Financial", "/reports/billing-analysis", "Bill ageing, discounts and write-offs", "Daily"],
    ["RPT-008", "GST Summary", "Compliance", "/reports/gst-summary", "Output GST with HSN breakdown", "Monthly"],
    ["RPT-009", "Doctor Performance", "Clinical", "/reports/doctor-performance", "OPD volume, procedures and revenue", "Weekly"],
    ["RPT-010", "Clinical KPI Scorecard", "Clinical", "/reports/clinical-kpi", "Length of stay, mortality and infection rates", "Monthly"],
    ["RPT-011", "Readmission Analysis", "Clinical", "/reports/readmission", "30-day readmission by department", "Monthly"],
    ["RPT-012", "Specialty Performance", "Clinical", "/reports/specialty-performance", "Specialty-wise clinical and financial KPIs", "Monthly"],
    ["RPT-013", "Lab TAT Report", "Operational", "/reports/lab-tat", "Sample to report turnaround time", "Daily"],
    ["RPT-014", "Pharmacy Sales", "Financial", "/reports/pharmacy-sales", "Retail and IPD pharmacy revenue", "Monthly"],
    ["RPT-015", "NABH Indicators", "Quality", "/reports/nabh-indicators", "Accreditation quality indicator tracker", "Monthly"],
    ["RPT-016", "Patient Satisfaction", "Quality", "/reports/patient-satisfaction", "OPD and IPD feedback scores", "Weekly"],
    ["RPT-017", "Incidents & Complaints", "Quality", "/reports/incidents", "Clinical and service incident log", "Daily"],
    ["RPT-018", "Operational Drilldown", "Operational", "/reports/operational-drilldown", "Bed occupancy and OT utilization", "Daily"],
    ["RPT-019", "AR Aging", "Financial", "/reports/ar-aging", "Outstanding receivables ageing buckets", "Weekly"],
    ["RPT-020", "OT Utilization", "Operational", "/reports/ot-utilization", "Theatre hours and cancellation rate", "Weekly"],
    ["RPT-021", "Blood Bank Utilization", "Clinical", "/reports/blood-bank", "Component issue and wastage", "Monthly"],
    ["RPT-022", "Radiology Volume", "Operational", "/reports/radiology-volume", "Modality-wise study counts", "Daily"],
    ["RPT-023", "Inventory Consumption", "Operational", "/reports/inventory", "High-value consumable usage", "Monthly"],
    ["RPT-024", "HR Attendance Summary", "Operational", "/reports/hr-attendance", "Shift-wise attendance compliance", "Monthly"],
  ];
  return defs.map(([reportId, reportName, category, defaultRoute, description, refreshFrequency], i) => ({
    reportId,
    reportName,
    category,
    roleVisibleTo: [pick(roles), pick(roles)].filter((v, idx, a) => a.indexOf(v) === idx),
    defaultRoute,
    description,
    refreshFrequency,
    exportFormats: ["PDF", "Excel", "CSV"],
    hasDrillDown: i % 3 !== 2,
    chartTypeDefault: chartTypes[i % chartTypes.length],
    sourceModules: [pick(modules), pick(modules)].filter((v, idx, a) => a.indexOf(v) === idx),
    ownerRole: pick(roles),
  }));
}

function buildDailyMis() {
  return Array.from({ length: 30 }, (_, i) => {
    const reportDate = addDays(BASE_DATE, -29 + i);
    const opd = rand(420, 680);
    const ipdAdmissions = rand(28, 55);
    const ipdDischarges = rand(25, 52);
    const revenue = rand(850000, 1450000);
    const expenses = Math.round(revenue * (rand(62, 78) / 100));
    return {
      reportDate,
      hospitalName: HOSPITAL_NAME,
      opdCount: opd,
      ipdAdmissions,
      ipdDischarges,
      erVisits: rand(35, 90),
      surgeries: rand(12, 38),
      labTests: rand(800, 1400),
      radiologyStudies: rand(120, 280),
      pharmacySales: rand(180000, 320000),
      grossRevenue: revenue,
      netRevenue: revenue - rand(15000, 45000),
      totalExpenses: expenses,
      ebitda: revenue - expenses,
      bedOccupancyPercent: rand(72, 94),
      averageLengthOfStay: round2(rand(32, 58) / 10),
      collectionEfficiencyPercent: rand(88, 97),
    };
  });
}

function buildMonthlyMis() {
  return monthKeys.map((month, i) => {
    const opd = rand(11000, 16500);
    const revenue = rand(22000000, 38000000);
    const expenses = Math.round(revenue * (rand(64, 76) / 100));
    return {
      month,
      monthLabel: monthLabel(month),
      hospitalName: HOSPITAL_NAME,
      opdVisits: opd,
      ipdAdmissions: rand(750, 1100),
      ipdDischarges: rand(720, 1080),
      surgeries: rand(320, 520),
      grossRevenue: revenue,
      netRevenue: revenue - rand(400000, 900000),
      totalExpenses: expenses,
      profitBeforeTax: revenue - expenses,
      bedOccupancyPercent: rand(70, 92),
      newPatients: rand(2800, 4200),
      repeatPatients: opd - rand(2800, 4200),
    };
  });
}

function buildRevenueByDepartment() {
  return DEPARTMENTS.map((department, i) => {
    const gross = rand(1800000, 6500000);
    const discount = rand(50000, 250000);
    return {
      departmentId: "DEPT-" + pad(i + 1, 3),
      department,
      grossRevenue: gross,
      discounts: discount,
      netRevenue: gross - discount,
      opdRevenue: Math.round(gross * rand(35, 65) / 100),
      ipdRevenue: Math.round(gross * rand(35, 65) / 100),
      procedureRevenue: rand(200000, 1200000),
      month: endMonth,
    };
  });
}

const doctorNames = uniqueDoctorNames(60);

function buildRevenueByDoctor() {
  return doctorNames.slice(0, 40).map((doctorName, i) => {
    const gross = rand(250000, 2800000);
    return {
      doctorId: "DOC-" + pad(i + 1, 4),
      doctorName,
      department: DEPARTMENTS[i % DEPARTMENTS.length],
      specialty: SPECIALTIES[i % SPECIALTIES.length],
      grossRevenue: gross,
      netRevenue: gross - rand(10000, 120000),
      opdConsultations: rand(80, 420),
      procedures: rand(5, 85),
      month: endMonth,
    };
  });
}

function buildPayerMix() {
  return monthKeys.map((month) => {
    const cash = rand(18, 28);
    const corporate = rand(12, 22);
    const tpa = rand(28, 42);
    const govt = rand(8, 18);
    const upiCard = 100 - cash - corporate - tpa - govt;
    const totalRevenue = rand(22000000, 36000000);
    return {
      month,
      monthLabel: monthLabel(month),
      totalRevenue,
      payerMixPercent: {
        cash,
        corporate,
        tpaCashless: tpa,
        governmentSchemes: govt,
        upiAndCards: Math.max(5, upiCard),
      },
      payerMixAmount: {
        cash: Math.round(totalRevenue * cash / 100),
        corporate: Math.round(totalRevenue * corporate / 100),
        tpaCashless: Math.round(totalRevenue * tpa / 100),
        governmentSchemes: Math.round(totalRevenue * govt / 100),
        upiAndCards: Math.round(totalRevenue * Math.max(5, upiCard) / 100),
      },
    };
  });
}

function buildExpenseIncome() {
  return monthKeys.map((month) => {
    const income = rand(22000000, 36000000);
    const salaries = Math.round(income * rand(38, 48) / 100);
    const consumables = Math.round(income * rand(12, 18) / 100);
    const utilities = rand(450000, 850000);
    const maintenance = rand(320000, 620000);
    const other = rand(280000, 550000);
    const totalExpenses = salaries + consumables + utilities + maintenance + other;
    return {
      month,
      monthLabel: monthLabel(month),
      totalIncome: income,
      operatingExpenses: {
        salaries,
        medicalConsumables: consumables,
        utilities,
        maintenance,
        other,
      },
      totalExpenses,
      netSurplus: income - totalExpenses,
      expenseToIncomeRatio: round2(totalExpenses / income),
    };
  });
}


function buildBillingAnalysis() {
  const statuses = ["Paid", "Partially Paid", "Outstanding", "TPA Pending", "Written Off", "Disputed"];
  return Array.from({ length: 40 }, (_, i) => {
    const gross = rand(8500, 485000);
    const discount = i % 4 === 0 ? rand(500, 15000) : 0;
    const paid = rand(0, gross - discount);
    return {
      billId: "BILL-2026-" + pad(i + 1, 5),
      billDate: addDays(BASE_DATE, -rand(0, 45)),
      patientName: randomIndianName(),
      uhid: "UHID-" + pad(rand(1000, 9999), 4),
      department: pick(DEPARTMENTS),
      payerType: pick(PAYER_TYPES),
      grossAmount: gross,
      discountAmount: discount,
      netAmount: gross - discount,
      amountPaid: paid,
      outstanding: Math.max(0, gross - discount - paid),
      billStatus: pick(statuses),
      daysOutstanding: rand(0, 90),
    };
  });
}

function buildGstSummary() {
  const hsnCodes = [
    { hsn: "3004", desc: "Medicaments" },
    { hsn: "9018", desc: "Medical devices" },
    { hsn: "999311", desc: "Healthcare services" },
    { hsn: "3304", desc: "Cosmetics" },
    { hsn: "3822", desc: "Diagnostic reagents" },
  ];
  return lastNMonths(6, endMonth).map((month) => {
    const taxable = rand(1200000, 4200000);
    const cgst = Math.round(taxable * 0.06);
    const sgst = cgst;
    const hsnBreakdown = hsnCodes.map((h) => {
      const taxableValue = rand(150000, 900000);
      const rate = pick([0, 5, 12, 18]);
      const tax = Math.round(taxableValue * rate / 100);
      return {
        hsnSac: h.hsn,
        description: h.desc,
        taxableValue,
        gstRate: rate,
        cgst: Math.round(tax / 2),
        sgst: Math.round(tax / 2),
        igst: 0,
      };
    });
    return {
      month,
      monthLabel: monthLabel(month),
      gstin: "24AABCM1234F1Z5",
      hospitalName: HOSPITAL_NAME,
      totalTaxableValue: taxable,
      totalCgst: cgst,
      totalSgst: sgst,
      totalIgst: 0,
      totalGst: cgst + sgst,
      hsnBreakdown,
    };
  });
}

function buildDoctorPerformance() {
  return doctorNames.map((doctorName, i) => ({
    doctorId: "DOC-" + pad(i + 1, 4),
    doctorName,
    department: DEPARTMENTS[i % DEPARTMENTS.length],
    specialty: SPECIALTIES[i % SPECIALTIES.length],
    opdPatients: rand(120, 680),
    ipdAdmissions: rand(8, 95),
    surgeries: rand(2, 120),
    revenue: rand(400000, 3200000),
    averageConsultationMinutes: rand(8, 22),
    patientSatisfactionScore: round2(rand(35, 48) / 10),
    readmissionRatePercent: round2(rand(10, 45) / 10),
    month: endMonth,
  }));
}

function buildClinicalKPI() {
  return monthKeys.map((month) => {
    const specialtyBreakdown = SPECIALTIES.slice(0, 8).map((specialty) => ({
      specialty,
      admissions: rand(40, 220),
      avgLengthOfStay: round2(rand(28, 72) / 10),
      mortalityRate: round2(rand(2, 18) / 10),
      infectionRate: round2(rand(3, 25) / 10),
      unplannedReadmissionRate: round2(rand(5, 35) / 10),
    }));
    return {
      month,
      monthLabel: monthLabel(month),
      hospitalName: HOSPITAL_NAME,
      overallMortalityRate: round2(rand(8, 22) / 10),
      hospitalAcquiredInfectionRate: round2(rand(10, 28) / 10),
      averageLengthOfStay: round2(rand(35, 58) / 10),
      bedOccupancyPercent: rand(72, 93),
      caesareanRatePercent: rand(28, 42),
      ventilatorAssociatedPneumoniaRate: round2(rand(4, 15) / 10),
      specialtyBreakdown,
    };
  });
}

function buildReadmissionAnalysis() {
  return Array.from({ length: 30 }, (_, i) => ({
    indexId: "READ-" + pad(i + 1, 4),
    admissionDate: addDays(BASE_DATE, -rand(10, 120)),
    readmissionDate: addDays(BASE_DATE, -rand(1, 30)),
    daysToReadmission: rand(1, 30),
    patientName: randomIndianName(),
    uhid: "UHID-" + pad(rand(1000, 9999), 4),
    department: pick(DEPARTMENTS),
    primaryDiagnosis: pick(["Heart Failure", "COPD Exacerbation", "Sepsis", "Stroke", "Post-op Complication", "DKA"]),
    readmissionReason: pick(["Same condition", "Related complication", "Medication non-adherence", "Early discharge"]),
    indexAdmissionId: "ADM-2026-" + pad(rand(1, 500), 4),
    readmissionAdmissionId: "ADM-2026-" + pad(rand(501, 999), 4),
    preventable: i % 3 === 0,
  }));
}

function buildSpecialtyPerformance() {
  return SPECIALTIES.map((specialty, i) => {
    const revenue = rand(1500000, 8500000);
    return {
      specialtyId: "SPL-" + pad(i + 1, 3),
      specialty,
      department: DEPARTMENTS[i % DEPARTMENTS.length],
      admissions: rand(80, 650),
      surgeries: rand(20, 380),
      averageLengthOfStay: round2(rand(25, 65) / 10),
      revenue,
      mortalityRate: round2(rand(5, 25) / 10),
      patientSatisfaction: round2(rand(35, 48) / 10),
      month: endMonth,
    };
  });
}

function buildLabTat() {
  return Array.from({ length: 50 }, (_, i) => {
    const ordered = addDays(BASE_DATE, -rand(0, 14)) + "T" + pad(rand(7, 20)) + ":" + pad(rand(0, 59)) + ":00+05:30";
    const tatMins = rand(45, 480);
    return {
      orderId: "LAB-ORD-" + pad(i + 1, 5),
      testCode: "TST-" + pad((i % 30) + 1, 3),
      testName: LAB_TESTS[i % LAB_TESTS.length],
      patientName: randomIndianName(),
      uhid: "UHID-" + pad(rand(1000, 9999), 4),
      department: pick(DEPARTMENTS),
      priority: pick(["Routine", "Urgent", "STAT"]),
      sampleCollectedAt: ordered,
      reportReleasedAt: isoDateTime(rand(10, 5000)),
      tatMinutes: tatMins,
      tatTargetMinutes: pick([60, 120, 180, 360, 720]),
      withinTarget: tatMins <= 180,
      performingLab: pick(["Central Lab", "Microbiology", "Biochemistry", "Hematology"]),
    };
  });
}

function buildPharmacySales() {
  return monthKeys.map((month) => {
    const opd = rand(2800000, 5200000);
    const ipd = rand(3200000, 6100000);
    const retail = rand(900000, 2200000);
    return {
      month,
      monthLabel: monthLabel(month),
      opdPharmacySales: opd,
      ipdPharmacySales: ipd,
      retailCounterSales: retail,
      totalSales: opd + ipd + retail,
      grossMarginPercent: round2(rand(120, 220) / 10),
      genericSubstitutionPercent: rand(35, 62),
      highValueDrugSales: rand(450000, 1800000),
    };
  });
}


function buildNabhIndicators() {
  const indicatorNames = [
    "Hand Hygiene Compliance", "Medication Error Rate", "Patient Identification Compliance",
    "Fall Rate per 1000 patient days", "Pressure Ulcer Rate", "Needle Stick Injury Rate",
    "Surgical Site Infection Rate", "Ventilator Associated Pneumonia", "Catheter Associated UTI",
    "Transfusion Reaction Rate", "Unplanned Return to OT", "Consent Process Compliance",
    "Critical Value Reporting TAT", "Code Blue Response Time", "Emergency Triage Time",
    "Patient Satisfaction OPD", "Patient Satisfaction IPD", "Complaint Resolution TAT",
    "Mortality Rate", "Readmission within 30 days", "CAUTI Rate", "CLABSI Rate",
    "Anesthesia Adverse Event Rate", "Blood Component Wastage", "Pharmacy Dispensing Accuracy",
    "Radiation Dose Monitoring", "Biomedical Equipment Uptime", "Fire Drill Compliance",
    "Waste Segregation Compliance", "Training Hours per Staff", "Credentialing Compliance",
    "Informed Consent Documentation", "Discharge Summary Timeliness", "Lab EQAS Participation",
    "Nursing Care Plan Compliance", "Pain Assessment Compliance", "Antibiotic Stewardship Index",
  ];
  return indicatorNames.map((indicatorName, i) => {
    const current = round2(rand(85, 995) / 10);
    const target = round2(rand(90, 99) + rand(0, 9) / 10);
    const trendLast6Months = lastNMonths(6, endMonth).map((m) => ({
      month: m,
      value: round2(current + rand(-15, 15) / 10),
    }));
    return {
      indicatorId: "NABH-" + pad(i + 1, 3),
      indicatorName,
      category: pick(["Patient Safety", "Clinical Care", "Management", "Infection Control"]),
      unit: pick(["Percent", "Per 1000", "Minutes", "Rate"]),
      currentValue: current,
      targetValue: target,
      status: current >= target ? "Met" : pick(["Below Target", "Watch"]),
      ownerDepartment: pick(DEPARTMENTS),
      trendLast6Months,
      lastUpdated: addDays(BASE_DATE, -rand(0, 20)),
    };
  });
}

function buildPatientSatisfaction() {
  return Array.from({ length: 60 }, (_, i) => ({
    feedbackId: "FB-" + pad(i + 1, 5),
    feedbackDate: addDays(BASE_DATE, -rand(0, 60)),
    patientName: randomIndianName(),
    uhid: "UHID-" + pad(rand(1000, 9999), 4),
    visitType: pick(["OPD", "IPD", "ER", "Daycare"]),
    department: pick(DEPARTMENTS),
    overallScore: rand(1, 5),
    doctorCourtesyScore: rand(1, 5),
    nursingScore: rand(1, 5),
    cleanlinessScore: rand(1, 5),
    waitTimeScore: rand(1, 5),
    wouldRecommend: i % 5 !== 0,
    comments: pick([
      "Staff was very supportive",
      "Long wait at billing counter",
      "Excellent nursing care",
      "Food quality can improve",
      "Smooth discharge process",
      "",
    ]),
  }));
}

function buildIncidentsComplaints() {
  const types = ["Clinical Incident", "Near Miss", "Patient Complaint", "Staff Complaint", "Infrastructure"];
  const severities = ["Low", "Medium", "High", "Critical"];
  return Array.from({ length: 40 }, (_, i) => ({
    recordId: "INC-" + pad(i + 1, 5),
    reportedOn: addDays(BASE_DATE, -rand(0, 90)),
    type: pick(types),
    severity: pick(severities),
    department: pick(DEPARTMENTS),
    location: pick(["Ward 3A", "OT-2", "ER", "OPD Block", "Pharmacy", "Lab"]),
    description: pick([
      "Delay in medication administration",
      "Patient fall with no injury",
      "Billing dispute at discharge",
      "Equipment alarm malfunction",
      "Visitor management issue",
    ]),
    status: pick(["Open", "Under Investigation", "Closed", "RCA Pending"]),
    reportedBy: randomIndianName(),
    assignedTo: randomIndianName(),
    resolutionDate: i % 2 === 0 ? addDays(BASE_DATE, -rand(0, 15)) : null,
  }));
}

function buildOperationalDrilldown() {
  return DEPARTMENTS.map((department, i) => ({
    departmentId: "DEPT-" + pad(i + 1, 3),
    department,
    totalBeds: rand(20, 80),
    occupiedBeds: rand(15, 75),
    bedOccupancyPercent: rand(68, 96),
    averageLengthOfStay: round2(rand(28, 62) / 10),
    otSessionsScheduled: rand(40, 120),
    otSessionsCompleted: rand(35, 115),
    otUtilizationPercent: rand(62, 92),
    erVisits: rand(120, 480),
    nursingStaffOnDuty: rand(12, 45),
    criticalPatients: rand(2, 18),
    month: endMonth,
  }));
}

function buildSavedReports() {
  const catalog = buildReportsCatalog();
  return Array.from({ length: 20 }, (_, i) => {
    const def = catalog[i % catalog.length];
    return {
      savedReportId: "SAV-" + pad(i + 1, 4),
      reportId: def.reportId,
      reportName: def.reportName,
      savedBy: randomIndianName(),
      savedOn: isoDateTime(rand(100, 20000)),
      filters: {
        dateFrom: addDays(BASE_DATE, -30),
        dateTo: BASE_DATE,
        department: pick(DEPARTMENTS),
        payerType: pick(PAYER_TYPES),
      },
      isFavorite: i % 3 === 0,
      lastViewed: isoDateTime(rand(10, 5000)),
    };
  });
}

function buildScheduledEmailReports() {
  const catalog = buildReportsCatalog();
  const frequencies = ["Daily", "Weekly", "Monthly"];
  return Array.from({ length: 20 }, (_, i) => {
    const def = catalog[(i + 3) % catalog.length];
    return {
      scheduleId: "SCH-" + pad(i + 1, 4),
      reportId: def.reportId,
      reportName: def.reportName,
      frequency: pick(frequencies),
      recipients: [randomIndianName().toLowerCase().replace(/ /g, ".") + "@medicore.in", "reports@medicore.in"],
      nextRunAt: addDays(BASE_DATE, rand(1, 7)) + "T06:30:00+05:30",
      format: pick(["PDF", "Excel"]),
      isActive: i % 5 !== 0,
      createdBy: randomIndianName(),
      createdOn: addDays(BASE_DATE, -rand(10, 200)),
    };
  });
}

function buildDataDictionary() {
  const fields = [
    ["grossRevenue", "Total billed amount before discounts", "Currency INR", "Billing"],
    ["netRevenue", "Revenue after discounts and waivers", "Currency INR", "Billing"],
    ["opdCount", "Outpatient registrations for the day", "Count", "OPD"],
    ["ipdAdmissions", "New inpatient admissions", "Count", "IPD"],
    ["bedOccupancyPercent", "Occupied beds divided by operational beds", "Percent", "IPD"],
    ["averageLengthOfStay", "Average inpatient days per discharge", "Days", "Clinical"],
    ["payerMixPercent", "Distribution of revenue by payer type", "Percent", "Billing"],
    ["tatMinutes", "Turnaround time from sample to report", "Minutes", "Lab"],
    ["mortalityRate", "Deaths per 100 admissions", "Rate", "Clinical"],
    ["readmissionRate", "Readmissions within 30 days", "Percent", "Clinical"],
    ["ebitda", "Earnings before interest, tax, depreciation", "Currency INR", "Finance"],
    ["hsnBreakdown", "GST split by HSN/SAC codes", "Array", "Compliance"],
    ["specialtyBreakdown", "KPIs grouped by medical specialty", "Array", "Clinical"],
    ["trendLast6Months", "Six month trailing values", "Array", "Quality"],
    ["collectionEfficiencyPercent", "Collections vs net billings", "Percent", "Billing"],
    ["otUtilizationPercent", "Completed OT minutes vs available", "Percent", "Operations"],
    ["patientSatisfactionScore", "Average feedback score 1-5", "Score", "Quality"],
    ["incidentSeverity", "Risk classification of reported event", "Enum", "Quality"],
    ["doctorId", "Unique consultant identifier", "String", "Master"],
    ["uhid", "Unique hospital patient identifier", "String", "Master"],
    ["reportDate", "Business date for daily MIS", "Date ISO", "Reports"],
    ["month", "Calendar month yyyy-MM", "String", "Reports"],
    ["departmentId", "Internal department code", "String", "Master"],
    ["gstin", "Hospital GST registration number", "String", "Compliance"],
    ["exportFormat", "Output file type for report export", "Enum", "Reports"],
    ["hasDrillDown", "Whether detail navigation is enabled", "Boolean", "Reports"],
    ["chartTypeDefault", "Default visualization for report", "Enum", "Reports"],
    ["roleVisibleTo", "Roles permitted to view report", "Array", "Security"],
    ["ownerRole", "Accountable role for data quality", "String", "Governance"],
    ["sourceModules", "HMS modules feeding the report", "Array", "Integration"],
    ["refreshFrequency", "Expected data refresh cadence", "Enum", "Reports"],
    ["preventable", "Whether readmission was avoidable", "Boolean", "Clinical"],
    ["withinTarget", "Whether lab TAT met SLA", "Boolean", "Lab"],
    ["genericSubstitutionPercent", "Share of generic drugs dispensed", "Percent", "Pharmacy"],
    ["expenseToIncomeRatio", "Operating expenses divided by income", "Ratio", "Finance"],
    ["outstanding", "Unpaid balance on patient bill", "Currency INR", "Billing"],
    ["daysOutstanding", "Age of unpaid bill in days", "Days", "Billing"],
    ["criticalPatients", "Patients in ICU or high dependency", "Count", "IPD"],
    ["wouldRecommend", "Patient willingness to recommend hospital", "Boolean", "Quality"],
    ["isActive", "Whether scheduled job is enabled", "Boolean", "Reports"],
    ["auditAction", "User action captured in audit log", "String", "Security"],
    ["performedBy", "User who executed the action", "String", "Security"],
    ["performedAt", "Timestamp of audited action", "DateTime ISO", "Security"],
  ];
  return fields.map(([fieldName, description, dataType, module], i) => ({
    fieldId: "FLD-" + pad(i + 1, 3),
    fieldName,
    description,
    dataType,
    module,
    isPii: ["uhid", "patientName", "mobile"].includes(fieldName),
    exampleValue: pick(["1250000", "2026-06-08", "Cardiology", "TPA Cashless", "4.2", "true"]),
  }));
}

function buildExportJobs() {
  const catalog = buildReportsCatalog();
  const statuses = ["Queued", "Processing", "Completed", "Failed"];
  return Array.from({ length: 20 }, (_, i) => {
    const def = catalog[i % catalog.length];
    return {
      jobId: "EXP-" + pad(i + 1, 5),
      reportId: def.reportId,
      reportName: def.reportName,
      requestedBy: randomIndianName(),
      requestedAt: isoDateTime(rand(50, 15000)),
      format: pick(["PDF", "Excel", "CSV"]),
      status: pick(statuses),
      fileName: def.reportId.toLowerCase() + "-" + endMonth + "." + pick(["pdf", "xlsx", "csv"]),
      completedAt: i % 4 === 3 ? null : isoDateTime(rand(10, 8000)),
      recordCount: rand(50, 5000),
    };
  });
}

function buildAuditLogs() {
  const actions = ["VIEW_REPORT", "EXPORT_REPORT", "SAVE_FILTER", "SCHEDULE_EMAIL", "SHARE_REPORT", "DELETE_SAVED"];
  return Array.from({ length: 50 }, (_, i) => ({
    auditId: "AUD-" + pad(i + 1, 6),
    auditAction: pick(actions),
    reportId: "RPT-" + pad(rand(1, 24), 3),
    performedBy: randomIndianName(),
    performedAt: isoDateTime(rand(10, 30000)),
    ipAddress: "103." + rand(10, 250) + "." + rand(10, 250) + "." + rand(10, 250),
    userRole: pick(["Admin", "CFO", "HOD", "Quality Manager", "Medical Director"]),
    details: pick(["Opened dashboard", "Exported monthly MIS", "Updated schedule", "Viewed drilldown"]),
    hospitalName: HOSPITAL_NAME,
  }));
}

writeJson("reportsCatalog.json", buildReportsCatalog());
writeJson("dailyMis.json", buildDailyMis());
writeJson("monthlyMis.json", buildMonthlyMis());
writeJson("revenueByDepartment.json", buildRevenueByDepartment());
writeJson("revenueByDoctor.json", buildRevenueByDoctor());
writeJson("payerMix.json", buildPayerMix());
writeJson("expenseIncome.json", buildExpenseIncome());
writeJson("billingAnalysis.json", buildBillingAnalysis());
writeJson("gstSummary.json", buildGstSummary());
writeJson("doctorPerformance.json", buildDoctorPerformance());
writeJson("clinicalKPI.json", buildClinicalKPI());
writeJson("readmissionAnalysis.json", buildReadmissionAnalysis());
writeJson("specialtyPerformance.json", buildSpecialtyPerformance());
writeJson("labTat.json", buildLabTat());
writeJson("pharmacySales.json", buildPharmacySales());
writeJson("nabhIndicators.json", buildNabhIndicators());
writeJson("patientSatisfaction.json", buildPatientSatisfaction());
writeJson("incidentsComplaints.json", buildIncidentsComplaints());
writeJson("operationalDrilldown.json", buildOperationalDrilldown());
writeJson("savedReports.json", buildSavedReports());
writeJson("scheduledEmailReports.json", buildScheduledEmailReports());
writeJson("dataDictionary.json", buildDataDictionary());
writeJson("exportJobs.json", buildExportJobs());
writeJson("auditLogs.json", buildAuditLogs());

console.log("\nTotal files written:", written.length);
