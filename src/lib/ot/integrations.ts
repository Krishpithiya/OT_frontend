import type { IntegrationPosting } from "@/types/ot";

export interface BillingBridgeResult {
  ok: boolean;
  reference: string | null;
  message: string;
}

export interface InventoryBridgeResult {
  ok: boolean;
  reference: string | null;
  itemsPosted: number;
}

export function postOtChargesToBilling(
  caseId: string,
  chargeTotal: number,
  patientUhid: string,
): BillingBridgeResult {
  const ref = `BILL-OT-${caseId}-${Date.now()}`;
  return {
    ok: true,
    reference: ref,
    message: `Posted ₹${chargeTotal.toLocaleString("en-IN")} to IPD bill for ${patientUhid}`,
  };
}

export function postConsumablesToInventory(
  caseId: string,
  items: { itemCode: string; qty: number }[],
): InventoryBridgeResult {
  return {
    ok: true,
    reference: `INV-OT-${caseId}-${Date.now()}`,
    itemsPosted: items.length,
  };
}

export function requestBloodReservation(caseId: string, units: { pcv: number; ffp: number }): IntegrationPosting {
  return {
    postingId: `BLOOD-REQ-${caseId}`,
    caseId,
    module: "blood",
    status: "posted",
    reference: `BB-RES-${Date.now()}`,
    payload: JSON.stringify(units),
    postedAt: new Date().toISOString(),
    error: null,
  };
}

export function dispatchSpecimenToPathology(specimenId: string, caseId: string): IntegrationPosting {
  return {
    postingId: `PATH-${specimenId}`,
    caseId,
    module: "pathology",
    status: "posted",
    reference: `LAB-SPEC-${Date.now()}`,
    payload: JSON.stringify({ specimenId }),
    postedAt: new Date().toISOString(),
    error: null,
  };
}

export function archiveNoteToMrd(caseId: string, noteText: string): IntegrationPosting {
  return {
    postingId: `MRD-${caseId}`,
    caseId,
    module: "mrd",
    status: "posted",
    reference: `MRD-OT-${Date.now()}`,
    payload: JSON.stringify({ length: noteText.length }),
    postedAt: new Date().toISOString(),
    error: null,
  };
}

export function linkCssdTrayToCase(trayId: string, caseId: string, cycleId: string) {
  return {
    linkId: `CSSD-LINK-${trayId}-${caseId}`,
    trayId,
    caseId,
    cycleId,
    dispatchedAt: new Date().toISOString(),
    returnedAt: null,
    indicatorVerified: true,
  };
}

export function issuePharmacyAnaesthesiaDrugs(caseId: string, drugs: string[]): IntegrationPosting {
  return {
    postingId: `PHARM-${caseId}`,
    caseId,
    module: "pharmacy",
    status: "posted",
    reference: `PH-OT-${Date.now()}`,
    payload: JSON.stringify(drugs),
    postedAt: new Date().toISOString(),
    error: null,
  };
}
