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
import type { OtPreOpChecklist } from "@/types/ot";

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

  const activeCase = caseData ?? todayCases.find((c) => c.caseId === activeId) ?? (activeId ? todayCases.find((c) => c.caseId === activeId) : null);

  useEffect(() => {
    if (caseId) setActiveId(caseId);
  }, [caseId]);

  const defaultSections = [
    {
      title: "Patient Verification & Consent",
      items: [
        { id: "p1", label: "Patient Identity & Wristband verified", answer: "Yes" },
        { id: "p2", label: "Surgical & Anesthesia Consent Signed", answer: "Yes" },
        { id: "p3", label: "Surgical Site Marked by Surgeon", answer: "Yes" },
      ],
    },
    {
      title: "NPO & Clinical Readiness",
      items: [
        { id: "p4", label: "NPO Status Confirmed (6+ Hours Fasting)", answer: "Yes" },
        { id: "p5", label: "Pre-op Vitals Recorded & Stable", answer: "Yes" },
        { id: "p6", label: "Lab Investigations & ECG/Chest X-Ray Reviewed", answer: "Yes" },
        { id: "p7", label: "Pre-medication Administered as Ordered", answer: "Yes" },
      ],
    },
    {
      title: "Safety & Equipment Check",
      items: [
        { id: "p8", label: "Allergies Verified & Tagged", answer: "Yes" },
        { id: "p9", label: "Blood Availability Confirmed (if needed)", answer: "Yes" },
        { id: "p10", label: "Implant / Special Instruments Ready in OT", answer: "Yes" },
        { id: "p11", label: "Jewelry, Dentures & Metal Items Removed", answer: "Yes" },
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
          } else {
            setChecklist({
              caseId: activeId,
              sections: defaultSections,
              completedBy: "OT Nurse",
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
            completedBy: "OT Nurse",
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
        completedBy: "Nurse Sunita Reddy",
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
        showToast("Checklist saved — entry blocked", "error");
        return;
      }
      showToast("Pre-op checklist saved to MongoDB");
      afterSectionSave();
    } catch (err) {
      console.error("Failed to save pre-op checklist to database:", err);
      showToast("Failed to save to database", "error");
    }
  };

  const checklistBody = (
    <>
      {activeCase && !isEmbeddedSection && <div className="mb-4"><CaseSummaryCard c={activeCase} /></div>}
      {checklist && checklist.sections.map((sec, si) => (
        <ChecklistSection
          key={sec.title}
          title={sec.title}
          items={sec.items}
          onChange={(id, answer, remarks) => updateItem(si, id, answer, remarks)}
        />
      ))}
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
