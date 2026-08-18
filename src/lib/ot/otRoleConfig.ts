import type { RoleId } from "@/types/hms";
import type { OtRole, OtPhase } from "@/types/ot";
import type { LucideIcon } from "lucide-react";
import {
  Calendar, LayoutDashboard, BarChart3, FilePlus, Blocks, Truck,
  AlertTriangle, History, Settings, Users, ClipboardList, Receipt, Package, TestTube,
} from "lucide-react";
import { PHASE_SECTION, caseHubSectionUrl } from "./otCaseSections";

export interface OtNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Highlight as the main entry point (case-first UX) */
  primary?: boolean;
  badge?: "cases" | "blockers" | "active";
}

export interface OtNavGroup {
  title: string;
  items: OtNavItem[];
}

export interface RoleWorkspace {
  label: string;
  description: string;
  homeHref: string;
  navGroups: OtNavGroup[];
}

/**
 * Sidebar = workspace navigation only.
 * Per-case clinical modules (pre-op, WHO, counts, notes, etc.) live on the case chart hub.
 */
export const OT_NAV_GROUPS: OtNavGroup[] = [
  {
    title: "Clinical",
    items: [
      { href: "/ot/cases", label: "Today's Cases", icon: Users, primary: true, badge: "cases" },
    ],
  },
  {
    title: "Operations",
    items: [
      { href: "/ot/requests", label: "Surgery Requests", icon: FilePlus },
      { href: "/ot/scheduling", label: "OT Scheduling", icon: Calendar },
      { href: "/ot/blocks", label: "Block Management", icon: Blocks },
      { href: "/ot/schedule-board", label: "Command Board", icon: LayoutDashboard, badge: "active" },
      { href: "/ot/readiness", label: "Readiness Dashboard", icon: ClipboardList, badge: "blockers" },
      { href: "/ot/transport", label: "Patient Transport", icon: Truck },
      { href: "/ot/staff", label: "Staff Assignment", icon: Users },
      { href: "/ot/charges", label: "OT Charges", icon: Receipt },
      { href: "/ot/implants", label: "Implant Traceability", icon: Package },
      { href: "/ot/specimens", label: "Specimen Tracking", icon: TestTube },
    ],
  },
  {
    title: "Insights & Admin",
    items: [
      { href: "/ot/analytics", label: "OT Analytics", icon: BarChart3 },
      { href: "/ot/reports/utilization", label: "Utilization Report", icon: BarChart3 },
      { href: "/ot/delays", label: "Delays & Cancellations", icon: AlertTriangle },
      { href: "/ot/incidents", label: "Incidents", icon: AlertTriangle },
      { href: "/ot/audit", label: "Audit Timeline", icon: History },
      { href: "/ot/admin/config", label: "Configuration", icon: Settings },
    ],
  },
];

export const OT_ROLES: OtRole[] = [
  "OT Coordinator",
  "Surgeon",
  "Anaesthetist",
  "OT Nurse",
  "PACU Nurse",
];

const ALL_PREFIXES = [
  "/ot/cases",
  ...OT_NAV_GROUPS.flatMap((g) => g.items.map((i) => i.href)),
  // Legacy module routes still redirect into case hub
  "/ot/pre-op", "/ot/who", "/ot/anaesthesia", "/ot/anaesthesia-assessment",
  "/ot/nursing-notes", "/ot/intra-op", "/ot/counts", "/ot/recovery", "/ot/operative-notes",
  "/ot/consent", "/ot/transfer", "/ot/post-op-orders", "/ot/charges",
  "/ot/instruments", "/ot/implants", "/ot/specimens",
];

const CLINICAL_PREFIXES = [
  "/ot/cases", "/ot/schedule-board", "/ot/readiness", "/ot/transport",
  "/ot/pre-op", "/ot/who", "/ot/anaesthesia", "/ot/anaesthesia-assessment",
  "/ot/nursing-notes", "/ot/intra-op", "/ot/counts", "/ot/recovery", "/ot/operative-notes",
  "/ot/consent", "/ot/transfer", "/ot/post-op-orders", "/ot/charges",
  "/ot/instruments", "/ot/implants", "/ot/specimens",
];

