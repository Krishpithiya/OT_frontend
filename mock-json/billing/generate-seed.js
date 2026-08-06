const fs = require("fs");
const path = require("path");

const dir = __dirname;
const receptionDir = path.join(dir, "..", "reception");
const opdDir = path.join(dir, "..", "opd");
const ipdDir = path.join(dir, "..", "ipd");
const today = "2026-06-08";

const patients = JSON.parse(fs.readFileSync(path.join(receptionDir, "patients.json"), "utf8"));
const doctors = JSON.parse(fs.readFileSync(path.join(receptionDir, "doctors.json"), "utf8"));
let consultations = [];
let admissions = [];
let beds = [];
let billingEstimates = [];
let dischargeSummaries = [];
let ipdServices = [];
try { consultations = JSON.parse(fs.readFileSync(path.join(opdDir, "consultations.json"), "utf8")); } catch {}
try { admissions = JSON.parse(fs.readFileSync(path.join(ipdDir, "admissions.json"), "utf8")); } catch {}
try { beds = JSON.parse(fs.readFileSync(path.join(ipdDir, "beds.json"), "utf8")); } catch {}
try { billingEstimates = JSON.parse(fs.readFileSync(path.join(ipdDir, "billingEstimates.json"), "utf8")); } catch {}
try { dischargeSummaries = JSON.parse(fs.readFileSync(path.join(ipdDir, "dischargeSummaries.json"), "utf8")); } catch {}
try { ipdServices = JSON.parse(fs.readFileSync(path.join(ipdDir, "services.json"), "utf8")); } catch {}

const tpas = ["Star Health", "Medi Assist", "Paramount TPA", "Raksha TPA", "Heritage Health", "Family Health Plan", "United India", "New India Assurance"];
const staff = ["Priya Sharma", "Amit Desai", "Kavita Mehta", "Rahul Joshi", "Sneha Patel", "Vikram Singh"];
const cashiers = ["Meera Nair", "Sanjay Gupta", "Anjali Rao"];
const depts = ["General Medicine", "Orthopaedics", "Cardiology", "Obstetrics", "Paediatrics", "General Surgery", "Neurology", "Oncology"];

function pad(n, w = 5) { return String(n).padStart(w, "0"); }
function isoNow(m = 0) { return new Date(Date.now() - m * 60000).toISOString(); }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x.toISOString().split("T")[0]; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

const hospitalInfo = {
  name: "MediCore Multi-Speciality Hospital",
  address: "Plot 42, SG Highway, Ahmedabad, Gujarat 380054",
  gstin: "24AABCM1234F1Z5",
  phone: "+91 79 4000 1234",
  email: "billing@medicore.in",
  upiId: "medicore@icici",
  website: "www.medicore.in",
};

const services = ipdServices.map((s, i) => {
  const isPharmacy = s.category === "Pharmacy" || (s.serviceName || "").toLowerCase().includes("pharmacy");
  const isCosmetic = (s.serviceName || "").toLowerCase().includes("cosmetic");
  const gstRate = isPharmacy ? [0, 5, 12, 18][i % 4] : isCosmetic ? 18 : 0;
  return {
    ...s,
    gstRate,
    isGstExempt: gstRate === 0,
    hsnSacCode: s.hsnCode || "999311",
    isTaxableWhenOpd: isPharmacy,
    isTaxableWhenIpd: false,
    defaultDiscount: 0,
    minimumRate: Math.round((s.baseRate || 500) * 0.8),
    maximumRate: Math.round((s.baseRate || 500) * 1.5),
  };
});

