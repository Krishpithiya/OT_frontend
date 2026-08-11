"use client";

import { useState, useEffect, useCallback } from "react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { getCaseById } from "@/lib/ot/mockStore";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { useCaseFromParams } from "../shared/useCaseFromParams";
import { oc } from "../otStyles";
import { Loader2, Plus, AlertTriangle, CheckCircle2, Lock } from "lucide-react";

const DEFAULT_ITEMS = [
  { name: "Gauze Sponges (10x10)", category: "Sponge", initialCount: 10, addedCount: 0, closingCount: 10 },
  { name: "Abdominal Mops", category: "Sponge", initialCount: 5, addedCount: 0, closingCount: 5 },
  { name: "Artery Forceps", category: "Instrument", initialCount: 12, addedCount: 0, closingCount: 12 },
  { name: "Suture Needles", category: "Sharps", initialCount: 6, addedCount: 0, closingCount: 6 },
];

export function CountReconciliationView({ caseId }: { caseId: string }) {
  const { caseData } = useCaseFromParams();
  const showToast = useOtStore((s) => s.showToast);
  const { afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const canEdit = canEditSection("counts");
  const ownerRole = getOwnerRoleName("counts");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [items, setItems] = useState<any[]>(DEFAULT_ITEMS);
  const [mismatchReason, setMismatchReason] = useState("");
  const [scrubNurse, setScrubNurse] = useState("Scrub Nurse Priya");
  const [circulatingNurse, setCirculatingNurse] = useState("Circulating Nurse Anita");

  const fetchCounts = useCallback(async () => {
    if (!caseId) return;
    try {
      setLoading(true);
      const data = await otSchedulingService.getCounts(caseId);
      if (data && data.items?.length > 0) {
        setItems(data.items);
        if (data.mismatchReason) setMismatchReason(data.mismatchReason);
        if (data.scrubNurseName) setScrubNurse(data.scrubNurseName);
        if (data.circulatingNurseName) setCirculatingNurse(data.circulatingNurseName);
      }
    } catch (err) {
      console.error("Failed to load counts:", err);
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts]);

  const updateItem = (idx: number, field: string, val: any) => {
    if (!canEdit) return;
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  };

  const addItem = () => {
    if (!canEdit) return;
    setItems((prev) => [
      ...prev,
      { name: "New Item", category: "Sponge", initialCount: 0, addedCount: 0, closingCount: 0 },
    ]);
  };

  const hasMismatch = items.some(
    (item) => Number(item.initialCount) + Number(item.addedCount || 0) !== Number(item.closingCount)
  );

  const save = async () => {
    if (!canEdit) return;
    try {
      setSaving(true);
      await otSchedulingService.saveCounts({
        caseId,
        items,
        scrubNurseName: scrubNurse,
        circulatingNurseName: circulatingNurse,
        mismatchReason: hasMismatch ? mismatchReason : "",
      });

      if (caseData) {
        if (!caseData.progress) caseData.progress = {};
        caseData.progress.countsDone = !hasMismatch;
      }
      const storeCase = getCaseById(caseId);
      if (storeCase) {
        if (!storeCase.progress) storeCase.progress = {};
        storeCase.progress.countsDone = !hasMismatch;
      }

      showToast(hasMismatch ? "Count mismatch recorded" : "Surgical counts verified & saved to MongoDB");
      afterSectionSave();
    } catch (err) {
      console.error(err);
      showToast("Failed to save count reconciliation", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
        <span className="ml-2 text-sm text-slate-500">Loading surgical counts...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-lg font-bold">Surgical Count Reconciliation</h2>
        <div className="flex items-center gap-2">
          {!canEdit && (
            <div className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
              <Lock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              <span>Read-Only Mode (Editable by <strong>{ownerRole}</strong>)</span>
            </div>
          )}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              hasMismatch ? "bg-red-100 text-red-800 ring-1 ring-red-300" : "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300"
            }`}
          >
            {hasMismatch ? (
              <>
                <AlertTriangle className="h-4 w-4 text-red-600" /> Count Mismatch Detected
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> All Counts Balanced
              </>
            )}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className={oc.table}>
          <thead>
            <tr className={oc.tableHead}>
              <th className="p-2">Item Name</th>
              <th className="p-2">Category</th>
              <th className="p-2 text-center">Initial Count</th>
              <th className="p-2 text-center">Added Count</th>
              <th className="p-2 text-center">Closing Count</th>
              <th className="p-2 text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => {
              const expected = Number(item.initialCount) + Number(item.addedCount || 0);
              const balanced = expected === Number(item.closingCount);
              return (
                <tr key={idx} className={oc.tableRow}>
                  <td className="p-2">
                    <input
                      className={oc.input}
                      value={item.name}
                      onChange={(e) => updateItem(idx, "name", e.target.value)}
                      disabled={!canEdit || saving}
                    />
                  </td>
                  <td className="p-2">
                    <select
                      className={oc.input}
                      value={item.category}
                      onChange={(e) => updateItem(idx, "category", e.target.value)}
                      disabled={!canEdit || saving}
                    >
                      <option value="Sponge">Sponge</option>
                      <option value="Instrument">Instrument</option>
                      <option value="Sharps">Sharps</option>
                    </select>
                  </td>
                  <td className="p-2 text-center">
                    <input
                      type="number"
                      className="w-16 rounded border p-1 text-center text-sm"
                      value={item.initialCount}
                      onChange={(e) => updateItem(idx, "initialCount", Number(e.target.value))}
                      disabled={!canEdit || saving}
                    />
                  </td>
                  <td className="p-2 text-center">
                    <input
                      type="number"
                      className="w-16 rounded border p-1 text-center text-sm"
                      value={item.addedCount}
                      onChange={(e) => updateItem(idx, "addedCount", Number(e.target.value))}
                      disabled={!canEdit || saving}
                    />
                  </td>
                  <td className="p-2 text-center">
                    <input
                      type="number"
                      className="w-16 rounded border p-1 text-center text-sm"
                      value={item.closingCount}
                      onChange={(e) => updateItem(idx, "closingCount", Number(e.target.value))}
                      disabled={!canEdit || saving}
                    />
                  </td>
                  <td className="p-2 text-center">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        balanced ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700 font-extrabold animate-pulse"
                      }`}
                    >
                      {balanced ? "Balanced" : `Mismatch (${item.closingCount - expected})`}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {canEdit && (
        <button type="button" onClick={addItem} className={`${oc.btnSecondary} mt-3 text-xs inline-flex items-center gap-1`}>
          <Plus className="h-3.5 w-3.5" /> Add Count Item
        </button>
      )}

      {hasMismatch && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
          <p className="text-xs font-bold text-red-800">
            ⚠️ Hard Blocker: Count mismatch detected. Case closure will be blocked until resolved.
          </p>
          <label className="mt-2 block text-xs font-semibold text-red-700">
            Mismatch Explanation / Action Taken:
            <textarea
              className={`${oc.input} mt-1`}
              rows={2}
              placeholder="e.g. Recount performed, X-ray ordered to rule out retained sponge..."
              value={mismatchReason}
              onChange={(e) => setMismatchReason(e.target.value)}
              disabled={!canEdit || saving}
            />
          </label>
        </div>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-medium text-slate-600">
          Scrub Nurse Sign-off
          <input className={oc.input} value={scrubNurse} onChange={(e) => setScrubNurse(e.target.value)} disabled={!canEdit || saving} />
        </label>
        <label className="text-xs font-medium text-slate-600">
          Circulating Nurse Sign-off
          <input className={oc.input} value={circulatingNurse} onChange={(e) => setCirculatingNurse(e.target.value)} disabled={!canEdit || saving} />
        </label>
      </div>

      {canEdit && (
        <button type="button" onClick={save} disabled={saving} className={`${oc.btnPrimary} mt-5`}>
          {saving ? "Saving..." : "Verify & Save Counts"}
        </button>
      )}
    </div>
  );
}