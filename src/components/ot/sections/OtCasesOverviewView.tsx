"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, Search, Loader2, Stethoscope, Activity, Plus } from "lucide-react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";
import { OtCaseCard } from "../shared/OtCaseCard";
import { oc } from "../otStyles";
import type { OtCaseStatus } from "@/types/ot";

const STATUS_ORDER: Record<string, number> = {
  Emergency: 0,
  "In OT": 1,
  Closing: 2,
  "Prep in Progress": 3,
  Waiting: 4,
  Scheduled: 5,
  Delayed: 6,
  "In Recovery": 7,
  Completed: 8,
  Cancelled: 9,
};

type StatusFilter = "all" | "active" | OtCaseStatus;

const FILTER_CHIPS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "In OT", label: "In OT" },
  { id: "Prep in Progress", label: "Prep" },
  { id: "In Recovery", label: "PACU" },
  { id: "Completed", label: "Done" },
];

export function OtCasesOverviewView() {
  const router = useRouter();
  const dateFilter = useOtStore((s) => s.dateFilter);
  const selectCase = useOtStore((s) => s.selectCase);
  const showToast = useOtStore((s) => s.showToast);
  const role = useOtStore((s) => s.role);

  const [allCases, setAllCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(() => new Date());
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  // Track clinician names for dropdown selector
  const [clinicianNames, setClinicianNames] = useState<string[]>([]);
  const [selectedClinician, setSelectedClinician] = useState<string>("");

  const isSurgeon = role === "Surgeon" || role === "Assistant Surgeon";
  const isAnaesthetist = role === "Anaesthetist" || role === "Anaesthesia Technician";
  const isClinician = isSurgeon || isAnaesthetist;

  // Reset selected clinician when role changes
  useEffect(() => {
    if (!isClinician) {
      setSelectedClinician("");
    }
  }, [isClinician]);

  const fetchCases = useCallback(async () => {
    try {
      setLoading(true);
      const data = await otSchedulingService.getCasesForDate(dateFilter);
      // Sort by status priority then start time
      const sorted = [...data].sort(
        (a: any, b: any) =>
          (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9) ||
          (a.startTime || "").localeCompare(b.startTime || ""),
      );
      setAllCases(sorted);
      setLastUpdated(new Date());

      // Extract unique clinician names for dropdown selector
      if (isClinician) {
        const key = isAnaesthetist ? "anaesthetistName" : "primarySurgeonName";
        const names = [...new Set(sorted.map((c: any) => c[key] || c.primarySurgeonName).filter(Boolean))] as string[];
        setClinicianNames(names);
        if (!selectedClinician && names.length > 0) {
          setSelectedClinician(names[0]);
        }
      }
    } catch (error) {
      console.error("Failed to fetch cases:", error);
      showToast("Failed to load cases", "error");
    } finally {
      setLoading(false);
    }
  }, [dateFilter, showToast, isClinician, isAnaesthetist, selectedClinician]);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchCases();
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchCases]);

  // Cases filtered by assigned clinician (Surgeon or Anaesthetist)
  const clinicianFilteredCases = useMemo(() => {
    if (!isClinician || !selectedClinician) return allCases;
    if (isAnaesthetist) {
      return allCases.filter(
        (c: any) => c.anaesthetistName === selectedClinician || c.primarySurgeonName === selectedClinician
      );
    }
    return allCases.filter((c: any) => c.primarySurgeonName === selectedClinician);
  }, [allCases, isClinician, isAnaesthetist, selectedClinician]);

  const details = useMemo(() => {
    const q = query.trim().toLowerCase();
    return clinicianFilteredCases.filter((c: any) => {
      const matchesQuery = !q || [
        c.patientName, c.surgeryName, c.roomName, c.primarySurgeonName, c.anaesthetistName,
        c.uhid, c.caseId, c.caseNumber,
      ].some((v) => (v || "").toLowerCase().includes(q));
      if (!matchesQuery) return false;
      if (statusFilter === "all") return true;
      if (statusFilter === "active") return ["In OT", "Prep in Progress", "Closing", "Waiting"].includes(c.status);
      return c.status === statusFilter;
    });
  }, [clinicianFilteredCases, query, statusFilter]);

  // KPI summary computed from filtered cases
  const baseCases = clinicianFilteredCases;
  const total = baseCases.length;
  const inOt = baseCases.filter((c: any) => c.status === "In OT" || c.status === "Closing").length;
  const completed = baseCases.filter((c: any) => c.status === "Completed").length;

  // Clinician-specific KPIs
  const consentPending = baseCases.filter((c: any) => !c.progress?.consentSigned).length;
  const pacPending = baseCases.filter((c: any) => !c.progress?.pacDone && !c.progress?.anaesthesiaClearance).length;
  const active = baseCases.filter((c: any) => ["In OT", "Prep in Progress", "Closing", "Waiting"].includes(c.status)).length;
  const delayed = baseCases.filter((c: any) => c.status === "Delayed").length;

  const openCase = (caseId: string) => {
    selectCase(caseId);
    router.push(`/ot/cases/${caseId}`);
  };

  return (
    <div className={oc.pageFull}>
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={oc.heading}>
            {isClinician ? (
              <span className="inline-flex items-center gap-2">
                {isAnaesthetist ? (
                  <Activity className="h-6 w-6 text-[#0e3293]" />
                ) : (
                  <Stethoscope className="h-6 w-6 text-[#0e3293]" />
                )}
                My Cases Today
              </span>
            ) : (
              "Today\u2019s Cases"
            )}
          </h1>
          <p className="ot-page-subtitle mt-1">
            {isClinician
              ? `${selectedClinician || "Select clinician"} · ${dateFilter}`
              : `${dateFilter} · select a patient to open the full perioperative chart`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* Clinician selector */}
          {isClinician && clinicianNames.length > 1 && (
            <select
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
              value={selectedClinician}
              onChange={(e) => setSelectedClinician(e.target.value)}
            >
              {clinicianNames.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Live
          </span>
          <span className="text-xs text-[var(--rcv-text-muted)]">
            {lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </span>
          <button
            type="button"
            onClick={fetchCases}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            title="Refresh now"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => router.push("/ot/requests")}
            className="inline-flex items-center gap-1 rounded-lg bg-[#0e3293] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0b2875]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Request
          </button>
        </div>
      </header>

      {/* KPI Summary Strip */}
      {isClinician ? (
        /* ── Clinician-specific KPI strip ── */
        <div className={`${oc.kpiStrip} mb-5`}>
          <div className={oc.kpiTile}>
            <p className={oc.kpiLabel}>My Cases</p>
            <p className={oc.kpiValue}>{total}</p>
          </div>
          {isAnaesthetist ? (
            <div className={pacPending > 0 ? oc.kpiTileAccent : oc.kpiTile}>
              <p className={oc.kpiLabel}>PAC Pending</p>
              <p className={`${oc.kpiValue} ${pacPending > 0 ? "text-amber-600" : ""}`}>{pacPending}</p>
            </div>
          ) : (
            <div className={consentPending > 0 ? oc.kpiTileAccent : oc.kpiTile}>
              <p className={oc.kpiLabel}>Consent Pending</p>
              <p className={`${oc.kpiValue} ${consentPending > 0 ? "text-amber-600" : ""}`}>{consentPending}</p>
            </div>
          )}
          <div className={oc.kpiTile}>
            <p className={oc.kpiLabel}>In OT</p>
            <p className={oc.kpiValue}>{inOt}</p>
          </div>
          <div className={oc.kpiTile}>
            <p className={oc.kpiLabel}>Completed</p>
            <p className={oc.kpiValue}>{completed}</p>
          </div>
        </div>
      ) : (
        /* ── Coordinator KPI strip ── */
        <div className={`${oc.kpiStrip} mb-5`}>
          <div className={oc.kpiTile}>
            <p className={oc.kpiLabel}>Scheduled</p>
            <p className={oc.kpiValue}>{total}</p>
          </div>
          <div className={oc.kpiTileAccent}>
            <p className={oc.kpiLabel}>In OT</p>
            <p className={oc.kpiValue}>{inOt}</p>
          </div>
          <div className={oc.kpiTile}>
            <p className={oc.kpiLabel}>Active</p>
            <p className={`${oc.kpiValue} ${active > 0 ? "text-amber-600" : ""}`}>{active}</p>
          </div>
          <div className={oc.kpiTile}>
            <p className={oc.kpiLabel}>Delayed</p>
            <p className={`${oc.kpiValue} ${delayed > 0 ? "text-amber-600" : ""}`}>{delayed}</p>
          </div>
          <div className={oc.kpiTile}>
            <p className={oc.kpiLabel}>Completed</p>
            <p className={oc.kpiValue}>{completed}</p>
          </div>
        </div>
      )}

      <div className="ot-case-toolbar mb-5">
        <div className="ot-case-search-wrap">
          <Search className="h-4 w-4 text-[var(--rcv-text-muted)]" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isClinician ? "Search patient, surgery, room…" : "Search patient, surgery, room, surgeon…"}
            className="ot-case-search-input"
            aria-label="Search cases"
          />
        </div>
        <div className="ot-filter-chips" role="tablist" aria-label="Filter cases">
          {FILTER_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              role="tab"
              aria-selected={statusFilter === chip.id}
              onClick={() => setStatusFilter(chip.id)}
              className={`ot-filter-chip ${statusFilter === chip.id ? "ot-filter-chip-active" : ""}`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {loading && allCases.length === 0 ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--rcv-text-muted)]" />
          <span className="ml-2 text-sm text-[var(--rcv-text-muted)]">Loading cases...</span>
        </div>
      ) : details.length === 0 ? (
        <div className={`${oc.panel} py-16 text-center text-[var(--rcv-text-muted)]`}>
          {clinicianFilteredCases.length === 0
            ? isClinician
              ? `No cases assigned to ${selectedClinician || "you"} on ${dateFilter}`
              : `No cases scheduled for ${dateFilter}`
            : "No cases match your search or filter"}
        </div>
      ) : (
        <>
          <p className="mb-3 text-xs text-[var(--rcv-text-muted)]">
            Showing {details.length} of {clinicianFilteredCases.length} cases
            {isClinician && allCases.length > clinicianFilteredCases.length && (
              <span className="text-slate-400"> ({allCases.length} total across all clinicians)</span>
            )}
          </p>
          <div className="icu-bed-board-grid">
            {details.map((c: any) => (
              <OtCaseCard
                key={c._id || c.caseId || c.caseNumber}
                caseData={c}
                onSelect={() => openCase(c.caseId || c.caseNumber || c._id)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