const packageDefs = [
  { packageId: "PKG-001", packageName: "Normal Delivery", packageRate: 45000, validFor: 3, department: "Obstetrics", packageCategory: "Maternity", gstApplicable: false, gstRate: null },
  { packageId: "PKG-002", packageName: "LSCS", packageRate: 75000, validFor: 5, department: "Obstetrics", packageCategory: "Maternity", gstApplicable: false, gstRate: null },
  { packageId: "PKG-003", packageName: "Knee Replacement", packageRate: 185000, validFor: 7, department: "Orthopaedics", packageCategory: "Surgical", gstApplicable: false, gstRate: null },
  { packageId: "PKG-004", packageName: "Hip Replacement", packageRate: 195000, validFor: 7, department: "Orthopaedics", packageCategory: "Surgical", gstApplicable: false, gstRate: null },
  { packageId: "PKG-005", packageName: "Cataract Surgery", packageRate: 28000, validFor: 1, department: "Ophthalmology", packageCategory: "Daycare", gstApplicable: false, gstRate: null },
  { packageId: "PKG-006", packageName: "Appendectomy", packageRate: 65000, validFor: 3, department: "General Surgery", packageCategory: "Surgical", gstApplicable: false, gstRate: null },
  { packageId: "PKG-007", packageName: "CABG", packageRate: 350000, validFor: 10, department: "Cardiology", packageCategory: "Surgical", gstApplicable: false, gstRate: null },
  { packageId: "PKG-008", packageName: "Angioplasty", packageRate: 125000, validFor: 3, department: "Cardiology", packageCategory: "Surgical", gstApplicable: false, gstRate: null },
  { packageId: "PKG-009", packageName: "Laparoscopic Cholecystectomy", packageRate: 72000, validFor: 2, department: "General Surgery", packageCategory: "Surgical", gstApplicable: false, gstRate: null },
  { packageId: "PKG-010", packageName: "Septoplasty", packageRate: 55000, validFor: 2, department: "ENT", packageCategory: "Surgical", gstApplicable: false, gstRate: null },
  { packageId: "PKG-011", packageName: "Hysterectomy", packageRate: 85000, validFor: 4, department: "Obstetrics", packageCategory: "Surgical", gstApplicable: false, gstRate: null },
  { packageId: "PKG-012", packageName: "Dialysis Session", packageRate: 3500, validFor: 1, department: "Nephrology", packageCategory: "Medical", gstApplicable: false, gstRate: null },
  { packageId: "PKG-013", packageName: "Chemotherapy Cycle", packageRate: 45000, validFor: 1, department: "Oncology", packageCategory: "Medical", gstApplicable: false, gstRate: null },
  { packageId: "PKG-014", packageName: "Bariatric Surgery", packageRate: 220000, validFor: 5, department: "General Surgery", packageCategory: "Surgical", gstApplicable: false, gstRate: null },
  { packageId: "PKG-015", packageName: "Corneal Transplant", packageRate: 95000, validFor: 3, department: "Ophthalmology", packageCategory: "Surgical", gstApplicable: false, gstRate: null },
];

const packages = packageDefs.map((p) => ({
  ...p,
  inclusions: [{ serviceName: "Room rent", quantity: p.validFor }, { serviceName: "Surgeon fee", quantity: 1 }, { serviceName: "Anaesthesia", quantity: 1 }],
  exclusions: [{ serviceName: "Implants" }, { serviceName: "Blood products" }],
  notes: "Standard package terms apply",
}));

function makeLineItem(svc, qty = 1, rateOverride) {
  const rate = rateOverride ?? svc.baseRate ?? 500;
  const amount = rate * qty;
  const gstRate = svc.isGstExempt ? 0 : (svc.gstRate || 0);
  const cgst = gstRate > 0 ? Math.round(amount * gstRate / 200) : 0;
  const sgst = cgst;
  return {
    serviceCode: svc.serviceCode,
    serviceName: svc.serviceName,
    category: svc.category,
    quantity: qty,
    rate,
    amount,
    gstRate,
    cgstAmount: cgst,
    sgstAmount: sgst,
    totalWithGst: amount + cgst + sgst,
    hsnSacCode: svc.hsnSacCode || "999311",
    isGstExempt: svc.isGstExempt,
  };
}

