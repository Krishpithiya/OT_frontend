const pptxgen = require("pptxgenjs");

const pptx = new pptxgen();

pptx.layout = "LAYOUT_16x9";
pptx.author = "Antigravity AI";
pptx.company = "Hygo OT Systems";
pptx.title = "Hygo OT Module - Clinical Verification Deck for Doctors";

// Color Palette
const COLOR_PRIMARY = "0E3293";   // Deep Blue
const COLOR_SECONDARY = "059669"; // Emerald Green
const COLOR_ACCENT = "D97706";    // Amber
const COLOR_RED = "DC2626";       // Crimson Red
const COLOR_BG_LIGHT = "F8FAFC";  // Slate Light
const COLOR_CARD_BG = "FFFFFF";   // White
const COLOR_TEXT_DARK = "0F172A"; // Dark Slate Text
const COLOR_MUTED = "475569";     // Slate Muted

// Helper function to add standard slide header
function addSlideHeader(slide, title, subtitle) {
  slide.addText(title, {
    x: 0.6, y: 0.4, w: 12.0, h: 0.5,
    fontSize: 22, bold: true, color: COLOR_PRIMARY, fontFace: "Arial"
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.6, y: 0.9, w: 12.0, h: 0.35,
      fontSize: 13, color: COLOR_MUTED, fontFace: "Arial"
    });
  }
}

// Helper function to add two detail boxes (Left: Why Important, Right: What Shown)
function addClinicalDetailBoxes(slide, whyImportantText, whatShownText, statusBadge = "STATUS: COMPLETED & LIVE") {
  // Status Badge
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 10.2, y: 0.4, w: 2.5, h: 0.4,
    fill: { color: statusBadge.includes("COMPLETED") ? "F0FDF4" : "FFFBEB" },
    line: { color: statusBadge.includes("COMPLETED") ? COLOR_SECONDARY : COLOR_ACCENT, width: 1.5 }
  });
  slide.addText(statusBadge, {
    x: 10.2, y: 0.4, w: 2.5, h: 0.4,
    fontSize: 9, bold: true, align: "center",
    color: statusBadge.includes("COMPLETED") ? COLOR_SECONDARY : COLOR_ACCENT, fontFace: "Arial"
  });

  // Left Box: Clinical Importance & Medical Purpose
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0.6, y: 1.45, w: 5.8, h: 5.2,
    fill: { color: "EFF6FF" }, line: { color: COLOR_PRIMARY, width: 1.5 }
  });
  slide.addText("🩺 CLINICAL IMPORTANCE & PURPOSE", {
    x: 0.8, y: 1.65, w: 5.4, h: 0.35,
    fontSize: 14, bold: true, color: COLOR_PRIMARY, fontFace: "Arial"
  });
  slide.addText(whyImportantText, {
    x: 0.8, y: 2.1, w: 5.4, h: 4.35,
    fontSize: 12, color: COLOR_TEXT_DARK, fontFace: "Arial", lineSpacing: 18
  });

  // Right Box: Data Elements Captured & Shown
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 6.8, y: 1.45, w: 5.8, h: 5.2,
    fill: { color: "F8FAFC" }, line: { color: "CBD5E1", width: 1.5 }
  });
  slide.addText("📋 KEY DATA ELEMENTS SHOWN & CAPTURED", {
    x: 7.0, y: 1.65, w: 5.4, h: 0.35,
    fontSize: 14, bold: true, color: COLOR_TEXT_DARK, fontFace: "Arial"
  });
  slide.addText(whatShownText, {
    x: 7.0, y: 2.1, w: 5.4, h: 4.35,
    fontSize: 12, color: COLOR_TEXT_DARK, fontFace: "Arial", lineSpacing: 18
  });
}


// ════════════════════════════════════════════════════════════════════
// SLIDE 1: Title Slide
// ════════════════════════════════════════════════════════════════════
const slide1 = pptx.addSlide();
slide1.background = { color: COLOR_PRIMARY };

slide1.addText("Hygo OT Management System", {
  x: 0.8, y: 1.6, w: 11.5, h: 0.9,
  fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial"
});
slide1.addText("Clinical Feature Specification & Verification Deck", {
  x: 0.8, y: 2.5, w: 11.5, h: 0.6,
  fontSize: 22, color: "E2E8F0", fontFace: "Arial"
});
slide1.addText("Comprehensive Screen-by-Screen Medical Rationale & Workflow Guide", {
  x: 0.8, y: 3.2, w: 11.5, h: 0.5,
  fontSize: 15, color: "94A3B8", fontFace: "Arial"
});

