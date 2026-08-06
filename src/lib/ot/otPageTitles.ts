import { caseSectionLabel, isValidCaseWidget } from "./otCaseSections";

const TITLES: Record<string, string> = {
  "/ot/cases": "Today's Cases",
  "/ot/requests": "Surgery Requests",
  "/ot/scheduling": "OT Scheduling",
  "/ot/blocks": "Block Management",
  "/ot/schedule-board": "Command Board",
  "/ot/transport": "Patient Transport",
  "/ot/readiness": "Pre-op Readiness",
  "/ot/delays": "Delays & Cancellations",
  "/ot/incidents": "Incidents",
  "/ot/analytics": "OT Analytics",
  "/ot/audit": "Audit Timeline",
  "/ot/admin/config": "Configuration",
  "/reports/ot-utilization": "Utilization Report",
};

export function getOtPageTitle(pathname: string, searchSection?: string | null): string {
  if (pathname.startsWith("/ot/cases/")) {
    if (searchSection && isValidCaseWidget(searchSection)) {
      return caseSectionLabel(searchSection);
    }
    return "Case Chart";
  }
  if (TITLES[pathname]) return TITLES[pathname];
  const match = Object.keys(TITLES).find((p) => pathname.startsWith(p));
  return match ? TITLES[match] : "OT Management";
}