const CASE_AND_OPS = OT_NAV_GROUPS.filter((g) => g.title !== "Insights & Admin");
const CASE_POST_OP = OT_NAV_GROUPS.filter((g) => ["Clinical", "Operations"].includes(g.title));
const CASE_TRANSPORT = OT_NAV_GROUPS.filter((g) => ["Clinical", "Operations"].includes(g.title));
const CASE_TECH = OT_NAV_GROUPS.filter((g) => ["Clinical", "Operations"].includes(g.title));
const CASE_BILLING = OT_NAV_GROUPS.filter((g) => ["Clinical", "Operations", "Insights & Admin"].includes(g.title));

/** Surgeon sees only: My Cases + Command Board (read-only for case status awareness) */
const SURGEON_NAV: OtNavGroup[] = [
  {
    title: "Clinical",
    items: [
      { href: "/ot/cases", label: "My Cases Today", icon: Users, primary: true, badge: "cases" },
    ],
  },
  {
    title: "Operations",
    items: [
      { href: "/ot/requests", label: "Surgery Requests", icon: FilePlus },
      { href: "/ot/schedule-board", label: "Command Board", icon: LayoutDashboard, badge: "active" },
    ],
  },
];

/** Anaesthetist sees: My Cases + Command Board + Readiness Dashboard */
const ANAESTHETIST_NAV: OtNavGroup[] = [
  {
    title: "Clinical",
    items: [
      { href: "/ot/cases", label: "My Cases Today", icon: Users, primary: true, badge: "cases" },
    ],
  },
  {
    title: "Operations",
    items: [
      { href: "/ot/schedule-board", label: "Command Board", icon: LayoutDashboard, badge: "active" },
      { href: "/ot/readiness", label: "Readiness Dashboard", icon: ClipboardList, badge: "blockers" },
    ],
  },
];

/** OT Nurse sees: My Cases + Command Board + Readiness Dashboard + Staff Assignment */
const NURSE_NAV: OtNavGroup[] = [
  {
    title: "Clinical",
    items: [
      { href: "/ot/cases", label: "My Cases Today", icon: Users, primary: true, badge: "cases" },
    ],
  },
  {
    title: "Operations",
    items: [
      { href: "/ot/schedule-board", label: "Command Board", icon: LayoutDashboard, badge: "active" },
      { href: "/ot/readiness", label: "Readiness Dashboard", icon: ClipboardList, badge: "blockers" },
      { href: "/ot/staff", label: "Staff Assignment", icon: Users },
    ],
  },
];

/** PACU Nurse sees: My Cases + Command Board + Readiness Dashboard */
const PACU_NAV: OtNavGroup[] = [
  {
    title: "Clinical",
    items: [
      { href: "/ot/cases", label: "My Cases Today", icon: Users, primary: true, badge: "cases" },
    ],
  },
  {
    title: "Operations",
    items: [
      { href: "/ot/schedule-board", label: "Command Board", icon: LayoutDashboard, badge: "active" },
      { href: "/ot/readiness", label: "Readiness Dashboard", icon: ClipboardList, badge: "blockers" },
      { href: "/ot/transport", label: "Patient Transport", icon: Truck },
    ],
  },
];