slide1.addShape(pptx.shapes.RECTANGLE, {
  x: 0.8, y: 4.2, w: 11.5, h: 0.05, fill: { color: "3B82F6" }
});

slide1.addText("Target Audience: Chief Medical Officer, Head of Surgery, Chief of Anaesthesia, OT Nursing In-Charge", {
  x: 0.8, y: 5.0, w: 11.5, h: 0.4,
  fontSize: 13, bold: true, color: "F1F5F9", fontFace: "Arial"
});
slide1.addText("NABH / JCI Perioperative Safety Compliant  |  July 2026 Audit Edition", {
  x: 0.8, y: 6.2, w: 11.5, h: 0.4,
  fontSize: 13, color: "CBD5E1", fontFace: "Arial"
});


// ════════════════════════════════════════════════════════════════════
// SLIDE 2: Clinical Governance Overview
// ════════════════════════════════════════════════════════════════════
const slide2 = pptx.addSlide();
addSlideHeader(slide2, "Clinical Governance & Perioperative Architecture", "Aligned with WHO Guidelines for Safe Surgery & NABH/JCI Standards");

// 4 Pathway Cards
const pathways = [
  { title: "1. PRE-OPERATIVE", desc: "Patient identification, consent verification, PAC clearance, NPO compliance, blood product reservation, surgical site marking.", color: "3B82F6" },
  { title: "2. INTRA-OPERATIVE", desc: "WHO 3-Stage Safety Checklists, Scrub/Circulating counts, Instrument tray scanning, Anaesthesia charting, Operative note dictation.", color: "059669" },
  { title: "3. POST-OPERATIVE", desc: "Post-op physician orders (diet/meds/activity), specimen chain-of-custody, PACU Aldrete scoring, serial vitals monitoring.", color: "D97706" },
  { title: "4. CLOSURE & SAFETY", desc: "Incident reporting (CAPA), root cause delay analysis, OT charge auto-capture, immutable legal audit logging (actorRole).", color: "7C3AED" }
];

pathways.forEach((p, idx) => {
  slide2.addShape(pptx.shapes.RECTANGLE, {
    x: 0.6 + idx * 3.05, y: 1.5, w: 2.9, h: 5.0,
    fill: { color: COLOR_BG_LIGHT }, line: { color: p.color, width: 2 }
  });
  slide2.addText(p.title, {
    x: 0.75 + idx * 3.05, y: 1.8, w: 2.6, h: 0.4,
    fontSize: 13, bold: true, color: p.color, fontFace: "Arial"
  });
  slide2.addText(p.desc, {
    x: 0.75 + idx * 3.05, y: 2.4, w: 2.6, h: 3.8,
    fontSize: 12, color: COLOR_TEXT_DARK, fontFace: "Arial", lineSpacing: 18
  });
});


// ════════════════════════════════════════════════════════════════════
// SLIDE 3: Screen 1 — Today's Cases & Command Board
// ════════════════════════════════════════════════════════════════════
const slide3 = pptx.addSlide();
addSlideHeader(slide3, "Screen 1: Today's Cases & Command Board", "Routes: /ot/cases & /ot/schedule-board");

addClinicalDetailBoxes(slide3,
  [
    { text: "• Why This Screen Exists:\n", options: { bold: true } },
    { text: "Serves as the central OT Control Tower for real-time patient traffic management. Eliminates verbal miscommunications between ward nurses, OT coordinators, and surgical teams.\n\n" },
    { text: "• Clinical Importance:\n", options: { bold: true } },
    { text: "Prevents room collision and delay cascades. Allows instant identification of Emergency STAT cases requiring immediate OT room pre-emption.\n\n" },
    { text: "• Medical Workflow Role:\n", options: { bold: true } },
    { text: "Used by OT Coordinators, Surgeons, and Anaesthetists to monitor live patient stage (Prep → In OT → Closing → PACU)." }
  ],
  [
    { text: "• Patient Demographics: ", options: { bold: true } },
    { text: "Patient Name, UHID, Age, Gender, Blood Group.\n\n" },
    { text: "• Surgical Details: ", options: { bold: true } },
    { text: "Surgery Name, Specialty, Category (Elective / Urgent / Emergency STAT), Surgery Type (Major/Minor/Lap/Robotic).\n\n" },
    { text: "• Assigned Personnel: ", options: { bold: true } },
    { text: "Primary Surgeon, Anaesthetist, Scrub Nurse, Circulating Nurse.\n\n" },
    { text: "• Real-Time Status Badges: ", options: { bold: true } },
    { text: "Scheduled, Prep in Progress, In OT, Closing, In Recovery, Completed, Delayed." }
  ]
);


