"use client";

import { useRouter, usePathname } from "next/navigation";
import { ChevronDown, UserRound } from "lucide-react";
import { getCaseBoardDetails, getCaseById } from "@/lib/ot/mockStore";
import { useOtStore } from "@/store/otStore";
import { useOtRefresh } from "@/lib/ot/useOtData";

export function OtCaseSwitcher() {
  useOtRefresh(15000);
  const router = useRouter();
  const pathname = usePathname();
  const dateFilter = useOtStore((s) => s.dateFilter);
  const selectedCaseId = useOtStore((s) => s.selectedCaseId);
  const selectCase = useOtStore((s) => s.selectCase);

  const match = pathname.match(/^\/ot\/cases\/([^/?]+)/);
  const activeCaseId = match?.[1] ?? selectedCaseId;
  const activeCase = activeCaseId ? getCaseById(activeCaseId) : null;
  const cases = getCaseBoardDetails(dateFilter);

  if (!pathname.startsWith("/ot/cases")) return null;

  const onChange = (caseId: string) => {
    selectCase(caseId);
    const section = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("section") : null;
    router.push(section ? `/ot/cases/${caseId}?section=${section}` : `/ot/cases/${caseId}`);
  };

  return (
    <div className="ot-case-switcher hidden md:flex">
      <UserRound className="ot-case-switcher-icon h-3.5 w-3.5" aria-hidden />
      <select
        value={activeCaseId ?? ""}
        onChange={(e) => { if (e.target.value) onChange(e.target.value); }}
        className="ot-case-switcher-select"
        aria-label="Switch case"
      >
        <option value="" disabled>Select case…</option>
        {cases.map(({ case: c }) => (
          <option key={c.caseId} value={c.caseId}>
            {c.patientName} · {c.roomName} · {c.startTime}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--rcv-text-muted)]" aria-hidden />
      {activeCase && (
        <span className="ot-case-switcher-phase hidden lg:inline">{activeCase.phase}</span>
      )}
    </div>
  );
}
