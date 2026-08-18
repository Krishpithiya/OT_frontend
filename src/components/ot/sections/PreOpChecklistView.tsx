"use client";

import { useState, useEffect } from "react";
import { getTodayCases, getCaseById } from "@/lib/ot/mockStore";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtRefresh } from "@/lib/ot/useOtData";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { useCaseFromParams } from "../shared/useCaseFromParams";
import { OtSectionLayout } from "../shared/OtSectionLayout";
import { CaseSummaryCard } from "../shared/CaseSummaryCard";
import { ChecklistSection } from "../shared/ChecklistSection";
import { oc } from "../otStyles";
import type { OtPreOpChecklist, HandoverSignOff } from "@/types/ot";

export function PreOpChecklistView() {
  useOtRefresh();
  const { caseId, caseData } = useCaseFromParams();
  const selectCase = useOtStore((s) => s.selectCase);
  const showToast = useOtStore((s) => s.showToast);
  const { isEmbeddedSection, afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const canEdit = canEditSection("pre-op");
  const ownerRole = getOwnerRoleName("pre-op");

  const todayCases = getTodayCases();
  const [activeId, setActiveId] = useState<string | null>(caseId ?? todayCases[0]?.caseId ?? null);
  const [checklist, setChecklist] = useState<OtPreOpChecklist | null>(null);
  const [handover, setHandover] = useState<HandoverSignOff>({
    wardNurse: { name: "Nurse Priya Sharma (Ward 3B)", signature: "Verified", handoverTime: "08:15" },
    otNurse: { name: "Nurse Sunita Reddy (OT 2)", signature: "Verified", handoverTime: "08:25" },
  });

  const activeCase = caseData ?? todayCases.find((c) => c.caseId === activeId) ?? (activeId ? todayCases.find((c) => c.caseId === activeId) : null);

  useEffect(() => {
    if (caseId) setActiveId(caseId);
  }, [caseId]);

  const defaultSections = [
    {
      title: "1. Patient Identification & Verification",
      items: [
        { id: "p1_id_check", label: "Identity Check: Patient name, UHID/MRN, and DOB cross-checked against ID wristband and OT schedule.", text: "Identity Check: Patient name, UHID/MRN, and DOB cross-checked against ID wristband and OT schedule.", answer: null, remarks: "" },
        { id: "p1_allergy_band", label: "Allergy Band: Red allergy band present and cross-verified (e.g., latex, antibiotics, iodine).", text: "Allergy Band: Red allergy band present and cross-verified (e.g., latex, antibiotics, iodine).", answer: null, remarks: "" },
        { id: "p1_site_marking", label: "Surgical Site Marking: Site marked with indelible marker by operating surgeon and verified with patient.", text: "Surgical Site Marking: Site marked with indelible marker by operating surgeon and verified with patient.", answer: null, remarks: "" },
      ],
    },
    {
      title: "2. Clinical Readiness & Fasting Status",
      items: [
        { id: "p2_npo_status", label: "NPO (Fasting) Status: Confirmed duration of fasting for solids (minimum 6–8 hours) and clear liquids (minimum 2 hours).", text: "NPO (Fasting) Status: Confirmed duration of fasting for solids (minimum 6–8 hours) and clear liquids (minimum 2 hours).", answer: null, remarks: "" },
        { id: "p2_vitals", label: "Baseline Vital Signs Recorded: BP, Heart Rate, Respiratory Rate, SpO2, and Temperature documented.", text: "Baseline Vital Signs Recorded: BP, Heart Rate, Respiratory Rate, SpO2, and Temperature documented.", answer: null, remarks: "" },
        { id: "p2_blood_glucose", label: "Blood Glucose Level: Documented for diabetic patients (along with insulin holding/administration status).", text: "Blood Glucose Level: Documented for diabetic patients (along with insulin holding/administration status).", answer: null, remarks: "" },
        { id: "p2_pre_meds", label: "Pre-medications Administered: Prophylactic antibiotics, anti-hypertensives, or aspiration prophylaxis given as charted with exact timestamps.", text: "Pre-medications Administered: Prophylactic antibiotics, anti-hypertensives, or aspiration prophylaxis given as charted with exact timestamps.", answer: null, remarks: "" },
        { id: "p2_bladder_bowel", label: "Bladder/Bowel Prep: Voiding confirmed or Foley catheter placed (if ordered); bowel preparation completed if indicated.", text: "Bladder/Bowel Prep: Voiding confirmed or Foley catheter placed (if ordered); bowel preparation completed if indicated.", answer: null, remarks: "" },
      ],
    },
    {
      title: "3. Physical & Skin Preparation",
      items: [
        { id: "p3_attire", label: "Surgical Attire: Patient in clean hospital OT gown with hair cap applied.", text: "Surgical Attire: Patient in clean hospital OT gown with hair cap applied.", answer: null, remarks: "" },
        { id: "p3_skin_prep", label: "Skin Integrity & Prep: Surgical site shaved/clipped with electric clippers (no razors) and prepped as protocol dictates.", text: "Skin Integrity & Prep: Surgical site shaved/clipped with electric clippers (no razors) and prepped as protocol dictates.", answer: null, remarks: "" },
        { id: "p3_dentures", label: "Removal of Foreign Objects - Dentures & Oral Prostheses: Dentures, loose teeth, or oral prostheses removed.", text: "Removal of Foreign Objects - Dentures & Oral Prostheses: Dentures, loose teeth, or oral prostheses removed.", answer: null, remarks: "" },
        { id: "p3_eyewear", label: "Removal of Foreign Objects - Eyewear & Hearing Aids: Eyeglasses, contact lenses, and hearing aids removed and labeled for safe storage.", text: "Removal of Foreign Objects - Eyewear & Hearing Aids: Eyeglasses, contact lenses, and hearing aids removed and labeled for safe storage.", answer: null, remarks: "" },
        { id: "p3_jewelry", label: "Removal of Foreign Objects - Jewelry & Piercings: Jewelry, rings, hairpins, and body piercings removed (or taped if non-removable).", text: "Removal of Foreign Objects - Jewelry & Piercings: Jewelry, rings, hairpins, and body piercings removed (or taped if non-removable).", answer: null, remarks: "" },
        { id: "p3_makeup", label: "Removal of Foreign Objects - Cosmetics: Nail polish, acrylic nails, and makeup removed (to ensure accurate pulse oximetry and capillary refill assessment).", text: "Removal of Foreign Objects - Cosmetics: Nail polish, acrylic nails, and makeup removed (to ensure accurate pulse oximetry and capillary refill assessment).", answer: null, remarks: "" },
      ],
    },
    {
      title: "4. Lines, Tubes & Vascular Access",
      items: [
        { id: "p4_iv_access", label: "IV Access: Functioning wide-bore IV cannula (e.g., 18G/20G) secured; site clear of phlebitis or infiltration.", text: "IV Access: Functioning wide-bore IV cannula (e.g., 18G/20G) secured; site clear of phlebitis or infiltration.", answer: null, remarks: "" },
        { id: "p4_iv_fluids", label: "IV Fluids: Correct maintenance IV fluid running at prescribed rate.", text: "IV Fluids: Correct maintenance IV fluid running at prescribed rate.", answer: null, remarks: "" },
        { id: "p4_drains_lines", label: "Drains & Lines: Central venous line, arterial line, NG tube, or urinary catheter secured and drainage outputs measured/recorded.", text: "Drains & Lines: Central venous line, arterial line, NG tube, or urinary catheter secured and drainage outputs measured/recorded.", answer: null, remarks: "" },
      ],
    },
    {
      title: "5. Chart & Diagnostic Clearance",
      items: [
        { id: "p5_consent", label: "Signed Consent Forms: Surgical, anesthesia, and high-risk consents verified in the chart.", text: "Signed Consent Forms: Surgical, anesthesia, and high-risk consents verified in the chart.", answer: null, remarks: "" },
        { id: "p5_pac_clearance", label: "PAC (Pre-Anesthesia Clearance): Anesthesia fitness note completed and signed in medical record.", text: "PAC (Pre-Anesthesia Clearance): Anesthesia fitness note completed and signed in medical record.", answer: null, remarks: "" },
        { id: "p5_blood_availability", label: "Blood Availability: Cross-matched blood/blood products arranged with blood bank reservation slip attached.", text: "Blood Availability: Cross-matched blood/blood products arranged with blood bank reservation slip attached.", answer: null, remarks: "" },
        { id: "p5_ecg_cxr", label: "Diagnostic Reports Available - ECG & CXR: Pre-op ECG and Chest X-ray.", text: "Diagnostic Reports Available - ECG & CXR: Pre-op ECG and Chest X-ray.", answer: null, remarks: "" },
        { id: "p5_labs", label: "Diagnostic Reports Available - Labs: Complete blood count (CBC), coagulation profile (PT/INR, APTT), renal & liver panels.", text: "Diagnostic Reports Available - Labs: Complete blood count (CBC), coagulation profile (PT/INR, APTT), renal & liver panels.", answer: null, remarks: "" },
        { id: "p5_imaging", label: "Diagnostic Reports Available - Imaging: Imaging films/digital PACS access confirmed (CT, MRI, X-rays).", text: "Diagnostic Reports Available - Imaging: Imaging films/digital PACS access confirmed (CT, MRI, X-rays).", answer: null, remarks: "" },
        { id: "p5_special_equip", label: "Special Equipment / Implants: Specific implants, prostheses, or specialized instrumentation verified as physically available and sterile.", text: "Special Equipment / Implants: Specific implants, prostheses, or specialized instrumentation verified as physically available and sterile.", answer: null, remarks: "" },
      ],
    },
    {
      title: "6. Ward-to-OT Handover Sign-Off",
      items: [
        { id: "p6_handover_verified", label: "Ward-to-OT Handover Verification: Patient documentation, belongings, and clinical status verified together by Ward Nurse & OT Receiving Nurse.", text: "Ward-to-OT Handover Verification: Patient documentation, belongings, and clinical status verified together by Ward Nurse & OT Receiving Nurse.", answer: null, remarks: "" },
      ],
    },
  ];

  useEffect(() => {
    if (activeId) {
      selectCase(activeId);
      otSchedulingService.getPreOpChecklist(activeId)
        .then((data) => {
          if (data && data.sections && data.sections.length > 0) {
            setChecklist(data as any);
            if ((data as any).handover) {
              setHandover((data as any).handover);
            }
          } else {
            setChecklist({
              caseId: activeId,
              sections: defaultSections,
              completedBy: "OT Nurse Sunita Reddy",
              completedAt: new Date().toISOString(),
              blocked: false,
            } as any);
          }
        })
        .catch((err) => {
          console.warn("Failed to load pre-op checklist from DB, using defaults:", err);
          setChecklist({
            caseId: activeId,
            sections: defaultSections,
            completedBy: "OT Nurse Sunita Reddy",
            completedAt: new Date().toISOString(),
            blocked: false,
          } as any);
        });
    }
  }, [activeId, selectCase]);

  const loadChecklist = (id: string) => setActiveId(id);

  const updateItem = (sectionIdx: number, itemId: string, answer: "Yes" | "No" | "NA" | null, remarks?: string) => {
    if (!canEdit || !checklist) return;
    setChecklist({
      ...checklist,
      sections: checklist.sections.map((sec, si) =>
        si === sectionIdx
          ? { ...sec, items: sec.items.map((it) => it.id === itemId ? { ...it, answer, remarks: remarks ?? it.remarks } : it) }
          : sec,
      ),
    });
  };

  const save = async () => {
    if (!canEdit || !checklist || !activeId) return;
    try {
      // Save directly to MongoDB Database
      await otSchedulingService.savePreOpChecklist({
        caseId: activeId,
        sections: checklist.sections,
        handover,
        completedBy: handover.otNurse.name || "Nurse Sunita Reddy",
      });

      if (activeCase) {
        if (!activeCase.progress) activeCase.progress = {};
        activeCase.progress.preOpReady = true;
        activeCase.progress.npoConfirmed = true;
      }
      const storeCase = getCaseById(activeId);
      if (storeCase) {
        if (!storeCase.progress) storeCase.progress = {};
        storeCase.progress.preOpReady = true;
        storeCase.progress.npoConfirmed = true;
      }

      if (checklist.blocked) {
        showToast("Checklist saved — entry blocked due to missing checks", "error");
        return;
      }
      showToast("Pre-op checklist saved successfully to Database");
      afterSectionSave();
    } catch (err) {
      console.error("Failed to save pre-op checklist to database:", err);
      showToast("Failed to save to database", "error");
    }
  };

  const checklistBody = (
    <>
      {activeCase && !isEmbeddedSection && <div className="mb-4"><CaseSummaryCard c={activeCase} /></div>}
      {checklist && checklist.sections.map((sec, si) => {
        const isHandoverYes = sec.items.some((it) => it.answer === "Yes");
        return (
          <div key={sec.title}>
            <ChecklistSection
              title={sec.title}
              items={sec.items}
              onChange={(id, answer, remarks) => updateItem(si, id, answer, remarks)}
            />

            {/* Conditionally display Handover Details Form ONLY when OT Nurse clicks Yes on Section 6 */}
            {sec.title.startsWith("6.") && isHandoverYes && (
              <div className="mb-6 rounded-lg border border-[var(--rcv-border)] bg-[var(--rcv-surface)] p-4">
                <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--rcv-text-muted)]">
                  Ward-to-OT Nurse Handover Sign-Off Details
                </h4>
                <div className="grid gap-4 md:grid-cols-2">
                  {/* Ward Nurse */}
                  <div className="rounded-lg border border-[var(--rcv-border)] bg-[var(--rcv-elevated)] p-3">
                    <h5 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--rcv-text)]">
                      Ward / ICU Nurse Details
                    </h5>
                    <div className="space-y-2.5 text-sm">
                      <div>
                        <label className="block text-xs font-medium text-[var(--rcv-text-muted)] mb-1">
                          Nurse Name & Ward
                        </label>
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={handover.wardNurse.name}
                          onChange={(e) => setHandover({ ...handover, wardNurse: { ...handover.wardNurse, name: e.target.value } })}
                          className="w-full rounded-md border border-[var(--rcv-border)] bg-[var(--rcv-surface)] px-3 py-1.5 text-sm text-[var(--rcv-text)] focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="e.g. Nurse Priya Sharma (Ward 3B)"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-[var(--rcv-text-muted)] mb-1">
                            Signature Status
                          </label>
                          <select
                            disabled={!canEdit}
                            value={handover.wardNurse.signature}
                            onChange={(e) => setHandover({ ...handover, wardNurse: { ...handover.wardNurse, signature: e.target.value } })}
                            className="w-full rounded-md border border-[var(--rcv-border)] bg-[var(--rcv-surface)] px-2.5 py-1.5 text-xs text-[var(--rcv-text)] focus:outline-none focus:ring-1 focus:ring-blue-500"
                          >
                            <option value="Verified">Verified & Signed</option>
                            <option value="Pending">Pending</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[var(--rcv-text-muted)] mb-1">
                            Handover Time
                          </label>
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={handover.wardNurse.handoverTime}
                            onChange={(e) => setHandover({ ...handover, wardNurse: { ...handover.wardNurse, handoverTime: e.target.value } })}
                            className="w-full rounded-md border border-[var(--rcv-border)] bg-[var(--rcv-surface)] px-2.5 py-1.5 text-xs text-[var(--rcv-text)] focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="08:15 hrs"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* OT Nurse */}
                  <div className="rounded-lg border border-[var(--rcv-border)] bg-[var(--rcv-elevated)] p-3">
                    <h5 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--rcv-text)]">
                      OT Receiving Nurse Details
                    </h5>
                    <div className="space-y-2.5 text-sm">
                      <div>
                        <label className="block text-xs font-medium text-[var(--rcv-text-muted)] mb-1">
                          Receiving Nurse Name
                        </label>
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={handover.otNurse.name}
                          onChange={(e) => setHandover({ ...handover, otNurse: { ...handover.otNurse, name: e.target.value } })}
                          className="w-full rounded-md border border-[var(--rcv-border)] bg-[var(--rcv-surface)] px-3 py-1.5 text-sm text-[var(--rcv-text)] focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="e.g. Nurse Sunita Reddy (OT 2)"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-[var(--rcv-text-muted)] mb-1">
                            Signature Status
                          </label>
                          <select
                            disabled={!canEdit}
                            value={handover.otNurse.signature}
                            onChange={(e) => setHandover({ ...handover, otNurse: { ...handover.otNurse, signature: e.target.value } })}
                            className="w-full rounded-md border border-[var(--rcv-border)] bg-[var(--rcv-surface)] px-2.5 py-1.5 text-xs text-[var(--rcv-text)] focus:outline-none focus:ring-1 focus:ring-blue-500"
                          >
                            <option value="Verified">Verified & Signed</option>
                            <option value="Pending">Pending</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[var(--rcv-text-muted)] mb-1">
                            Handover Time
                          </label>
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={handover.otNurse.handoverTime}
                            onChange={(e) => setHandover({ ...handover, otNurse: { ...handover.otNurse, handoverTime: e.target.value } })}
                            className="w-full rounded-md border border-[var(--rcv-border)] bg-[var(--rcv-surface)] px-2.5 py-1.5 text-xs text-[var(--rcv-text)] focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="08:25 hrs"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {checklist && canEdit && (
        <button type="button" onClick={save} className={oc.btnPrimary}>Save & Complete Checklist</button>
      )}
    </>
  );

  if (isEmbeddedSection) {
    return (
      <OtSectionLayout title="Pre-op Checklist" caseData={activeCase} isReadOnly={!canEdit} ownerRole={ownerRole}>
        {checklistBody}
      </OtSectionLayout>
    );
  }

  return (
    <div className={oc.pageFull}>
      <h1 className={oc.heading}>Pre-op Checklist</h1>
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <div className={`${oc.panel} space-y-1`}>
          <p className="mb-2 text-xs font-bold uppercase text-[var(--rcv-text-muted)]">Today&apos;s Cases</p>
          {todayCases.map((c) => (
            <button
              key={c.caseId}
              type="button"
              onClick={() => loadChecklist(c.caseId)}
              className={`w-full rounded-lg p-2 text-left text-sm transition ${activeId === c.caseId ? "bg-[#0e3293]/10 font-semibold text-[#0e3293]" : "hover:bg-[var(--rcv-elevated)]"}`}
            >
              <p>{c.patientName}</p>
              <p className="text-xs text-[var(--rcv-text-muted)]">{c.startTime} · {c.roomName}</p>
            </button>
          ))}
        </div>
        <div>{checklistBody}</div>
      </div>
    </div>
  );
}