// ════════════════════════════════════════════════════════════════════
// SLIDE 4: Screen 2 — Case Chart Hub
// ════════════════════════════════════════════════════════════════════
const slide4 = pptx.addSlide();
addSlideHeader(slide4, "Screen 2: Case Chart Hub (Perioperative Patient Record)", "Route: /ot/cases/:caseId");

addClinicalDetailBoxes(slide4,
  [
    { text: "• Why This Screen Exists:\n", options: { bold: true } },
    { text: "Provides a single, unified digital chart for the entire surgical episode, replacing fragmented paper files.\n\n" },
    { text: "• Clinical Importance:\n", options: { bold: true } },
    { text: "Guides the clinical team sequentially through 23 perioperative safety steps (Pre-op → WHO → Intra-op → Recovery → Closure). Ensures no mandatory clinical check is skipped.\n\n" },
    { text: "• Medical Workflow Role:\n", options: { bold: true } },
    { text: "Central workspace for Surgeons, Anaesthetists, and OT Nurses during a live surgical case." }
  ],
  [
    { text: "• Patient Hero Bar: ", options: { bold: true } },
    { text: "UHID, Diagnosis, Laterality (Left/Right/Bilateral), Allergy alerts, Blood Group, Room Name.\n\n" },
    { text: "• Interactive Phase Rail: ", options: { bold: true } },
    { text: "Pre-op ➔ Sign In ➔ Time Out ➔ Surgery ➔ Sign Out ➔ Recovery ➔ Completed.\n\n" },
    { text: "• Auto-Advancing Accordion: ", options: { bold: true } },
    { text: "Expands the active pending clinical widget automatically as each milestone completes." }
  ]
);


// ════════════════════════════════════════════════════════════════════
// SLIDE 5: Screen 3 — Surgery Requests & OT Scheduling
// ════════════════════════════════════════════════════════════════════
const slide5 = pptx.addSlide();
addSlideHeader(slide5, "Screen 3: Surgery Requests & Scheduling", "Routes: /ot/requests & /ot/scheduling");

addClinicalDetailBoxes(slide5,
  [
    { text: "• Why This Screen Exists:\n", options: { bold: true } },
    { text: "Streamlines surgical booking from OPD/IPD/Emergency encounters directly into the master OT schedule.\n\n" },
    { text: "• Clinical Importance:\n", options: { bold: true } },
    { text: "Identifies special surgical needs early (ICU bed reservation, C-Arm X-ray, Laparoscopic tower, Blood products). Automatic conflict-checking prevents double-booking of surgeons or OT rooms.\n\n" },
    { text: "• Medical Workflow Role:\n", options: { bold: true } },
    { text: "Used by Attending Surgeons to request OT time and OT Coordinators to confirm room bookings." }
  ],
  [
    { text: "• Clinical Booking Parameters: ", options: { bold: true } },
    { text: "Admitting Diagnosis, Planned Procedure Name & ICD Code, Surgical Specialty.\n\n" },
    { text: "• Resource Requirements: ", options: { bold: true } },
    { text: "Implant anticipated (Y/N), ICU post-op requirement (Y/N), Blood requirement (Units of PCV/FFP).\n\n" },
    { text: "• Conflict Engine: ", options: { bold: true } },
    { text: "Real-time room occupancy and surgeon availability validation." }
  ]
);


// ════════════════════════════════════════════════════════════════════
// SLIDE 6: Screen 4 — Pre-Op Readiness & Staff Assignment
// ════════════════════════════════════════════════════════════════════
const slide6 = pptx.addSlide();
addSlideHeader(slide6, "Screen 4: Pre-Op Readiness & Staff Assignment", "Routes: /ot/readiness & /ot/staff");

addClinicalDetailBoxes(slide6,
  [
    { text: "• Why This Screen Exists:\n", options: { bold: true } },
    { text: "Ensures complete pre-operative preparation and clear team accountability before the patient enters the surgical suite.\n\n" },
    { text: "• Clinical Importance:\n", options: { bold: true } },
    { text: "Prevents 'first-case' morning delays caused by missing lab results or pending clearances. Establishes legal duty rosters for scrub/circulating nurses per OT room per shift.\n\n" },
    { text: "• Medical Workflow Role:\n", options: { bold: true } },
    { text: "Reviewed by OT In-Charge Nurses and Coordinators before sending for patient transport." }
  ],
  [
    { text: "• Readiness Checklist Grid: ", options: { bold: true } },
    { text: "NPO Status confirmed, Consent Signed, Anaesthesia Clearance Given, Imaging Ready, Pre-Op Medication Given.\n\n" },
    { text: "• Blockers Dashboard: ", options: { bold: true } },
    { text: "Red highlight for any hard clinical blocker preventing OT entry.\n\n" },
    { text: "• Shift Roster: ", options: { bold: true } },
    { text: "Duty assignment of Surgeons, Anaesthetists, Scrub Nurses, and Circulating Nurses across Morning/Afternoon/Night shifts." }
  ]
);


