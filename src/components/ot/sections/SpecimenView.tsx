"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { otSchedulingService } from "@/services/otSchedulingService";
import { getCaseById } from "@/lib/ot/mockStore";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { CasePickerLanding } from "../shared/CasePickerLanding";
import { useCaseFromParams } from "../shared/useCaseFromParams";
import { OtSectionLayout } from "../shared/OtSectionLayout";
import { oc } from "../otStyles";
import { Loader2 } from "lucide-react";

export function SpecimenView({ caseId: propCaseId }: { caseId?: string }) {
  const params = useParams();
  const paramCaseId = typeof params?.caseId === "string" ? params.caseId : propCaseId || null;
  const { caseId, caseData } = useCaseFromParams();

  const showToast = useOtStore((s) => s.showToast);
  const { afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const canEdit = canEditSection("specimens");
  const ownerRole = getOwnerRoleName("specimens");

  const [label, setLabel] = useState("");
  const [container, setContainer] = useState("Formalin jar");
  const [specimens, setSpecimens] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const targetCaseId = paramCaseId || caseId;

  const fetchSpecimens = useCallback(async () => {
    if (!targetCaseId) return;
    try {
      setLoading(true);
      const data = await otSchedulingService.getSpecimens(targetCaseId);
      setSpecimens(data ?? []);

      if (data && data.length > 0) {
        if (caseData) {
          caseData.progress = { ...(caseData.progress || {}), specimensDone: true };
        }
        const storeCase = getCaseById(targetCaseId);
        if (storeCase) {
          storeCase.progress = { ...(storeCase.progress || {}), specimensDone: true };
        }
      }
    } catch (err) {
      console.error("Failed to load specimens:", err);
    } finally {
      setLoading(false);
    }
  }, [targetCaseId, caseData]);

  useEffect(() => {
    if (targetCaseId) {
      fetchSpecimens();
    }
  }, [targetCaseId, fetchSpecimens]);

  if (!paramCaseId && !propCaseId) {
    return <CasePickerLanding title="Specimen Collection & Dispatch" basePath="/ot/specimens" />;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        <span className="ml-2 text-sm text-slate-500">Loading specimens...</span>
      </div>
    );
  }

  const collect = async () => {
    if (!canEdit || !targetCaseId) return;
    if (!label) {
      showToast("Enter specimen label", "error");
      return;
    }
    try {
      await otSchedulingService.collectSpecimen({
        caseId: targetCaseId,
        label,
        containerType: container || "Formalin jar",
        collectedBy: caseData?.primarySurgeonName || "Circulating Nurse",
      });

      if (caseData) {
        caseData.progress = { ...(caseData.progress || {}), specimensDone: true };
      }
      const storeCase = getCaseById(targetCaseId);
      if (storeCase) {
        storeCase.progress = { ...(storeCase.progress || {}), specimensDone: true };
      }

      showToast("Specimen collected in MongoDB");
      setLabel("");
      await fetchSpecimens();
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Failed to collect specimen", "error");
    }
  };

  const handleDispatch = async (specimenId: string) => {
    if (!canEdit) return;
    try {
      await otSchedulingService.dispatchSpecimen(specimenId);

      if (caseData) {
        caseData.progress = { ...(caseData.progress || {}), specimensDone: true };
      }
      const storeCase = getCaseById(targetCaseId);
      if (storeCase) {
        storeCase.progress = { ...(storeCase.progress || {}), specimensDone: true };
      }

      showToast("Dispatched to pathology in MongoDB");
      await fetchSpecimens();
      afterSectionSave();
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Failed to dispatch", "error");
    }
  };

  return (
    <OtSectionLayout title="Specimen Collection & Dispatch" caseData={caseData} isReadOnly={!canEdit} ownerRole={ownerRole}>
      {canEdit && (
        <div className="mb-4 flex flex-wrap gap-2">
          <input
            className={oc.input}
            placeholder="Specimen label…"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <input
            className={oc.input}
            placeholder="Container"
            value={container}
            onChange={(e) => setContainer(e.target.value)}
          />
          <button type="button" onClick={collect} className={oc.btnPrimary}>
            Collect
          </button>
        </div>
      )}
      <div className="space-y-2">
        {specimens.map((s, idx) => (
          <div key={s._id || s.specimenId || idx} className={oc.panel}>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">{s.label}</p>
                <p className="text-xs text-[var(--rcv-text-muted)]">
                  {s.containerType} · <span className={s.status === "Dispatched" ? "font-bold text-green-600" : "text-amber-600"}>{s.status}</span>
                </p>
              </div>
              {canEdit && s.status === "Collected" && (
                <button
                  type="button"
                  onClick={() => handleDispatch(s._id || s.specimenId)}
                  className={oc.btnPrimary}
                >
                  Dispatch to Pathology
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </OtSectionLayout>
  );
}