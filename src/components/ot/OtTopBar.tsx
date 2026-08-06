"use client";

import { OtNotificationBell } from "./OtNotificationBell";
import { useEffect, useState } from "react";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { WorkspaceRoleSwitcher } from "@/components/hms/shared/WorkspaceRoleSwitcher";
import { WorkspaceCompactTopBar, WorkspaceContextToggle } from "@/components/hms/shared/WorkspaceCompactTopBar";
import { GlobalPatientSearch } from "@/components/patient/GlobalPatientSearch";
import { WorkspaceLiveStat } from "@/components/hms/shared/WorkspaceLiveStat";
import { OtCaseSwitcher } from "@/components/ot/shared/OtCaseSwitcher";
import { useOtStore } from "@/store/otStore";
import { useAuthStore } from "@/store/authStore";
import { OT_ROLES } from "@/lib/ot/otRoleConfig";
import { getOtPageTitle } from "@/lib/ot/otPageTitles";
import type { OtRole } from "@/types/ot";
import { getBoardSummary, getCaseById } from "@/lib/ot/mockStore";
import { useOtRefresh } from "@/lib/ot/useOtData";
import { oc } from "./otStyles";

export function OtTopBar() {
  useOtRefresh(30000);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const role = useOtStore((s) => s.role);
  const dateFilter = useOtStore((s) => s.dateFilter);
  const setDateFilter = useOtStore((s) => s.setDateFilter);
  const contextOpen = useOtStore((s) => s.contextPanelOpen);
  const toggleContext = useOtStore((s) => s.toggleContextPanel);
  const setRole = useOtStore((s) => s.setRole);
  const selectedCaseId = useOtStore((s) => s.selectedCaseId);
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, []);

  const effectiveRole: OtRole = role ?? "OT Coordinator";
  const summary = getBoardSummary(dateFilter);
  const section = searchParams.get("section");
  const pageTitle = getOtPageTitle(pathname, section);
  const caseMatch = pathname.match(/^\/ot\/cases\/([^/?]+)/);
  const caseData = caseMatch ? getCaseById(caseMatch[1]) : selectedCaseId ? getCaseById(selectedCaseId) : null;
  const metaParts = [dateFilter, time, user?.displayName ?? "Staff"];
  if (caseData && pathname.startsWith("/ot/cases/")) {
    metaParts.unshift(`${caseData.roomName} · ${caseData.startTime}`);
  }

  const handleRoleChange = (newRole: OtRole) => {
    setRole(newRole);
    if (newRole === "Surgeon" || newRole === "Assistant Surgeon" || newRole === "Anaesthetist" || newRole === "Anaesthesia Technician") {
      router.push("/ot/cases");
    }
  };

  return (
    <WorkspaceCompactTopBar
      className="ot-module-topbar"
      moduleLabel="OT"
      pageTitle={pageTitle}
      actions={(
        <>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-xs hover:border-[#0e3293] focus:border-[#0e3293] focus:outline-none cursor-pointer"
            aria-label="Schedule date"
          />
          <WorkspaceRoleSwitcher role={effectiveRole} roles={OT_ROLES} onChange={handleRoleChange} className="[&_select]:!py-1 [&_select]:text-[11px] [&_select]:bg-blue-50 [&_select]:text-[#0e3293]" />
          <OtNotificationBell />
          <WorkspaceContextToggle open={contextOpen} onToggle={toggleContext} />
        </>
      )}
    />
  );
}
