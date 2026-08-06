const fs = require("fs");
const path = require("path");

const dir = __dirname;
const wards = JSON.parse(fs.readFileSync(path.join(dir, "..", "admin", "wards.json"), "utf8"));
const beds = JSON.parse(fs.readFileSync(path.join(dir, "..", "ipd", "beds.json"), "utf8"));

const fmt = (d) => d.toISOString().slice(0, 10);
const today = new Date();
const addDays = (n) => fmt(new Date(today.getTime() + n * 86400000));

const vendors = [
  { vendorId: "VND-001", name: "Siemens Healthineers AMC", contractExpiry: addDays(45), slaHours: 24, contactPerson: "Ravi Kumar", contactPhone: "+91 98765 43210", assetCount: 8 },
  { vendorId: "VND-002", name: "Philips Biomedical Services", contractExpiry: addDays(120), slaHours: 48, contactPerson: "Anita Shah", contactPhone: "+91 98765 43211", assetCount: 5 },
  { vendorId: "VND-003", name: "Blue Star HVAC AMC", contractExpiry: addDays(-5), slaHours: 72, contactPerson: "Suresh Iyer", contactPhone: "+91 98765 43212", assetCount: 12 },
  { vendorId: "VND-004", name: "GE Radiation Services", contractExpiry: addDays(200), slaHours: 24, contactPerson: "Dr. Mehta", contactPhone: "+91 98765 43213", assetCount: 3 },
];

const assetNames = [
  ["MRI Scanner 1.5T", "Biomedical", "Radiology Block", true],
  ["CT Scanner 128-slice", "Biomedical", "Radiology Block", true],
  ["Ventilator ICU-01", "Biomedical", "ICU", false],
  ["Patient Monitor Ward-A", "Biomedical", "General Ward A", false],
  ["Defibrillator ER", "Biomedical", "ER", false],
  ["X-Ray Machine", "Radiation", "Radiology", true],
  ["C-Arm OT-1", "Radiation", "OT Complex", true],
  ["Central AC Plant", "Equipment", "Basement Plant", false],
  ["Diesel Generator 500kVA", "Equipment", "Power House", false],
  ["Oxygen Manifold", "Equipment", "Oxygen Plant", false],
  ["Ambulance A-01", "Vehicle", "Ambulance Bay", false],
  ["Housekeeping Trolley", "Furniture", "HK Store", false],
  ["Nurse Station Desk", "Furniture", "Ward B", false],
  ["Linac Simulator", "Radiation", "Radiation Oncology", true],
  ["Dialysis Machine", "Biomedical", "Nephrology", false],
];

const assets = assetNames.map(([name, cat, loc, rad], i) => ({
  assetId: `AST-${String(i + 1).padStart(4, "0")}`,
  name,
  category: cat,
  location: loc,
  serialNo: `SN-${2020 + (i % 5)}-${String(1000 + i)}`,
  amcVendorId: i < 10 ? vendors[i % vendors.length].vendorId : null,
  status: i === 6 ? "Breakdown" : i === 8 ? "Under Maintenance" : "Active",
  purchaseDate: `202${i % 4}-0${(i % 9) + 1}-15`,
  isRadiationEquipment: rad,
}));

const ppmEvents = assets.slice(0, 15).map((a, i) => ({
  ppmId: `PPM-${String(i + 1).padStart(3, "0")}`,
  assetId: a.assetId,
  assetName: a.name,
  assetType: a.category,
  scheduledDate: addDays(i * 3 - 10),
  assignedTo: "Facility Engineer",
  status: i < 2 ? "Overdue" : i < 5 ? "Due" : i < 8 ? "Scheduled" : "Completed",
  workOrderId: i === 2 ? "WO-003" : null,
}));

const breakdowns = [
  { requestId: "BR-001", assetId: "AST-0007", assetName: "Central AC Plant", urgency: "High", description: "Compressor failure — ward cooling affected", photoNote: "photo-ac-compressor.jpg", reportedBy: "Ward In-charge", reportedOn: addDays(-1), status: "WO Created", workOrderId: "WO-001" },
  { requestId: "BR-002", assetId: "AST-0003", assetName: "Ventilator ICU-01", urgency: "Critical", description: "Alarm not silencing", photoNote: "", reportedBy: "ICU Nurse", reportedOn: fmt(today), status: "Open", workOrderId: null },
];

const workOrders = [
  { woId: "WO-001", source: "Breakdown", sourceRef: "BR-001", assetId: "AST-0007", assetName: "Central AC Plant", assignee: "Facility Engineer", status: "In Progress", description: "Compressor failure", partsUsed: ["Compressor belt", "Refrigerant R22"], progressNotes: "Parts ordered", createdOn: addDays(-1), closedOn: null },
  { woId: "WO-002", source: "PPM", sourceRef: "PPM-005", assetId: "AST-0005", assetName: "Defibrillator ER", assignee: "Biomedical Engineer", status: "Open", description: "Quarterly PPM", partsUsed: [], progressNotes: "", createdOn: fmt(today), closedOn: null },
  { woId: "WO-003", source: "PPM", sourceRef: "PPM-003", assetId: "AST-0003", assetName: "Ventilator ICU-01", assignee: "Biomedical Engineer", status: "Closed", description: "Annual service", partsUsed: ["Filter kit"], progressNotes: "Completed", createdOn: addDays(-14), closedOn: addDays(-10) },
];