const billStatuses = ["Draft", "Finalized", "Partially Paid", "Paid", "TPA Claimed", "Corporate Pending", "Cancelled", "Disputed"];
const bills = Array.from({ length: 50 }, (_, i) => {
  const p = patients[i % patients.length];
  const doc = doctors[i % doctors.length];
  const billType = ["OPD", "IPD", "Package", "Corporate"][i % 4];
  const isOpd = billType === "OPD";
  const adm = admissions[i % Math.max(admissions.length, 1)];
  const pkg = packages[i % packages.length];
  const status = billStatuses[i % billStatuses.length];
  const lineItems = [makeLineItem(services[i % services.length], rand(1, 3)), makeLineItem(services[(i + 3) % services.length], 1)];
  const grossAmount = lineItems.reduce((s, l) => s + l.totalWithGst, 0);
  const discount = i % 5 === 0 ? Math.round(grossAmount * 0.05) : 0;
  const insuranceCoverage = p.insuranceTpaName && i % 3 === 0 ? Math.round(grossAmount * 0.7) : 0;
  const advancePaid = i % 4 === 0 ? rand(2000, 10000) : 0;
  const totalPaid = status === "Paid" ? grossAmount - discount - insuranceCoverage : status === "Partially Paid" ? Math.round((grossAmount - discount - insuranceCoverage) * 0.5) : 0;
  const netOutstanding = Math.max(0, grossAmount - discount - insuranceCoverage - advancePaid - totalPaid);
  return {
    billId: `BILL-2026-${pad(i + 1)}`,
    billType,
    uhid: p.uhid,
    patientName: p.fullName,
    age: p.age,
    gender: p.gender,
    mobile: p.mobile,
    admissionId: isOpd ? null : (adm?.admissionId ?? `ADM-${pad(i + 1, 3)}`),
    opdEncounterId: isOpd ? (consultations[i % Math.max(consultations.length, 1)]?.encounterId ?? `OPD-${pad(i + 1, 3)}`) : null,
    visitDate: addDays(today, -rand(0, 30)),
    billDate: addDays(today, -rand(0, 15)),
    billStatus: status,
    doctorId: doc.doctorId,
    doctorName: doc.name,
    department: depts[i % depts.length],
    lineItems,
    grossAmount,
    totalDiscountAmount: discount,
    discountReason: discount ? "Management Waiver" : null,
    insuranceCoverage,
    tpaName: p.insuranceTpaName || null,
    preAuthAmount: insuranceCoverage || null,
    claimAmount: status === "TPA Claimed" ? insuranceCoverage : null,
    claimStatus: status === "TPA Claimed" ? "Submitted" : null,
    corporateFlag: billType === "Corporate",
    corporateCompanyName: billType === "Corporate" ? ["TCS Ltd", "Infosys", "Wipro", "Reliance Industries"][i % 4] : null,
    corporateEmployeeId: billType === "Corporate" ? `EMP-${1000 + i}` : null,
    advancePaid,
    totalPaid,
    netOutstanding,
    mlcFlag: p.mlcFlag || false,
    packageId: billType === "Package" ? pkg.packageId : null,
    packageName: billType === "Package" ? pkg.packageName : null,
    notes: "",
    createdBy: pick(staff),
    createdAt: isoNow(i * 120),
    lastUpdatedAt: isoNow(i * 60),
    finalizedAt: status !== "Draft" ? isoNow(i * 30) : null,
    printedAt: status === "Paid" ? isoNow(i * 10) : null,
    assignedTo: pick(staff),
  };
});

const paymentModes = ["Cash", "Card", "UPI", "e-RUPI", "NEFT", "Cheque"];
const receipts = Array.from({ length: 60 }, (_, i) => {
  const bill = bills[i % bills.length];
  const mode = paymentModes[i % paymentModes.length];
  const amount = rand(500, 25000);
  return {
    receiptId: `RCP-2026-${pad(i + 1)}`,
    billId: i % 8 === 0 ? null : bill.billId,
    uhid: bill.uhid,
    patientName: bill.patientName,
    receiptType: i % 8 === 0 ? "Advance" : i % 15 === 0 ? "Refund" : "Payment",
    amount,
    paymentMode: mode,
    upiTransactionId: mode === "UPI" ? `UPI${rand(100000, 999999)}` : null,
    cardLast4: mode === "Card" ? String(rand(1000, 9999)) : null,
    cardTerminalRef: mode === "Card" ? `POS-${rand(10000, 99999)}` : null,
    chequeNumber: mode === "Cheque" ? String(rand(100000, 999999)) : null,
    neftRef: mode === "NEFT" ? `NEFT${rand(100000, 999999)}` : null,
    receivedBy: pick(cashiers),
    receivedAt: isoNow(i * 15),
    shift: ["Morning", "Afternoon", "Night"][i % 3],
    billBalance: Math.max(0, bill.netOutstanding - amount),
    notes: "",
    qrCodeData: `RCP-VERIFY-${pad(i + 1)}`,
    printedAt: isoNow(i * 5),
  };
});

