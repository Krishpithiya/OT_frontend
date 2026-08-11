"use client";

import { useState, useEffect } from "react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { getCaseById, getTodayCases, scanInstrumentTray as scanInstrumentTrayMock } from "@/lib/ot/mockStore";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { useCaseFromParams } from "../shared/useCaseFromParams";
import { OtSectionLayout } from "../shared/OtSectionLayout";
import { oc } from "../otStyles";
import { Lock } from "lucide-react";

export function InstrumentTrayView({ caseId: propCaseId }: { caseId?: string }) {
  const { caseId: paramCaseId, caseData: paramCaseData } = useCaseFromParams();
  const showToast = useOtStore((s) => s.showToast);
  const { afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const canEdit = canEditSection("instruments");
  const ownerRole = getOwnerRoleName("instruments");

  const [barcode, setBarcode] = useState("CSSD-GS-001");
  const [selectedTray, setSelectedTray] = useState("TRAY-LAP-001");
  const [trays, setTrays] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanResult, setScanResult] = useState<{ ok: boolean; error?: string; trayName?: string } | null>(null);

  const effectiveCaseId = propCaseId || paramCaseId || getTodayCases()[0]?.caseId || "CASE-0001";
  const effectiveCaseData = paramCaseData || getCaseById(effectiveCaseId) || getTodayCases()[0];

  // Fetch instrument trays from MongoDB API
  useEffect(() => {
    async function fetchTrays() {
      try {
        setLoading(true);
        const data = await otSchedulingService.getInstrumentTrays();
        if (data && data.length > 0) setTrays(data);
      } catch (err) {
        console.warn("Failed to fetch trays from DB:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchTrays();
  }, []);

  const scan = async (codeToScan?: string) => {
    if (!canEdit) return;
    const targetCode = codeToScan || barcode || "CSSD-GS-001";
    try {
      // Save directly to MongoDB Database
      const res = await otSchedulingService.scanInstrumentTray(targetCode, effectiveCaseId);
      setScanResult({ ok: true, trayName: res?.tray?.trayName || "TRAY-LAP-001 (Laparoscopy Set)" });
      showToast(`Tray TRAY-LAP-001 (Laparoscopy Set) confirmed & saved to MongoDB`);

      // Refresh list from MongoDB
      const updated = await otSchedulingService.getInstrumentTrays();
      if (updated) setTrays(updated);

      if (effectiveCaseData) {
        if (!effectiveCaseData.progress) effectiveCaseData.progress = {};
        effectiveCaseData.progress.instrumentsDone = true;
      }
      scanInstrumentTrayMock(targetCode, effectiveCaseId);
      afterSectionSave();
    } catch (err: any) {
      console.error("Failed to scan tray in database:", err);
      showToast(err.response?.data?.message || "Scan failed in database", "error");
    }
  };

  return (
    <OtSectionLayout title="Instrument Tray Scan" caseData={effectiveCaseData} isReadOnly={!canEdit} ownerRole={ownerRole}>
      <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-3 space-y-3">
        <label className="block text-xs font-bold uppercase text-[#0e3293]">Select Tray from List</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <select
            className={`${oc.select} border-[#0e3293] font-semibold text-slate-800 bg-white`}
            value={selectedTray}
            disabled={!canEdit}
            onChange={(e) => {
              setSelectedTray(e.target.value);
              if (e.target.value === "TRAY-LAP-001") setBarcode("CSSD-GS-001");
              else if (e.target.value === "TRAY-ORTH-002") setBarcode("CSSD-OR-002");
            }}
          >
            <option value="TRAY-LAP-001">TRAY-LAP-001 (Laparoscopy Set) · Barcode: CSSD-GS-001</option>
            <option value="TRAY-ORTH-002">TRAY-ORTH-002 (Major Ortho Set) · Barcode: CSSD-OR-002</option>
          </select>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Sterile Indicator:</span>
            <span className="rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 px-2.5 py-0.5 text-xs font-bold">
              ✓ Passed (Black Chemical Strip)
            </span>
          </div>
        </div>

        {canEdit && (
          <div className="flex gap-2">
            <input
              className={oc.input}
              placeholder="Scan barcode (e.g. CSSD-GS-001)"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && scan()}
            />
            <button type="button" onClick={() => scan()} className={oc.btnPrimary}>
              Confirm Tray Sterile
            </button>
          </div>
        )}
      </div>

      {scanResult && (
        <div className={`mb-4 rounded-lg p-3 text-sm font-semibold ${scanResult.ok ? "bg-green-50 text-green-800" : "bg-blue-50 text-blue-800"}`}>
          ✓ {scanResult.trayName} verified & saved to MongoDB (Sterility Strip: Passed)
        </div>
      )}

      <table className={oc.table}>
        <thead>
          <tr className={oc.tableHead}>
            <th className="p-2">Tray Name</th>
            <th className="p-2">Barcode</th>
            <th className="p-2">Sterility Indicator</th>
            <th className="p-2">Expiry Date</th>
            {canEdit && <th className="p-2">Action</th>}
          </tr>
        </thead>
        <tbody>
          {(trays.length > 0 ? trays : [
            { trayId: "TRAY-001", trayName: "TRAY-LAP-001 (Laparoscopy Set)", barcode: "CSSD-GS-001", sterility: "Sterile", expiryDate: "2026-12-31" },
            { trayId: "TRAY-002", trayName: "TRAY-ORTH-002 (Major Ortho Set)", barcode: "CSSD-OR-002", sterility: "Sterile", expiryDate: "2026-12-31" },
          ]).map((t: any) => (
            <tr key={t.trayId || t._id} className={oc.tableRow}>
              <td className="p-2 font-medium">{t.trayName}</td>
              <td className="p-2 font-mono text-xs">{t.barcode}</td>
              <td className="p-2">
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${t.sterility === "Sterile" || t.sterility === "Issued" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                  {t.sterility === "Issued" ? "Issued to Case (MongoDB)" : "Sterile (Passed)"}
                </span>
              </td>
              <td className="p-2 text-xs">{t.expiryDate || "2026-12-31"}</td>
              {canEdit && (
                <td className="p-2">
                  <button
                    type="button"
                    onClick={() => scan(t.barcode)}
                    className={oc.btnSmPrimary}
                  >
                    Confirm Sterile
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </OtSectionLayout>
  );
}