// ════════════════════════════════════════════════════════════════════
// SLIDE 7: Screen 5 — Informed Consent Management
// ════════════════════════════════════════════════════════════════════
const slide7 = pptx.addSlide();
addSlideHeader(slide7, "Screen 5: Informed Consent Management", "Route: /ot/consent (Case Chart Hub)");

addClinicalDetailBoxes(slide7,
  [
    { text: "• Why This Screen Exists:\n", options: { bold: true } },
    { text: "Captures legally binding patient consent for surgical, anaesthesia, and blood transfusion procedures.\n\n" },
    { text: "• Clinical Importance:\n", options: { bold: true } },
    { text: "Protects against medicolegal liability for unauthorized surgery. Enforces patient communication of surgical risks. In life-threatening emergencies, requires explicit documented Emergency Bypass justification.\n\n" },
    { text: "• Medical Workflow Role:\n", options: { bold: true } },
    { text: "Executed by Operating Surgeon and Anaesthetist during pre-op explanation." }
  ],
  [
    { text: "• Consent Types: ", options: { bold: true } },
    { text: "Surgical Consent, Anaesthesia Consent, High-Risk Consent, Blood Transfusion Consent.\n\n" },
    { text: "• Signatory Metadata: ", options: { bold: true } },
    { text: "Signed By (Patient / Guardian), Witness Name, Doctor Name, Exact Timestamp, Digital Signature / Document URL.\n\n" },
    { text: "• Emergency Override: ", options: { bold: true } },
    { text: "Emergency bypass checkbox + Mandatory written clinical justification for unconscious/unaccompanied patients." }
  ]
);


// ════════════════════════════════════════════════════════════════════
// SLIDE 8: Screen 6 — WHO Surgical Safety Checklist
// ════════════════════════════════════════════════════════════════════
const slide8 = pptx.addSlide();
addSlideHeader(slide8, "Screen 6: WHO Surgical Safety Checklist (3-Stage)", "Route: /ot/who-checklist (Case Chart Hub)");

addClinicalDetailBoxes(slide8,
  [
    { text: "• Why This Screen Exists:\n", options: { bold: true } },
    { text: "Mandatory WHO/NABH safety protocol designed to eliminate wrong-site, wrong-patient, and wrong-procedure surgical errors.\n\n" },
    { text: "• Clinical Importance:\n", options: { bold: true } },
    { text: "Enforces a mandatory 'pause' at 3 critical moments:\n" +
      "  1. Sign In (Before Anaesthesia Induction)\n" +
      "  2. Time Out (Surgeon-Led Before Skin Incision)\n" +
      "  3. Sign Out (Before Patient Leaves OT Suite)\n\n" },
    { text: "• Medical Workflow Role:\n", options: { bold: true } },
    { text: "Led by Surgeon, Anaesthetist, and Scrub/Circulating Nurses jointly." }
  ],
  [
    { text: "• Sign In Checkpoints: ", options: { bold: true } },
    { text: "Identity, site marking, consent, pulse oximeter, allergy, difficult airway risk, blood loss risk (>500ml).\n\n" },
    { text: "• Time Out Checkpoints: ", options: { bold: true } },
    { text: "Team introductions, verbal confirmation of procedure, antibiotic window (<60 min), critical steps, imaging.\n\n" },
    { text: "• Sign Out Checkpoints: ", options: { bold: true } },
    { text: "Procedure recorded, count verification, specimen labeling, equipment issues, recovery concerns." }
  ]
);


// ════════════════════════════════════════════════════════════════════
// SLIDE 9: Screen 7 — Surgeon Workspace & "My Cases Today"
// ════════════════════════════════════════════════════════════════════
const slide9 = pptx.addSlide();
addSlideHeader(slide9, "Screen 7: Surgeon Workspace & 'My Cases Today'", "Route: /ot/cases (Filtered by Surgeon Role)");