const calibrations = assets.filter((a) => a.category === "Biomedical" || a.category === "Radiation").slice(0, 8).map((a, i) => ({
  recordId: `CAL-${String(i + 1).padStart(3, "0")}`,
  assetId: a.assetId,
  assetName: a.name,
  lastCalibration: addDays(-90 - i * 10),
  nextCalibration: addDays(30 - i * 5),
  standard: "NABL traceable",
  certificateRef: `CERT-CAL-2026-${String(i + 1).padStart(3, "0")}`,
  calibratedBy: "Biomedical Engineer",
}));

const aerbLicences = assets.filter((a) => a.isRadiationEquipment).map((a, i) => ({
  licenceId: `AERB-${String(i + 1).padStart(3, "0")}`,
  equipmentId: a.assetId,
  equipmentName: a.name,
  licenceNo: `AERB/MH/2024/${String(100 + i)}`,
  expiryDate: addDays(i === 0 ? 20 : i === 1 ? -10 : 180),
  status: i === 0 ? "Expiring Soon" : i === 1 ? "Expired" : "Valid",
  location: a.location,
}));

const hkWards = wards.slice(0, 8).map((w) => w.wardName);
const shifts = ["Morning", "Afternoon", "Night"];
const hkSlots = [];
let slotIdx = 0;
hkWards.forEach((ward) => {
  shifts.forEach((shift, si) => {
    slotIdx += 1;
    hkSlots.push({
      slotId: `HK-${String(slotIdx).padStart(3, "0")}`,
      ward,
      shift,
      cleaningType: si === 0 ? "Routine" : si === 1 ? "Terminal" : "Isolation",
      assignedStaff: "HK Team " + ((slotIdx % 3) + 1),
      status: slotIdx % 5 === 0 ? "Pending" : slotIdx % 7 === 0 ? "In Progress" : "Done",
      scheduledDate: fmt(today),
    });
  });
});

const linenTxns = hkWards.slice(0, 5).map((ward, i) => ({
  txnId: `LIN-${String(i + 1).padStart(3, "0")}`,
  ward,
  date: fmt(today),
  issued: 120 + i * 10,
  returned: 110 + i * 8,
  condemned: i % 2,
  recordedBy: "Laundry Manager",
}));

const fireChecks = [{
  checkId: "FIRE-001",
  month: today.toISOString().slice(0, 7),
  inspectedBy: "Safety Officer",
  items: [
    { zone: "Ground Floor", item: "Fire extinguishers", result: "Pass", notes: "" },
    { zone: "Ground Floor", item: "Sprinkler heads", result: "Pass", notes: "" },
    { zone: "Ground Floor", item: "Exit lights", result: "Fail", notes: "ER exit sign dim" },
    { zone: "ICU Floor", item: "Fire extinguishers", result: "Pass", notes: "" },
    { zone: "ICU Floor", item: "Sprinkler heads", result: "Pass", notes: "" },
    { zone: "ICU Floor", item: "Exit lights", result: "Pass", notes: "" },
  ],
  compliancePercent: 83,
}];

const utilities = [
  { readingId: "UTL-001", utility: "Electricity", month: today.toISOString().slice(0, 7), consumption: 185000, unit: "kWh", target: 200000, costInr: 1480000 },
  { readingId: "UTL-002", utility: "Water", month: today.toISOString().slice(0, 7), consumption: 12500, unit: "kL", target: 14000, costInr: 87500 },
  { readingId: "UTL-003", utility: "Diesel", month: today.toISOString().slice(0, 7), consumption: 3200, unit: "L", target: 3500, costInr: 288000 },
  { readingId: "UTL-004", utility: "Oxygen", month: today.toISOString().slice(0, 7), consumption: 8900, unit: "m³", target: 10000, costInr: 445000 },
];

const bedByWard = {};
beds.forEach((b) => {
  const w = b.wardName;
  if (!bedByWard[w]) bedByWard[w] = { total: 0, occupied: 0 };
  bedByWard[w].total += 1;
  if (b.status === "Occupied") bedByWard[w].occupied += 1;
});

const spaceUnits = wards.slice(0, 12).map((w) => ({
  unitId: w.wardId,
  floor: w.floorNumber,
  wing: w.wingName,
  name: w.wardName,
  capacity: w.totalBeds,
  occupied: w.occupiedBeds,
  unitType: w.wardType,
}));

const files = {
  assets, vendors, ppmEvents, breakdowns, workOrders, calibrations,
  aerbLicences, hkSlots, linenTxns, fireChecks, utilities, spaceUnits,
};

for (const [name, data] of Object.entries(files)) {
  fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify(data, null, 2));
  console.log(`Wrote ${name}.json (${Array.isArray(data) ? data.length : 1} records)`);
}