const advances = Array.from({ length: 20 }, (_, i) => {
  const p = patients[i % patients.length];
  const amt = rand(5000, 50000);
  const applied = i % 3 === 0 ? amt : i % 3 === 1 ? Math.round(amt * 0.5) : 0;
  return {
    advanceId: `ADV-2026-${pad(i + 1)}`,
    uhid: p.uhid,
    patientName: p.fullName,
    sourceModule: ["Reception", "Billing", "IPD"][i % 3],
    amount: amt,
    paymentMode: pick(paymentModes.slice(0, 4)),
    transactionRef: `TXN-${rand(100000, 999999)}`,
    collectedBy: pick(cashiers),
    collectedAt: isoNow(i * 200),
    linkedBillId: applied > 0 ? bills[i % bills.length].billId : null,
    appliedAmount: applied,
    balance: amt - applied,
    refundedAmount: 0,
    status: applied === 0 ? "Available" : applied === amt ? "Applied" : "Partially Applied",
    notes: "",
  };
});

const preAuthStatuses = ["Draft", "Submitted", "Under Review", "Approved", "Partially Approved", "Rejected", "Enhancement Requested"];
const tpaPreAuths = Array.from({ length: 20 }, (_, i) => {
  const p = patients[i % patients.length];
  const adm = admissions[i % Math.max(admissions.length, 1)];
  const status = preAuthStatuses[i % preAuthStatuses.length];
  const est = billingEstimates[i % Math.max(billingEstimates.length, 1)];
  const requested = est?.estimatedTotal ?? rand(50000, 300000);
  const approved = ["Approved", "Partially Approved"].includes(status) ? Math.round(requested * 0.85) : null;
  return {
    preAuthId: `PREAUTH-2026-${pad(i + 1)}`,
    uhid: p.uhid,
    patientName: p.fullName,
    admissionId: adm?.admissionId ?? `ADM-${pad(i + 1, 3)}`,
    tpaName: p.insuranceTpaName || pick(tpas),
    insurerName: p.insuranceTpaName || pick(tpas),
    policyNumber: p.policyNumber || `POL-${10000 + i}`,
    policyHolderName: p.fullName,
    diagnosisCode: "I10",
    diagnosisDescription: "Essential hypertension",
    plannedProcedure: "Surgical intervention",
    estimatedCost: requested,
    requestedAmount: requested,
    approvedAmount: approved,
    submittedAt: isoNow(i * 300),
    submittedBy: pick(staff),
    approvedAt: approved ? isoNow(i * 100) : null,
    approvedBy: approved ? "TPA Desk" : null,
    status,
    enhancementReason: status === "Enhancement Requested" ? "Additional ICU days required" : null,
    rejectionReason: status === "Rejected" ? "Policy exclusion" : null,
    validUpto: approved ? addDays(today, rand(1, 30)) : null,
    preAuthNumber: approved ? `PA-${rand(100000, 999999)}` : null,
    notes: "",
    attachments: ["clinical_note.pdf", "policy_copy.pdf"],
    correspondenceLog: [{ date: isoNow(i * 400), action: "Submitted to TPA", notes: "Initial submission", by: pick(staff) }],
  };
});

const claimStatuses = ["Draft", "Submitted", "Under Review", "Additional Documents Requested", "Approved", "Partially Approved", "Rejected", "Settled", "Appealed"];
const tpaClaims = Array.from({ length: 15 }, (_, i) => {
  const pre = tpaPreAuths[i % tpaPreAuths.length];
  const bill = bills.find((b) => b.uhid === pre.uhid) || bills[i];
  const status = claimStatuses[i % claimStatuses.length];
  const claimed = bill.grossAmount - (bill.totalDiscountAmount || 0);
  const approved = ["Approved", "Partially Approved", "Settled"].includes(status) ? Math.round(claimed * 0.9) : null;
  return {
    claimId: `CLAIM-2026-${pad(i + 1)}`,
    preAuthId: pre.preAuthId,
    billId: bill.billId,
    uhid: pre.uhid,
    patientName: pre.patientName,
    admissionId: pre.admissionId,
    tpaName: pre.tpaName,
    insurerName: pre.insurerName,
    policyNumber: pre.policyNumber,
    admissionDate: addDays(today, -rand(5, 20)),
    dischargeDate: addDays(today, -rand(0, 5)),
    diagnosisCode: pre.diagnosisCode,
    diagnosisDescription: pre.diagnosisDescription,
    procedures: ["Primary procedure"],
    totalBillAmount: claimed,
    claimedAmount: claimed,
    approvedClaimAmount: approved,
    deductionAmount: approved ? claimed - approved : 0,
    deductionReasons: approved && claimed > approved ? ["Non-payable consumables"] : [],
    paidAmount: status === "Settled" ? approved : null,
    submittedAt: isoNow(i * 250),
    submittedBy: pick(staff),
    settledAt: status === "Settled" ? isoNow(i * 50) : null,
    status,
    rejectionReason: status === "Rejected" ? "Incomplete documentation" : null,
    appealedAt: status === "Appealed" ? isoNow(i * 20) : null,
    notes: "",
    attachments: ["discharge_summary.pdf", "final_bill.pdf"],
    settlementMode: status === "Settled" ? pick(["NEFT", "Cheque"]) : null,
    settlementRef: status === "Settled" ? `SET-${rand(100000, 999999)}` : null,
  };
});

