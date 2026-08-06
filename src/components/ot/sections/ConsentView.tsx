"use client";

import { useState, useEffect, useCallback } from "react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { getCaseById } from "@/lib/ot/mockStore";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { useCaseFromParams } from "../shared/useCaseFromParams";
import { oc } from "../otStyles";
import { Loader2 } from "lucide-react";

export function ConsentView({ caseId }: { caseId: string }) {
  const { caseData } = useCaseFromParams();
  const showToast = useOtStore((s) => s.showToast);
  const { afterSectionSave } = useOtCaseSectionNav();

  const [existing, setExisting] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [signedBy, setSignedBy] = useState("Patient");
  const [witness, setWitness] = useState("Dr. Sharma");
  const [type, setType] = useState<"Surgical" | "Anaesthesia" | "Blood">("Surgical");
  const [submitting, setSubmitting] = useState(false);

  const fetchConsents = useCallback(async () => {
    try {
      setLoading(true);
      const data = await otSchedulingService.getConsents(caseId);
      setExisting(data || []);

      if (data && data.length > 0) {
        if (caseData) {
          caseData.progress = { ...(caseData.progress || {}), consentSigned: true };
        }
        const storeCase = getCaseById(caseId);
        if (storeCase) {
          storeCase.progress = { ...(storeCase.progress || {}), consentSigned: true };
        }
      }
    } catch (error) {
      console.error("Failed to fetch consents:", error);
      showToast("Failed to load existing consents", "error");
    } finally {
      setLoading(false);
    }
  }, [caseId, caseData, showToast]);

  useEffect(() => {
    fetchConsents();
  }, [fetchConsents]);

  const capture = async () => {
    if (!witness || !signedBy) {
      showToast("Witness and Signed By are required fields", "error");
      return;
    }
    try {
      setSubmitting(true);
      await otSchedulingService.saveConsent(caseId, {
        consentType: type,
        signedBy,
        witnessName: witness,
        documentUrl: null,
      });

      if (caseData) {
        caseData.progress = { ...(caseData.progress || {}), consentSigned: true };
      }
      const storeCase = getCaseById(caseId);
      if (storeCase) {
        storeCase.progress = { ...(storeCase.progress || {}), consentSigned: true };
      }

      showToast(`${type} consent recorded in MongoDB`);
      await fetchConsents(); // Refresh list
      afterSectionSave(); // Advance to next clinical step
    } catch (error) {
      console.error("Failed to record consent:", error);
      showToast("Failed to record consent", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
        <span className="ml-2 text-xs text-slate-500">Loading consents...</span>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-4 text-lg font-bold">Consent Management</h2>
      {existing.length > 0 && (
        <div className="mb-4 space-y-2">
          {existing.map((c) => (
            <div key={c._id || c.consentId} className={`${oc.panel} text-sm`}>
              {c.consentType} v{c.version || 1} — signed by {c.signedBy} at {new Date(c.signedAt).toLocaleString("en-IN")}
            </div>
          ))}
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">
          Consent Type
          <select className={oc.input} value={type} onChange={(e) => setType(e.target.value as typeof type)}>
            <option value="Surgical">Surgical</option>
            <option value="Anaesthesia">Anaesthesia</option>
            <option value="Blood">Blood</option>
          </select>
        </label>
        <label className="text-sm">
          Signed By
          <input className={oc.input} value={signedBy} onChange={(e) => setSignedBy(e.target.value)} disabled={submitting} />
        </label>
        <label className="text-sm sm:col-span-2">
          Witness
          <input className={oc.input} value={witness} onChange={(e) => setWitness(e.target.value)} disabled={submitting} />
        </label>
      </div>
      <button 
        type="button" 
        onClick={capture} 
        disabled={submitting}
        className={`${oc.btnPrimary} mt-4`}
      >
        {submitting ? <Loader2 className="mr-1 inline h-4 w-4 animate-spin" /> : null}
        Record Consent
      </button>
    </div>
  );
}