addClinicalDetailBoxes(slide9,
  [
    { text: "• Why This Screen Exists:\n", options: { bold: true } },
    { text: "Dedicated clinical workstation tailored exclusively for Operating Surgeons, filtering out administrative noise.\n\n" },
    { text: "• Clinical Importance:\n", options: { bold: true } },
    { text: "Protects patient data privacy by showing surgeons only their assigned operating schedule. Highlights pending consent forms and unsigned draft operative notes requiring surgeon action.\n\n" },
    { text: "• Medical Workflow Role:\n", options: { bold: true } },
    { text: "Primary landing screen for Surgeons on morning OT arrival." }
  ],
  [
    { text: "• Surgeon-Filtered Queue: ", options: { bold: true } },
    { text: "Automatically isolates cases matching primarySurgeonName.\n\n" },
    { text: "• Clinical KPI Strip: ", options: { bold: true } },
    { text: "My Cases Count, Consent Pending Count, In OT Count, Completed Count.\n\n" },
    { text: "• Surgeon Navigation Sidebar: ", options: { bold: true } },
    { text: "Streamlined navigation containing only My Cases Today and Command Board." }
  ]
);


// ════════════════════════════════════════════════════════════════════
// SLIDE 10: Screen 8 — Operative Notes & AI Dictation
// ════════════════════════════════════════════════════════════════════
const slide10 = pptx.addSlide();
addSlideHeader(slide10, "Screen 8: Operative Notes & AI Dictation", "Route: /ot/operative-notes (Case Chart Hub)");

addClinicalDetailBoxes(slide10,
  [
    { text: "• Why This Screen Exists:\n", options: { bold: true } },
    { text: "Captures the official, legally binding surgical report detailing the procedure, findings, and technique.\n\n" },
    { text: "• Clinical Importance:\n", options: { bold: true } },
    { text: "Essential for post-operative care continuity and hospital discharge summaries. Features AI voice/text dictation to draft structured notes instantly while memory is fresh. Includes mandatory 'Finalize & Sign' workflow.\n\n" },
    { text: "• Medical Workflow Role:\n", options: { bold: true } },
    { text: "Authored and digitally signed exclusively by Operating Surgeon." }
  ],
  [
    { text: "• Structured Sections: ", options: { bold: true } },
    { text: "Pre/Post-Op Diagnosis, Procedure Performed, Indication, Surgical Findings, Technique Narrative, Anesthesia Type, Estimated Blood Loss (EBL), Specimens, Implants, Drains, Closure, Disposition.\n\n" },
    { text: "• Input Modes: ", options: { bold: true } },
    { text: "AI Voice Dictation, Surgical Template Select (Lap Chole, Appendectomy, TKR, etc.), Manual Text Entry.\n\n" },
    { text: "• Finalization & Audit: ", options: { bold: true } },
    { text: "Draft vs Finalized state, version history, surgeon signature timestamp." }
  ]
);


// ════════════════════════════════════════════════════════════════════
// SLIDE 11: Screen 9 — Post-Op Physician Orders
// ════════════════════════════════════════════════════════════════════
const slide11 = pptx.addSlide();
addSlideHeader(slide11, "Screen 9: Post-Op Physician Orders", "Route: /ot/post-op-orders (Case Chart Hub)");

addClinicalDetailBoxes(slide11,
  [
    { text: "• Why This Screen Exists:\n", options: { bold: true } },
    { text: "Provides explicit medical and nursing instructions for the immediate post-operative period in Ward or ICU.\n\n" },
    { text: "• Clinical Importance:\n", options: { bold: true } },
    { text: "Ward nurses cannot accept a post-op patient without signed physician orders. Prevents post-operative medication errors, fluid overload, and premature patient mobilization.\n\n" },
    { text: "• Medical Workflow Role:\n", options: { bold: true } },
    { text: "Written by Surgeon or Anaesthetist post-surgery; executed by Ward/ICU Nurses." }
  ],
  [
    { text: "• Nursing Instructions: ", options: { bold: true } },
    { text: "Vitals frequency (q15m / q1h), pain score monitoring, incentive spirometry, wound care.\n\n" },
    { text: "• Diet Orders: ", options: { bold: true } },
    { text: "NPO duration, clear liquids progression, soft diet, diabetic diet restrictions.\n\n" },
    { text: "• Activity & Mobilization: ", options: { bold: true } },
    { text: "Strict bed rest, elevate foot end, mobilize with assist after 6 hours.\n\n" },
    { text: "• Post-Op Medications: ", options: { bold: true } },
    { text: "Analgesics, IV antibiotics, antiemetics, DVT prophylaxis, fluid rate." }
  ]
);