const refunds = Array.from({ length: 10 }, (_, i) => {
  const bill = bills[i];
  const status = ["Requested", "Approved", "Processed", "Rejected"][i % 4];
  return {
    refundId: `REF-2026-${pad(i + 1)}`,
    billId: i % 3 === 0 ? null : bill.billId,
    advanceId: i % 3 === 0 ? advances[i % advances.length].advanceId : null,
    uhid: bill.uhid,
    patientName: bill.patientName,
    refundAmount: rand(1000, 15000),
    refundReason: pick(["Overpayment", "Insurance Settled", "Cancelled Admission", "Package Adjustment", "Other"]),
    refundMode: pick(["Cash", "NEFT", "UPI", "Cheque"]),
    transactionRef: status === "Processed" ? `REF-TXN-${rand(10000, 99999)}` : null,
    requestedBy: pick(staff),
    requestedAt: isoNow(i * 180),
    approvedBy: ["Approved", "Processed"].includes(status) ? "Billing Manager" : null,
    approvedAt: ["Approved", "Processed"].includes(status) ? isoNow(i * 90) : null,
    processedBy: status === "Processed" ? pick(cashiers) : null,
    processedAt: status === "Processed" ? isoNow(i * 30) : null,
    status,
    rejectionReason: status === "Rejected" ? "Insufficient documentation" : null,
    counterSignedBy: null,
    notes: "",
  };
});

const creditNotes = Array.from({ length: 8 }, (_, i) => {
  const bill = bills[i + 5];
  const status = ["Requested", "Approved", "Rejected", "Applied"][i % 4];
  const credit = rand(500, 5000);
  return {
    creditNoteId: `CN-2026-${pad(i + 1)}`,
    billId: bill.billId,
    uhid: bill.uhid,
    patientName: bill.patientName,
    creditNoteType: pick(["Discount", "Waiver", "Adjustment", "Error Correction"]),
    originalAmount: bill.grossAmount,
    creditAmount: credit,
    reason: "Billing adjustment",
    requestedBy: pick(staff),
    requestedAt: isoNow(i * 200),
    approvedBy: ["Approved", "Applied"].includes(status) ? "Billing Manager" : null,
    approvedAt: ["Approved", "Applied"].includes(status) ? isoNow(i * 100) : null,
    status,
    appliedToBillId: status === "Applied" ? bill.billId : null,
    appliedAt: status === "Applied" ? isoNow(i * 50) : null,
    notes: "",
  };
});

const corporateClients = Array.from({ length: 10 }, (_, i) => ({
  clientId: `CORP-${pad(i + 1, 3)}`,
  companyName: ["TCS Ltd", "Infosys", "Wipro", "Reliance Industries", "HDFC Bank", "ICICI Bank", "Adani Group", "L&T", "Mahindra", "Asian Paints"][i],
  gstin: `24AABCT${1000 + i}F1Z${i}`,
  address: `${100 + i} Corporate Park, Mumbai`,
  contactPerson: pick(staff),
  mobile: `98${rand(70000000, 99999999)}`,
  email: `billing@corp${i}.in`,
  creditLimit: rand(500000, 5000000),
  currentOutstanding: rand(50000, 500000),
  paymentTerms: "30 days",
  discountPercent: rand(5, 15),
  billingCycle: i % 2 === 0 ? "Monthly" : "Quarterly",
  lastBilledDate: addDays(today, -rand(10, 40)),
  lastPaymentDate: addDays(today, -rand(5, 20)),
  lastPaymentAmount: rand(100000, 1000000),
  status: i === 9 ? "Suspended" : "Active",
  tpaName: i % 3 === 0 ? pick(tpas) : null,
  empanelledDepartments: depts.slice(0, 4),
  notes: "",
}));