export const ROLE_WORKSPACES: Record<OtRole, RoleWorkspace> = {
  "OT Coordinator": { label: "OT Coordinator", description: "Scheduling and coordination", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  Surgeon: { label: "Surgeon", description: "Surgical documentation", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  "Assistant Surgeon": { label: "Assistant Surgeon", description: "Assist documentation", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  Anaesthetist: { label: "Anaesthetist", description: "Anaesthesia and WHO", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  "Anaesthesia Technician": { label: "Anaesthesia Tech", description: "Anaesthesia charting", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  "OT Nurse": { label: "OT Nurse", description: "Perioperative nursing", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  "Scrub Nurse": { label: "Scrub Nurse", description: "Counts and specimens", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  "Circulating Nurse": { label: "Circulating Nurse", description: "WHO and consumables", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  "PACU Nurse": { label: "PACU Nurse", description: "Recovery care", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  "ICU Nurse": { label: "ICU Nurse", description: "ICU transfer", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  "Ward Nurse": { label: "Ward Nurse", description: "Transport", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  "OT Technician": { label: "OT Technician", description: "Instruments and implants", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  "Implant Coordinator": { label: "Implant Coordinator", description: "Implant traceability", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  "Billing User": { label: "Billing", description: "OT charges", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  "Store User": { label: "Store", description: "Consumables", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  "CSSD User": { label: "CSSD", description: "Tray traceability", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  "Blood Bank User": { label: "Blood Bank", description: "Blood coordination", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  "Pathology User": { label: "Pathology", description: "Specimens", homeHref: "/ot/cases", navGroups: OT_NAV_GROUPS },
  "OT Manager": { label: "OT Manager", description: "Operations oversight", homeHref: "/ot/analytics", navGroups: OT_NAV_GROUPS },
  Admin: { label: "Admin", description: "Full access", homeHref: "/ot/analytics", navGroups: OT_NAV_GROUPS },
};

export const ROLE_ALLOWED_PREFIXES: Record<OtRole, string[]> = {
  "OT Coordinator": ALL_PREFIXES,
  Surgeon: ALL_PREFIXES,
  "Assistant Surgeon": ALL_PREFIXES,
  Anaesthetist: ALL_PREFIXES,
  "Anaesthesia Technician": ALL_PREFIXES,
  "OT Nurse": ALL_PREFIXES,
  "Scrub Nurse": ALL_PREFIXES,
  "Circulating Nurse": ALL_PREFIXES,
  "PACU Nurse": ALL_PREFIXES,
  "ICU Nurse": ALL_PREFIXES,
  "Ward Nurse": ALL_PREFIXES,
  "OT Technician": ALL_PREFIXES,
  "Implant Coordinator": ALL_PREFIXES,
  "Billing User": ALL_PREFIXES,
  "Store User": ALL_PREFIXES,
  "CSSD User": ALL_PREFIXES,
  "Blood Bank User": ALL_PREFIXES,
  "Pathology User": ALL_PREFIXES,
  "OT Manager": ALL_PREFIXES,
  Admin: ALL_PREFIXES,
};

export function getDefaultOtRoleForAuth(roleId?: RoleId): OtRole {
  switch (roleId) {
    case "doctor": return "Surgeon";
    case "anaes": return "Anaesthetist";
    case "nurse":
    case "nurse_head": return "OT Nurse";
    case "ot_tech": return "OT Technician";
    case "admin": return "Admin";
    case "billing": return "Billing User";
    default: return "OT Coordinator";
  }
}

export function isRouteAllowedForRole(pathname: string, role: OtRole): boolean {
  const prefixes = ROLE_ALLOWED_PREFIXES[role] ?? ALL_PREFIXES;
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export function getPhaseRoute(phase: OtPhase, caseId?: string): string {
  if (caseId) {
    return caseHubSectionUrl(caseId, PHASE_SECTION[phase]);
  }
  return "/ot/cases";
}

export const OT_CAPABILITIES: Record<string, OtRole[]> = {
  "ot:who:sign_in": ["Anaesthetist", "Circulating Nurse", "OT Nurse", "Surgeon"],
  "ot:who:time_out": ["Surgeon", "Anaesthetist", "Scrub Nurse", "OT Nurse"],
  "ot:who:sign_out": ["Surgeon", "Scrub Nurse", "Circulating Nurse", "Anaesthetist"],
  "ot:note:generate": ["Surgeon", "Assistant Surgeon"],
  "ot:note:finalize": ["Surgeon"],
  "ot:checklist:override": ["OT Manager", "Admin"],
  "ot:count:override": ["OT Manager", "Admin"],
  "ot:billing:post": ["Billing User", "Admin"],
  "ot:audit:export": ["OT Manager", "Admin"],
};