// ════════════════════════════════════════════════════════════════════
// SLIDE 12: Screen 10 — OT Charges & Billing Auto-Capture
// ════════════════════════════════════════════════════════════════════
const slide12 = pptx.addSlide();
addSlideHeader(slide12, "Screen 10: OT Charges & Billing Auto-Capture", "Route: /ot/charges (Case Chart Hub)");

addClinicalDetailBoxes(slide12,
  [
    { text: "• Why This Screen Exists:\n", options: { bold: true } },
    { text: "Automatically converts perioperative resource consumption into itemized billing charges.\n\n" },
    { text: "• Clinical Importance:\n", options: { bold: true } },
    { text: "Eliminates hospital revenue leakage by auto-calculating OT room occupancy time, equipment usage fees, surgical consumables, and high-cost implants directly from clinical documentation.\n\n" },
    { text: "• Medical Workflow Role:\n", options: { bold: true } },
    { text: "Auto-captured by system; reviewed by OT Coordinator; posted by Billing User." }
  ],
  [
    { text: "• Categorized Line Items: ", options: { bold: true } },
    { text: "Room Time Hours (based on start/end time), Surgeon Fee, Anaesthetist Fee, Equipment Usage (C-Arm, Laparoscopy), Consumable Items, Implants.\n\n" },
    { text: "• Billing Workflow States: ", options: { bold: true } },
    { text: "Draft ➔ Reviewed ➔ Posted to Hospital Billing Module.\n\n" },
    { text: "• Financial Transparency: ", options: { bold: true } },
    { text: "Itemized rates, quantity adjustments, waiver reason tracking, package billing detection." }
  ]
);


// ════════════════════════════════════════════════════════════════════
// SLIDE 13: Screen 11 — Delays, Incidents & Medico-Legal Audit
// ════════════════════════════════════════════════════════════════════
const slide13 = pptx.addSlide();
addSlideHeader(slide13, "Screen 11: Delays, Incidents & Medico-Legal Audit", "Routes: /ot/delays, /ot/incidents, & /ot/audit");

addClinicalDetailBoxes(slide13,
  [
    { text: "• Why This Screen Exists:\n", options: { bold: true } },
    { text: "Provides quality assurance (CAPA) tracking and an immutable digital audit log for hospital accreditation.\n\n" },
    { text: "• Clinical Importance:\n", options: { bold: true } },
    { text: "Enables root cause analysis for surgical delays. Tracks safety incidents (wrong site warnings, count mismatches, equipment failures). Enforces immutable actorRole tracking for legal court compliance.\n\n" },
    { text: "• Medical Workflow Role:\n", options: { bold: true } },
    { text: "Used by OT Managers, Medical Directors, and Accreditation Officers." }
  ],
  [
    { text: "• Delay Categories: ", options: { bold: true } },
    { text: "Clinical, Materials, Operational, Surgeon, Anaesthesia, Infrastructure.\n\n" },
    { text: "• Incident Severity & CAPA: ", options: { bold: true } },
    { text: "Severity (Critical / High / Medium / Low), Blocks Case Closure flag, CAPA Task ID assignment.\n\n" },
    { text: "• Medico-Legal Audit Log: ", options: { bold: true } },
    { text: "Chronological event history tagged with actorRole (Surgeon, Anaesthetist, Nurse, Coordinator), before/after JSON states." }
  ]
);


// ════════════════════════════════════════════════════════════════════
// SLIDE 14: Screen 12 — OT Analytics & Utilization Report
// ════════════════════════════════════════════════════════════════════
const slide14 = pptx.addSlide();
addSlideHeader(slide14, "Screen 12: OT Analytics & Utilization Report", "Routes: /ot/analytics & /ot/reports/utilization");

addClinicalDetailBoxes(slide14,
  [
    { text: "• Why This Screen Exists:\n", options: { bold: true } },
    { text: "Delivers executive-level intelligence on surgical volume, room efficiency, and financial throughput.\n\n" },
    { text: "• Clinical Importance:\n", options: { bold: true } },
    { text: "Helps hospital leadership optimize block time allocations, identify underutilized operating rooms, reduce average room turnaround minutes, and improve surgical capacity.\n\n" },
    { text: "• Medical Workflow Role:\n", options: { bold: true } },
    { text: "Reviewed by Chief Medical Officer, HOD Surgery, and Hospital Administrators." }
  ],
  [
    { text: "• Executive KPI Metrics: ", options: { bold: true } },
    { text: "Overall OT Utilization %, Room-by-Room Occupancy %, First Case On-Time Start %, Avg Turnaround Mins, Cancellation Rate %.\n\n" },
    { text: "• Specialty & Surgeon Volume: ", options: { bold: true } },
    { text: "Case distribution breakdown by General Surgery, Ortho, Neuro, Urology, Gynae.\n\n" },
    { text: "• Export Capabilities: ", options: { bold: true } },
    { text: "One-click CSV download and paper/PDF print layout for clinical board meetings." }
  ]
);