const corporateInvoices = Array.from({ length: 8 }, (_, i) => {
  const client = corporateClients[i % corporateClients.length];
  const subtotal = rand(200000, 800000);
  const discount = Math.round(subtotal * 0.05);
  const gst = Math.round(subtotal * 0.05);
  const total = subtotal - discount + gst;
  const paid = i % 3 === 0 ? total : i % 3 === 1 ? Math.round(total * 0.5) : 0;
  return {
    invoiceId: `CORP-INV-2026-${pad(i + 1)}`,
    clientId: client.clientId,
    companyName: client.companyName,
    invoicePeriodFrom: addDays(today, -30),
    invoicePeriodTo: today,
    invoiceDate: addDays(today, -5),
    dueDate: addDays(today, 25),
    lineItems: Array.from({ length: 3 }, (_, j) => ({
      patientName: patients[(i + j) % patients.length].fullName,
      uhid: patients[(i + j) % patients.length].uhid,
      visitDate: addDays(today, -rand(1, 20)),
      services: "OPD + Diagnostics",
      amount: rand(5000, 25000),
      employeeId: `EMP-${2000 + j}`,
    })),
    subtotal,
    discount,
    gstAmount: gst,
    totalAmount: total,
    paidAmount: paid,
    outstanding: total - paid,
    status: paid === total ? "Paid" : paid > 0 ? "Partially Paid" : i % 4 === 0 ? "Overdue" : "Sent",
    paymentTerms: client.paymentTerms,
    notes: "",
  };
});

const gstSummary = Array.from({ length: 6 }, (_, i) => {
  const m = new Date(today);
  m.setMonth(m.getMonth() - (5 - i));
  const month = m.toISOString().slice(0, 7);
  const taxable = rand(500000, 2000000);
  const exempt = rand(3000000, 8000000);
  const gst = Math.round(taxable * 0.05);
  return {
    month,
    totalTaxableRevenue: taxable,
    totalExemptRevenue: exempt,
    totalGstCollected: gst,
    byGstRate: [{ rate: 5, taxableBase: taxable, cgst: gst / 2, sgst: gst / 2 }, { rate: 18, taxableBase: 0, cgst: 0, sgst: 0 }],
    byHsnSac: [{ code: "999311", description: "Healthcare services", taxableBase: exempt, tax: 0 }, { code: "3004", description: "Medicaments", taxableBase: taxable, tax: gst }],
    invoiceCount: rand(100, 500),
    creditNoteCount: rand(2, 15),
    notes: "",
  };
});

const collectionSummary = Array.from({ length: 30 }, (_, i) => {
  const d = addDays(today, -29 + i);
  const total = rand(200000, 800000);
  return {
    date: d,
    totalCollected: total,
    byCash: Math.round(total * 0.25),
    byCard: Math.round(total * 0.2),
    byUpi: Math.round(total * 0.3),
    byErupi: Math.round(total * 0.05),
    byNeft: Math.round(total * 0.1),
    byCheque: Math.round(total * 0.05),
    byTpa: Math.round(total * 0.03),
    byCorporate: Math.round(total * 0.02),
    byAdvance: rand(10000, 50000),
    billsGenerated: rand(20, 80),
    billsPaid: rand(15, 70),
    billsOutstanding: rand(5, 30),
    refundsProcessed: rand(0, 5),
    advancesCollected: rand(5, 20),
    byDepartment: depts.slice(0, 5).map((dep) => ({ department: dep, amount: rand(20000, 100000) })),
    byDoctor: doctors.slice(0, 5).map((doc) => ({ doctorName: doc.name, amount: rand(15000, 80000) })),
    byShift: { morning: Math.round(total * 0.4), afternoon: Math.round(total * 0.35), night: Math.round(total * 0.25) },
    notes: "",
  };
});

