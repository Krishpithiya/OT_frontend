"use client";

import { useState, useEffect, useCallback } from "react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { getCaseById } from "@/lib/ot/mockStore";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { CasePickerLanding } from "../shared/CasePickerLanding";
import { useCaseFromParams } from "../shared/useCaseFromParams";
import { OtSectionLayout } from "../shared/OtSectionLayout";
import { oc } from "../otStyles";
import { Loader2 } from "lucide-react";

export function TransferView({ caseId: propCaseId }: { caseId?: string }) {
  const { caseId: paramCaseId, caseData } = useCaseFromParams();
  const caseId = propCaseId || paramCaseId;
  const showToast = useOtStore((s) => s.showToast);
  const { afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const canEdit = canEditSection("transfer");
  const ownerRole = getOwnerRoleName("transfer");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [dest, setDest] = useState<"Ward" | "ICU" | "HDU" | "DaycareDischarge">("Ward");
  const [bed, setBed] = useState("");
  const [escort, setEscort] = useState("");
  const [drains, setDrains] = useState(false);
  const [dressing, setDressing] = useState(false);
  const [ivLines, setIvLines] = useState(false);
  const [orders, setOrders] = useState(false);
  const [notes, setNotes] = useState("");
  const [nurse, setNurse] = useState("");

  const fetchTransfer = useCallback(async () => {
    if (!caseId) return;
    try {
      setLoading(true);
      const data = await otSchedulingService.getTransfer(caseId);
      if (data) {
        if (data.destinationType) setDest(data.destinationType);
        if (data.targetBedNumber) setBed(data.targetBedNumber);
        if (data.escortStaffName) setEscort(data.escortStaffName);
        setDrains(Boolean(data.drainsIntact));
        setDressing(Boolean(data.dressingDry));
        setIvLines(Boolean(data.ivLinesSecured));
        setOrders(Boolean(data.ordersHandedOver));
        if (data.handoverNotes) setNotes(data.handoverNotes);
        if (data.handoverNurseName) setNurse(data.handoverNurseName);

        if (caseData) {
          caseData.progress = { ...(caseData.progress || {}), transferDone: true };
          if (data.transferStatus === "Transferred") {
            caseData.status = "Completed";
            caseData.phase = "Completed";
          }
        }
        const storeCase = getCaseById(caseId);
        if (storeCase) {
          storeCase.progress = { ...(storeCase.progress || {}), transferDone: true };
          if (data.transferStatus === "Transferred") {
            storeCase.status = "Completed";
            storeCase.phase = "Completed";
          }
        }
      }
    } catch (err) {
      console.error("Failed to load transfer record:", err);
    } finally {
      setLoading(false);
    }
  }, [caseId, caseData]);

  useEffect(() => {
    fetchTransfer();
  }, [fetchTransfer]);

  if (!caseId) return <CasePickerLanding title="ICU / Ward Transfer" basePath="/ot/transfer" />;
  if (loading) return <div className="flex items-center justify-center py-12"><Loader2 className="h-5 w-5 animate-spin text-slate-400" /><span className="ml-2 text-sm text-slate-500">Loading transfer...</span></div>;

  const save = async () => {
    if (!canEdit) return;
    try {
      setSaving(true);
      await otSchedulingService.saveTransfer({
        caseId,
        destinationType: dest,
        targetBedNumber: bed,
        escortStaffName: escort,
        drainsIntact: drains,
        dressingDry: dressing,
        ivLinesSecured: ivLines,
        ordersHandedOver: orders,
        transferStatus: "Transferred",
        handoverNotes: notes,
        handoverNurseName: nurse,
      });

      if (caseData) {
        caseData.progress = { ...(caseData.progress || {}), transferDone: true };
        caseData.status = "Completed";
        caseData.phase = "Completed";
      }
      const storeCase = getCaseById(caseId);
      if (storeCase) {
        storeCase.progress = { ...(storeCase.progress || {}), transferDone: true };
        storeCase.status = "Completed";
        storeCase.phase = "Completed";
      }

      showToast("Transfer completed & Case marked as Completed in MongoDB");
      afterSectionSave();
    } catch (err) {
      console.error(err);
      showToast("Failed to save transfer", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <OtSectionLayout title="ICU / Ward Transfer Handover" caseData={caseData} isReadOnly={!canEdit} ownerRole={ownerRole}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-xs font-medium text-[var(--rcv-text-muted)]">Transfer Destination</label>
          <select className={oc.input} value={dest} onChange={(e) => setDest(e.target.value as typeof dest)} disabled={!canEdit || saving}>
            <option value="Ward">General Ward</option>
            <option value="ICU">Intensive Care Unit (ICU)</option>
            <option value="HDU">High Dependency Unit (HDU)</option>
            <option value="DaycareDischarge">Daycare Discharge</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-medium text-[var(--rcv-text-muted)]">Target Bed / Room Number</label>
          <input className={oc.input} value={bed} onChange={(e) => setBed(e.target.value)} disabled={!canEdit || saving} />
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs font-medium text-[var(--rcv-text-muted)]">Escort Staff Name</label>
          <input className={oc.input} value={escort} onChange={(e) => setEscort(e.target.value)} disabled={!canEdit || saving} />
        </div>

        <div className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
          <p className="text-xs font-bold text-slate-800">Transfer Handover Safety Checklist</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={drains} onChange={(e) => setDrains(e.target.checked)} disabled={!canEdit || saving} className="h-4 w-4 rounded border-slate-300 text-[#0e3293]" />
              Drains Intact & Clamped
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={dressing} onChange={(e) => setDressing(e.target.checked)} disabled={!canEdit || saving} className="h-4 w-4 rounded border-slate-300 text-[#0e3293]" />
              Surgical Dressing Dry & Intact
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={ivLines} onChange={(e) => setIvLines(e.target.checked)} disabled={!canEdit || saving} className="h-4 w-4 rounded border-slate-300 text-[#0e3293]" />
              IV Lines & Infusions Secured
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={orders} onChange={(e) => setOrders(e.target.checked)} disabled={!canEdit || saving} className="h-4 w-4 rounded border-slate-300 text-[#0e3293]" />
              Signed Post-Op Orders Handed Over
            </label>
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs font-medium text-[var(--rcv-text-muted)]">Handover Notes</label>
          <textarea className={oc.input} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} disabled={!canEdit || saving} />
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs font-medium text-[var(--rcv-text-muted)]">Handover Nurse Name</label>
          <input className={oc.input} value={nurse} onChange={(e) => setNurse(e.target.value)} disabled={!canEdit || saving} />
        </div>
      </div>

      {canEdit && (
        <button type="button" onClick={save} disabled={saving} className={`${oc.btnPrimary} mt-5`}>
          {saving ? "Saving..." : "Confirm & Complete Transfer"}
        </button>
      )}
    </OtSectionLayout>
  );
}