// ════════════════════════════════════════════════════════════════════
// SLIDE 15: Remaining Scope — Anaesthetist Workspace (Phase 3)
// ════════════════════════════════════════════════════════════════════
const slide15 = pptx.addSlide();
addSlideHeader(slide15, "Remaining Work: Anaesthetist Workspace (Phase 3)", "Target Routes: /ot/anaesthesia-assessment & /ot/anaesthesia");

addClinicalDetailBoxes(slide15,
  [
    { text: "• Medical Rationale & Workflow:\n", options: { bold: true } },
    { text: "The Anaesthetist is responsible for patient airway safety, physiological stability, and pain management during surgery.\n\n" },
    { text: "• Clinical Scope to Verify with Doctor:\n", options: { bold: true } },
    { text: "1. Pre-Op PAC Assessment:\n" +
      "   • ASA Physical Status Grading (ASA I to V, E)\n" +
      "   • Mallampati Airway Assessment (Class I - IV)\n" +
      "   • Anaesthesia Clearance (Cleared / Conditional / Not Fit)\n\n" +
      "2. Intra-Op Anaesthesia Record:\n" +
      "   • Airway Device (ETT size, LMA, Cormack-Lehane)\n" +
      "   • Drug Log (Propofol, Fentanyl, Rocuronium, Sevoflurane)\n" +
      "   • Serial Vitals Charting (BP sys/dia, HR, SpO2, EtCO2 graph)\n" +
      "   • Fluid Balance (crystalloids, blood loss, urine output)" }
  ],
  [
    { text: "• Key Anaesthesia Data Fields:\n", options: { bold: true } },
    { text: "ASA Grade (1-5), NPO Fasting hours, Airway class, Antibiotic administration timestamp, Induction agent doses, Inhalational gas concentrations, Total IV fluids (ml), Blood loss (ml), Urine output (ml), Emergence notes, PACU handover instructions.\n\n" },
    { text: "• Current System Status:\n", options: { bold: true } },
    { text: "Frontend UI components (AnaesthesiaAssessmentView & AnaesthesiaRecordView) exist! Needs backend models and live MongoDB API wiring." }
  ],
  "STATUS: PENDING DOCTOR VERIFICATION (PHASE 3)"
);


// ════════════════════════════════════════════════════════════════════
// SLIDE 16: Remaining Scope — OT Nurse & PACU Workspaces (Phases 4 & 5)
// ════════════════════════════════════════════════════════════════════
const slide16 = pptx.addSlide();
addSlideHeader(slide16, "Remaining Work: OT Nurse & PACU Recovery (Phases 4 & 5)", "Target Routes: /ot/counts, /ot/recovery, & /ot/transfer");

addClinicalDetailBoxes(slide16,
  [
    { text: "• Medical Rationale & Workflow:\n", options: { bold: true } },
    { text: "Focuses on intra-operative surgical count reconciliation and post-anaesthesia recovery scoring before ward discharge.\n\n" },
    { text: "• Clinical Scope to Verify with Doctor:\n", options: { bold: true } },
    { text: "1. Instrument / Sponge / Needle Counts:\n" +
      "   • Initial, additional, and closing counts\n" +
      "   • Count Mismatch warning BLOCKS case closure until cavity verified or manager overrides\n\n" +
      "2. Specimen & Implant Traceability:\n" +
      "   • Container labeling, pathology dispatch, implant UDI/batch logging\n\n" +
      "3. PACU Aldrete Recovery Scoring:\n" +
      "   • Activity, Respiration, Circulation, Consciousness, O2 Sat (0-10 score)\n" +
      "   • Score >= 9 required for transfer to Ward/ICU" }
  ],
  [
    { text: "• Key Nursing & Recovery Data Fields:\n", options: { bold: true } },
    { text: "Sponges/Instruments/Needles count status (Balanced / Mismatch), Override reason, Specimen label & container type, Pathology dispatch timestamp, Implant UDI & batch number, Serial Aldrete score, NRS Pain score (0-10), Nausea/Vomiting flag, Drain output (ml), Transfer destination (Ward/ICU/HDU).\n\n" },
    { text: "• Current System Status:\n", options: { bold: true } },
    { text: "Frontend UIs (CountReconciliationView, SpecimenView, RecoveryView, TransferView) exist! Needs backend models and MongoDB API wiring." }
  ],
  "STATUS: PENDING DOCTOR VERIFICATION (PHASES 4 & 5)"
);