const ageBuckets = ["0-30", "31-60", "61-90", "91-120", "120+"];
const outstandingAging = bills.filter((b) => b.netOutstanding > 0).slice(0, 40).map((b, i) => ({
  billId: b.billId,
  uhid: b.uhid,
  patientName: b.patientName,
  billDate: b.billDate,
  billType: b.billType,
  grossAmount: b.grossAmount,
  outstanding: b.netOutstanding,
  tpaName: b.tpaName,
  corporateName: b.corporateCompanyName,
  ageBucket: ageBuckets[i % ageBuckets.length],
  doctor: b.doctorName,
  department: b.department,
  status: b.billStatus,
  lastFollowUpDate: addDays(today, -rand(1, 10)),
  lastFollowUpNote: "Reminder sent",
}));

const alertTypes = ["Bill Draft Pending", "Pre-auth Expiring", "Claim Rejected", "TPA Enhancement Requested", "Corporate Invoice Overdue", "Refund Approved", "Advance Not Applied", "Outstanding > 7 Days", "GST Filing Due", "Duplicate Bill Warning", "Insurance Policy Expiring", "Credit Note Pending Approval", "Day Close Pending"];
const alerts = Array.from({ length: 20 }, (_, i) => ({
  alertId: `BAL-${pad(i + 1, 4)}`,
  type: alertTypes[i % alertTypes.length],
  severity: ["Info", "Warning", "Critical"][i % 3],
  message: `${alertTypes[i % alertTypes.length]} — action required`,
  relatedUhid: patients[i % patients.length].uhid,
  relatedBillId: bills[i % bills.length].billId,
  relatedClaimId: i % 3 === 0 ? tpaClaims[i % tpaClaims.length].claimId : null,
  timestamp: isoNow(i * 60),
  isRead: i % 4 === 0,
  actionRequired: i % 2 === 0,
}));

const auditLog = Array.from({ length: 40 }, (_, i) => ({
  auditId: `AUD-${pad(i + 1, 4)}`,
  action: pick(["Bill Created", "Bill Finalized", "Payment Collected", "Refund Approved", "Credit Note Applied", "Claim Submitted", "Day Closed"]),
  entityType: pick(["Bill", "Receipt", "Refund", "CreditNote", "Claim"]),
  entityId: bills[i % bills.length].billId,
  uhid: patients[i % patients.length].uhid,
  performedBy: pick(staff),
  performedAt: isoNow(i * 45),
  details: "Action recorded in audit trail",
  ipAddress: "192.168.1.100",
}));

const dayClose = {
  currentDate: today,
  status: "Open",
  openedAt: `${today}T08:00:00.000Z`,
  openedBy: "Billing Manager",
  closedAt: null,
  closedBy: null,
  totalCollected: collectionSummary[collectionSummary.length - 1].totalCollected,
  totalBills: collectionSummary[collectionSummary.length - 1].billsGenerated,
  variance: 0,
  notes: "",
  history: Array.from({ length: 7 }, (_, i) => ({
    date: addDays(today, -7 + i),
    status: i < 6 ? "Closed" : "Open",
    closedBy: "Billing Manager",
    closedAt: `${addDays(today, -7 + i)}T22:00:00.000Z`,
    totalCollected: collectionSummary[i]?.totalCollected ?? 0,
  })),
};

const writeOffs = Array.from({ length: 10 }, (_, i) => {
  const bill = bills[i + 10];
  const status = ["Requested", "Approved", "Rejected"][i % 3];
  return {
    writeOffId: `WO-2026-${pad(i + 1)}`,
    billId: bill.billId,
    uhid: bill.uhid,
    patientName: bill.patientName,
    amount: rand(1000, 20000),
    reason: pick(["Bad debt", "Charity case", "Management decision", "Insurance shortfall"]),
    requestedBy: pick(staff),
    requestedAt: isoNow(i * 150),
    approvedBy: status === "Approved" ? "Billing Manager" : null,
    approvedAt: status === "Approved" ? isoNow(i * 75) : null,
    status,
    rejectionReason: status === "Rejected" ? "Insufficient justification" : null,
    notes: "",
  };
});

const files = {
  hospitalInfo,
  services,
  packages,
  bills,
  receipts,
  advances,
  tpaPreAuths,
  tpaClaims,
  refunds,
  creditNotes,
  corporateClients,
  corporateInvoices,
  gstSummary,
  collectionSummary,
  outstandingAging,
  alerts,
  auditLog,
  dayClose,
  writeOffs,
};

Object.entries(files).forEach(([name, data]) => {
  fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify(data, null, 2));
  console.log(`Wrote ${name}.json (${Array.isArray(data) ? data.length : 1} records)`);
});
