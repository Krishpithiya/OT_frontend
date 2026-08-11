"use client";

import { useState, useEffect, useCallback } from "react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { getCaseById } from "@/lib/ot/mockStore";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { useCaseFromParams } from "../shared/useCaseFromParams";
import { oc } from "../otStyles";
import { Loader2, Lock } from "lucide-react";

export function PostOpOrdersView({ caseId }: { caseId: string }) {
  const { caseData } = useCaseFromParams();
  const showToast = useOtStore((s) => s.showToast);
  const { afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const canEdit = canEditSection("post-op-orders");
  const ownerRole = getOwnerRoleName("post-op-orders");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [instructions, setInstructions] = useState("");
  const [diet, setDiet] = useState("");
  const [activity, setActivity] = useState("");
  const [meds, setMeds] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const data = await otSchedulingService.getPostOpOrders(caseId);
      if (data) {
        if (data.instructions?.length) setInstructions(data.instructions.join("\n"));
        if (data.dietOrders) setDiet(data.dietOrders);
        if (data.activityOrders) setActivity(data.activityOrders);
        if (data.medicationOrders) setMeds(data.medicationOrders);

        if (caseData) {
          caseData.progress = { ...(caseData.progress || {}), postOpOrdersDone: true };
        }
        const storeCase = getCaseById(caseId);
        if (storeCase) {
          storeCase.progress = { ...(storeCase.progress || {}), postOpOrdersDone: true };
        }
      }
    } catch (err) {
      console.error("Failed to load post-op orders:", err);
    } finally {
      setLoading(false);
    }
  }, [caseId, caseData]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const save = async () => {
    if (!canEdit) return;
    try {
      setSaving(true);
      await otSchedulingService.savePostOpOrders({
        caseId,
        instructions: instructions.split("\n").filter(Boolean),
        dietOrders: diet,
        activityOrders: activity,
        medicationOrders: meds,
        authoredBy: "Attending Surgeon",
      });

      if (caseData) {
        caseData.progress = { ...(caseData.progress || {}), postOpOrdersDone: true };
      }
      const storeCase = getCaseById(caseId);
      if (storeCase) {
        storeCase.progress = { ...(storeCase.progress || {}), postOpOrdersDone: true };
      }

      showToast("Post-op orders saved to MongoDB");
      afterSectionSave();
    } catch (err) {
      console.error(err);
      showToast("Failed to save post-op orders", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
        <span className="ml-2 text-sm text-slate-500">Loading post-op orders...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-lg font-bold">Post-op Instructions</h2>
        {!canEdit && (
          <div className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
            <Lock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
            <span>Read-Only Mode (Editable by <strong>{ownerRole}</strong>)</span>
          </div>
        )}
      </div>

      <div className="grid gap-3">
        <label className="text-sm">
          Nursing Instructions
          <textarea
            className={oc.input}
            rows={4}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            disabled={!canEdit || saving}
          />
        </label>
        <label className="text-sm">
          Diet
          <textarea
            className={oc.input}
            rows={2}
            value={diet}
            onChange={(e) => setDiet(e.target.value)}
            disabled={!canEdit || saving}
          />
        </label>
        <label className="text-sm">
          Activity
          <textarea
            className={oc.input}
            rows={2}
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            disabled={!canEdit || saving}
          />
        </label>
        <label className="text-sm">
          Medications
          <textarea
            className={oc.input}
            rows={3}
            value={meds}
            onChange={(e) => setMeds(e.target.value)}
            disabled={!canEdit || saving}
          />
        </label>
      </div>

      {canEdit && (
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className={`${oc.btnPrimary} mt-4`}
        >
          {saving ? "Saving..." : "Save Orders"}
        </button>
      )}
    </div>
  );
}