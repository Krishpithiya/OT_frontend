import type { OtRole } from "@/types/ot";
import type { OtCaseWidgetId } from "./otCaseSections";

/**
 * Mapping of Section Widget IDs to their designated owner role(s) based on OT clinical flow:
 * 
 * 1. Surgeon -> Intra-op Charting (10), Operative Notes (16)
 * 2. OT Coordinator -> Consent (2), Patient Transport (5), ICU/Ward Transfer (19), OT Charges (20), Case Closure (21), Incidents (22)
 * 3. Anaesthetist -> Anaesthesia Assessment (3), Anaesthesia Record (8)
 * 4. OT Nurse -> Pre-op Checklist (4), WHO Sign In (6), Instrument Scan (7), WHO Time Out (9), Nursing Notes (11), Count Reconciliation (12), Implants (13), Specimens (14), WHO Sign Out (15)
 * 5. PACU Nurse -> Recovery (17), Post-op Orders (18)
 */
export const SECTION_ROLE_MAP: Record<OtCaseWidgetId, OtRole[]> = {
  "readiness": ["OT Coordinator", "OT Nurse"],
  "consent": ["OT Coordinator"],
  "anaesthesia-assessment": ["Anaesthetist"],
  "pre-op": ["OT Nurse"],
  "transport": ["OT Coordinator"],
  "who-sign-in": ["OT Nurse"],
  "instruments": ["OT Nurse"],
  "anaesthesia": ["Anaesthetist"],
  "who-time-out": ["OT Nurse"],
  "intra-op": ["Surgeon"],
  "nursing-notes": ["OT Nurse"],
  "counts": ["OT Nurse"],
  "implants": ["OT Nurse"],
  "specimens": ["OT Nurse"],
  "who-sign-out": ["OT Nurse"],
  "operative-notes": ["Surgeon"],
  "recovery": ["PACU Nurse"],
  "post-op-orders": ["PACU Nurse"],
  "transfer": ["OT Coordinator"],
  "charges": ["OT Coordinator"],
  "closure": ["OT Coordinator"],
  "incidents": ["OT Coordinator"],
  "audit": [], // Audit timeline is read-only for everyone
};

/**
 * Check if the active navbar role is permitted to edit a section.
 */
export function canRoleEditSection(role: OtRole | null, sectionId: OtCaseWidgetId): boolean {
  if (!role) return true; // Fallback if no role is active
  const allowed = SECTION_ROLE_MAP[sectionId];
  if (!allowed || allowed.length === 0) return false;
  return allowed.includes(role);
}

/**
 * Get the human-readable owner role name for read-only banners.
 */
export function getSectionOwnerRoleName(sectionId: OtCaseWidgetId): string {
  const allowed = SECTION_ROLE_MAP[sectionId];
  if (!allowed || allowed.length === 0) return "System / Read-Only";
  return allowed.join(" or ");
}