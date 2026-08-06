"use client";

import { useState, useEffect, useCallback } from "react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { OtPageHeader } from "../OtPageHeader";
import { oc } from "../otStyles";
import { Loader2, Download, Printer, FileText } from "lucide-react";

export function OtUtilizationReportView() {
  const dateFilter = useOtStore((s) => s.dateFilter);
  const showToast = useOtStore((s) => s.showToast);

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);
      const res = await otSchedulingService.getAnalytics(dateFilter);
      setData(res);
    } catch (err) {
      console.error("Failed to load utilization report:", err);
      showToast("Failed to load utilization report data", "error");
    } finally {
      setLoading(false);
    }
  }, [dateFilter, showToast]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (!data || !data.roomUtilization) return;
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Room Name,Booked Mins,Case Count,Occupancy Rate (%)\n";
    
    data.roomUtilization.forEach((r: any) => {
      csvContent += `"${r.roomName}",${r.bookedMins || 0},${r.caseCount || 0},${r.percent}%\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `OT_Utilization_Report_${dateFilter}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast("Report exported to CSV");
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        <span className="ml-2 text-sm text-slate-500">Generating utilization report...</span>
      </div>
    );
  }

  const roomData = data.roomUtilization || [];

  return (
    <div className={oc.pageFull}>
      <OtPageHeader
        title="OT Utilization Report"
        subtitle="Detailed room capacity analysis, idle hours, and exportable metrics"
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className={`${oc.btnSecondary} inline-flex items-center gap-1.5`}
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className={`${oc.btnPrimary} inline-flex items-center gap-1.5`}
            >
              <Printer className="h-4 w-4" />
              Print Report
            </button>
          </div>
        }
      />

      {/* Summary KPI Strip */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className={oc.kpiTile}>
          <p className={oc.kpiLabel}>Report Date</p>
          <p className="text-base font-bold text-slate-800 mt-1">{dateFilter}</p>
        </div>
        <div className={oc.kpiTile}>
          <p className={oc.kpiLabel}>Average Room Occupancy</p>
          <p className={oc.kpiValue}>{data.kpis?.otUtilizationPercent}%</p>
        </div>
        <div className={oc.kpiTile}>
          <p className={oc.kpiLabel}>Active Rooms</p>
          <p className={oc.kpiValue}>{roomData.length}</p>
        </div>
        <div className={oc.kpiTile}>
          <p className={oc.kpiLabel}>Cancellation Rate</p>
          <p className={oc.kpiValue}>{data.cancellationRate}%</p>
        </div>
      </div>

      {/* Printable Report Document Card */}
      <div className={`${oc.panel} p-6 print:shadow-none border border-slate-200`}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#0e3293]" />
              Operation Theatre Capacity & Occupancy Breakdown
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Based on standard 8-hour operating shift per room (480 mins capacity)
            </p>
          </div>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#0e3293]">
            Official Record
          </span>
        </div>

        {/* Room Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase tracking-wider">
                <th className="p-3">Room Name</th>
                <th className="p-3">Capacity (Mins)</th>
                <th className="p-3">Booked Duration</th>
                <th className="p-3">Idle Mins</th>
                <th className="p-3">Cases</th>
                <th className="p-3">Occupancy Rate</th>
                <th className="p-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {roomData.map((r: any) => {
                const booked = r.bookedMins || 0;
                const idle = Math.max(0, 480 - booked);
                const percent = r.percent || 0;
                
                let statusBadge = "bg-emerald-100 text-emerald-800";
                let statusLabel = "Optimal";
                if (percent >= 80) {
                  statusBadge = "bg-purple-100 text-purple-800";
                  statusLabel = "High Demand";
                } else if (percent < 30) {
                  statusBadge = "bg-amber-100 text-amber-800";
                  statusLabel = "Underutilized";
                }

                return (
                  <tr key={r.roomId} className="hover:bg-slate-50/50">
                    <td className="p-3 font-bold text-slate-900">{r.roomName}</td>
                    <td className="p-3">480 mins</td>
                    <td className="p-3 font-semibold text-[#0e3293]">{booked} mins</td>
                    <td className="p-3 text-slate-500">{idle} mins</td>
                    <td className="p-3 font-bold">{r.caseCount || 0}</td>
                    <td className="p-3 font-bold">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full bg-[#0e3293]" style={{ width: `${percent}%` }} />
                        </div>
                        <span>{percent}%</span>
                      </div>
                    </td>
                    <td className="p-3 text-right">
                      <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${statusBadge}`}>
                        {statusLabel}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Specialty Summary Table */}
        <div className="mt-8 border-t border-slate-200 pt-6">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide mb-3">
            Surgeries by Specialty Summary
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            {data.casesBySpecialty?.map((s: any) => (
              <div key={s.specialty} className="rounded-lg border border-slate-200 p-3 bg-slate-50">
                <p className="text-xs font-semibold text-slate-500">{s.specialty}</p>
                <p className="text-xl font-bold text-slate-800 mt-1">{s.count} Surgery Case{s.count > 1 ? "s" : ""}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}