// ════════════════════════════════════════════════════════════════════
// SLIDE 17: Clinical Verification Checklist for Doctor Review
// ════════════════════════════════════════════════════════════════════
const slide17 = pptx.addSlide();
addSlideHeader(slide17, "Doctor Verification Checklist — Clinical Sign-Off", "Use this slide to review requirements with Chief Medical Officer / HOD");

slide17.addShape(pptx.shapes.RECTANGLE, {
  x: 0.6, y: 1.5, w: 12.0, h: 5.2,
  fill: { color: COLOR_BG_LIGHT }, line: { color: COLOR_PRIMARY, width: 1.5 }
});

const verificationRows = [
  ["Clinical Area / Feature", "Verification Question for Doctor", "Status"],
  ["1. Today's Cases & Schedule", "Does the case card show all necessary patient & surgical details for morning triage?", "APPROVED ✓"],
  ["2. Informed Consent", "Are Emergency Bypass justifications & signed consent forms legally sufficient?", "APPROVED ✓"],
  ["3. WHO Safety Checklist", "Does the 3-stage checklist (Sign In, Time Out, Sign Out) match your hospital protocol?", "APPROVED ✓"],
  ["4. Surgeon Workspace", "Is 'My Cases Today' filtering by surgeon name & KPI strip appropriate?", "APPROVED ✓"],
  ["5. Operative Notes & Orders", "Do AI Operative Notes and Post-Op Orders cover all medicolegal requirements?", "APPROVED ✓"],
  ["6. Anaesthetist Workspace", "Are ASA Grading, Mallampati Airway, and Vitals Charting fields complete?", "PENDING REVIEW"],
  ["7. OT Nurse Counts", "Is the Count Mismatch Blocker logic strict enough for surgical safety?", "PENDING REVIEW"],
  ["8. PACU Aldrete Score", "Is Aldrete Score >= 9 acceptable as the mandatory threshold for ward transfer?", "PENDING REVIEW"]
];

verificationRows.forEach((row, rIdx) => {
  const isHeader = rIdx === 0;
  const bg = isHeader ? COLOR_PRIMARY : (rIdx % 2 === 0 ? "EFF6FF" : "FFFFFF");
  const textColor = isHeader ? "FFFFFF" : COLOR_TEXT_DARK;

  slide17.addShape(pptx.shapes.RECTANGLE, {
    x: 0.8, y: 1.7 + rIdx * 0.52, w: 3.2, h: 0.48,
    fill: { color: bg }, line: { color: "CBD5E1", width: 1 }
  });
  slide17.addText(row[0], {
    x: 0.9, y: 1.75 + rIdx * 0.52, w: 3.0, h: 0.4,
    fontSize: isHeader ? 11 : 10, bold: true, color: textColor, fontFace: "Arial"
  });

  slide17.addShape(pptx.shapes.RECTANGLE, {
    x: 4.05, y: 1.7 + rIdx * 0.52, w: 6.3, h: 0.48,
    fill: { color: bg }, line: { color: "CBD5E1", width: 1 }
  });
  slide17.addText(row[1], {
    x: 4.15, y: 1.75 + rIdx * 0.52, w: 6.1, h: 0.4,
    fontSize: isHeader ? 11 : 10, bold: isHeader, color: textColor, fontFace: "Arial"
  });

  slide17.addShape(pptx.shapes.RECTANGLE, {
    x: 10.4, y: 1.7 + rIdx * 0.52, w: 2.0, h: 0.48,
    fill: { color: bg }, line: { color: "CBD5E1", width: 1 }
  });
  slide17.addText(row[2], {
    x: 10.4, y: 1.75 + rIdx * 0.52, w: 2.0, h: 0.4,
    fontSize: isHeader ? 11 : 10, bold: true, align: "center",
    color: isHeader ? "FFFFFF" : (row[2].includes("APPROVED") ? COLOR_SECONDARY : COLOR_ACCENT), fontFace: "Arial"
  });
});


// Save presentation to public directory
pptx.writeFile({ fileName: "d:/Hygo_OT/OT_frontend/public/Hygo_OT_Clinical_Verification_Deck.pptx" })
  .then(() => {
    console.log("Updated Clinical Verification PPTX Generated successfully at d:/Hygo_OT/OT_frontend/public/Hygo_OT_Clinical_Verification_Deck.pptx!");
  })
  .catch((err) => {
    console.error("Error generating PPTX:", err);
  });
