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
import type { OtChargeLine } from "@/types/ot";

export function ChargesView() {
  const params = useParams();
  const paramCaseId = typeof params?.caseId === "string" ? params.caseId : null;
  const { caseId, caseData } = useCaseFromParams();

  const showToast = useOtStore((s) => s.showToast);
  const { afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const canEdit = canEditSection("charges");
  const ownerRole = getOwnerRoleName("charges");

  const [charge, setCharge] = useState<any>(null);
  const [lines, setLines] = useState<OtChargeLine[]>([]);
  const [loading, setLoading] = useState(false);

  const targetCaseId = paramCaseId || caseId;

  const fetchCharges = useCallback(async () => {
    if (!targetCaseId) return;
    try {
      setLoading(true);
      const data = await otSchedulingService.getCharges(targetCaseId);
      setCharge(data);
      setLines(data?.lines ?? []);

      if (data && data.status === "Posted") {
        if (caseData) {
          caseData.progress = { ...(caseData.progress || {}), chargesDone: true };
        }
        const storeCase = getCaseById(targetCaseId);
        if (storeCase) {
          storeCase.progress = { ...(storeCase.progress || {}), chargesDone: true };
        }
      }
    } catch (err) {
      console.error("Failed to load charges:", err);
    } finally {
      setLoading(false);
    }
  }, [targetCaseId, caseData]);

  useEffect(() => {
    if (targetCaseId) {
      fetchCharges();
    }
  }, [targetCaseId, fetchCharges]);

  // When visiting /ot/charges directly without URL caseId, show Case Picker Cards
  if (!paramCaseId) return <CasePickerLanding title="OT Charges Auto-Capture" basePath="/ot/charges" />;
  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /><span className="ml-2 text-sm text-slate-500">Loading charges...</span></div>;

  const total = lines.reduce((s, l) => s + (l.waived ? 0 : l.amount), 0);

  const capture = async () => {
    if (!canEdit || !targetCaseId) return;
    try {
      const data = await otSchedulingService.autoCaptureCharges(targetCaseId);
      setCharge(data);
      setLines(data?.lines ?? []);
      showToast("Charges auto-captured");
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Failed to capture", "error");
    }
  };

  const review = async () => {
    if (!canEdit || !targetCaseId) return;
    try {
      await otSchedulingService.updateCharges(targetCaseId, lines, "Reviewed");
      showToast("Charges reviewed");
      await fetchCharges();
    } catch (err) {
      showToast("Failed to review", "error");
    }
  };

  const postBilling = async () => {
    if (!canEdit || !targetCaseId) return;
    try {
      await otSchedulingService.updateCharges(targetCaseId, lines);
      const result = await otSchedulingService.postChargesToBilling(targetCaseId);

      if (caseData) {
        caseData.progress = { ...(caseData.progress || {}), chargesDone: true };
      }
      const storeCase = getCaseById(targetCaseId);
      if (storeCase) {
        storeCase.progress = { ...(storeCase.progress || {}), chargesDone: true };
      }

      showToast("Posted to billing successfully");
      setCharge(result);
      afterSectionSave();
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Failed to post", "error");
    }
  };

  const updateLine = (idx: number, field: "qty" | "rate", val: number) => {
    if (!canEdit) return;
    setLines((prev) => prev.map((l, i) => i === idx ? { ...l, [field]: val, amount: field === "qty" ? val * l.rate : l.qty * val } : l));
  };

  return (
    <OtSectionLayout title="OT Charges" caseData={caseData} isReadOnly={!canEdit} ownerRole={ownerRole}>
      {canEdit && (
        <div className="mb-4 flex flex-wrap items-center justify-end gap-2">
          <button type="button" onClick={capture} className={oc.btnSecondary}>Auto-Capture</button>
          <button type="button" onClick={review} className={oc.btnSecondary}>Mark Reviewed</button>
          <button type="button" onClick={postBilling} className={oc.btnPrimary}>Post to Billing</button>
        </div>
      )}
      {charge && (
        <span className={`mb-3 inline-block rounded-full px-3 py-1 text-xs font-bold ${charge.status === "Posted" ? "bg-green-100 text-green-800" : charge.status === "Reviewed" ? "bg-blue-100 text-[#0e3293]" : "bg-yellow-100 text-yellow-800"}`}>
          {charge.status} {charge.packageBilling && "· Package Billing"}
        </span>
      )}
      <table className={oc.table}>
        <thead><tr className={oc.tableHead}><th className="p-2">Description</th><th className="p-2">Category</th><th className="p-2">Qty</th><th className="p-2">Rate</th><th className="p-2">Amount</th></tr></thead>
        <tbody>
          {lines.map((l, idx) => (
            <tr key={idx} className={oc.tableRow}>
              <td className="p-2">{l.description}</td>
              <td className="p-2 text-xs">{l.category}</td>
              <td className="p-2"><input type="number" className="w-16 rounded border px-1 text-sm" value={l.qty} onChange={(e) => updateLine(idx, "qty", Number(e.target.value))} disabled={!canEdit} /></td>
              <td className="p-2"><input type="number" className="w-24 rounded border px-1 text-sm" value={l.rate} onChange={(e) => updateLine(idx, "rate", Number(e.target.value))} disabled={!canEdit} /></td>
              <td className="p-2 font-semibold">₹{l.amount.toLocaleString("en-IN")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-right text-xl font-bold text-[#0e3293]">Total: ₹{total.toLocaleString("en-IN")}</p>
      {charge?.billingReference && <p className="mt-2 text-sm text-green-700">Billing ref: {charge.billingReference}</p>}
    </OtSectionLayout>
  );
}