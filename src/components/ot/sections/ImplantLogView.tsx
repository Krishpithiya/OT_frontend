"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { getImplants } from "@/lib/ot/mockStore";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { CasePickerLanding } from "../shared/CasePickerLanding";
import { useCaseFromParams } from "../shared/useCaseFromParams";
import { OtSectionLayout } from "../shared/OtSectionLayout";
import { oc } from "../otStyles";
import { Loader2 } from "lucide-react";

export function ImplantLogView() {
  const params = useParams();
  const paramCaseId = typeof params?.caseId === "string" ? params.caseId : null;
  const { caseId, caseData } = useCaseFromParams();

  const showToast = useOtStore((s) => s.showToast);
  const { afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const canEdit = canEditSection("implants");
  const ownerRole = getOwnerRoleName("implants");

  const [selectedImplant, setSelectedImplant] = useState("");
  const [site, setSite] = useState("");
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const implants = getImplants();
  const targetCaseId = paramCaseId || caseId;

  const fetchLogs = useCallback(async () => {
    if (!targetCaseId) return;
    try {
      setLoading(true);
      const data = await otSchedulingService.getImplantLogs(targetCaseId);
      const list = data ?? [];
      setLogs(list);
      if (list.length > 0) {
        if (caseData) {
          if (!caseData.progress) caseData.progress = {};
          caseData.progress.implantsDone = true;
        }
      }
    } catch (err) {
      console.error("Failed to load implant logs:", err);
    } finally {
      setLoading(false);
    }
  }, [targetCaseId, caseData]);

  useEffect(() => {
    if (targetCaseId) {
      fetchLogs();
    }
  }, [targetCaseId, fetchLogs]);

  if (!paramCaseId) return <CasePickerLanding title="Implant / Prosthesis Log" basePath="/ot/implants" />;
  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /><span className="ml-2 text-sm text-slate-500">Loading implant logs...</span></div>;

  const log = async () => {
    if (!canEdit || !targetCaseId) return;
    if (!selectedImplant || !site) { showToast("Select implant and site", "error"); return; }
    
    const impObj = implants.find((i) => i.implantId === selectedImplant);
    const impName = impObj ? `${impObj.name} — ${impObj.size}` : selectedImplant;

    try {
      await otSchedulingService.logImplant({
        caseId: targetCaseId,
        implantName: impName,
        batchNo: impObj?.batchNo || `BATCH-${Date.now().toString().slice(-6)}`,
        udi: impObj?.udi || `UDI-${Date.now().toString().slice(-8)}`,
        size: impObj?.size || "",
        implantedSite: site,
        implantedBy: caseData?.primarySurgeonName || "Surgeon",
      });

      if (caseData) {
        if (!caseData.progress) caseData.progress = {};
        caseData.progress.implantsDone = true;
      }

      showToast("Implant logged and charge added");
      setSite("");
      await fetchLogs();
      afterSectionSave();
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Failed to log implant", "error");
    }
  };

  return (
    <OtSectionLayout title="Implant / Prosthesis Log" caseData={caseData} isReadOnly={!canEdit} ownerRole={ownerRole}>
      {canEdit && (
        <div className="mb-4 grid gap-2 sm:grid-cols-3">
          <select className={oc.select} value={selectedImplant} onChange={(e) => setSelectedImplant(e.target.value)}>
            <option value="">Select implant…</option>
            {implants.map((i) => <option key={i.implantId} value={i.implantId}>{i.name} — {i.size}</option>)}
          </select>
          <input className={oc.input} placeholder="Implanted site" value={site} onChange={(e) => setSite(e.target.value)} />
          <button type="button" onClick={log} className={oc.btnPrimary}>Log Implant</button>
        </div>
      )}
      <table className={oc.table}>
        <thead><tr className={oc.tableHead}><th className="p-2">Implant</th><th className="p-2">Batch</th><th className="p-2">UDI</th><th className="p-2">Site</th><th className="p-2">By</th></tr></thead>
        <tbody>
          {logs.map((l, idx) => (
            <tr key={l._id || l.logId || idx} className={oc.tableRow}>
              <td className="p-2">{l.implantName}</td>
              <td className="p-2 font-mono text-xs">{l.batchNo}</td>
              <td className="p-2 font-mono text-xs">{l.udi}</td>
              <td className="p-2">{l.implantedSite}</td>
              <td className="p-2">{l.implantedBy}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </OtSectionLayout>
  );
}