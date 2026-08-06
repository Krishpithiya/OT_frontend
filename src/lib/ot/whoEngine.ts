import type { ChecklistItem, OtWhoChecklist, WhoChecklistType } from "@/types/ot";

export interface WhoValidationResult {
  canComplete: boolean;
  hardBlockers: string[];
  softWarnings: string[];
}

const HARD_ITEMS: Record<WhoChecklistType, string[]> = {
  SignIn: [
    "Identity confirmed",
    "Site marked and agreed",
    "Consent confirmed",
    "Pulse oximeter on patient",
    "Known allergy",
  ],
  TimeOut: [
    "Confirm patient, site, procedure",
    "Antibiotic prophylaxis given",
    "Nursing confirms sterility",
  ],
  SignOut: [
    "Procedure name confirmed",
    "Instrument count correct",
    "Sponge count correct",
    "Needle count correct",
  ],
};

const SOFT_ITEMS: Record<WhoChecklistType, string[]> = {
  SignIn: ["Difficult airway/aspiration risk", "Risk of blood loss >500ml", "Team members introduced"],
  TimeOut: ["Team pause before incision", "Essential imaging displayed", "Anticipated critical events", "Surgeon reviews critical steps"],
  SignOut: ["Specimen labelled", "Equipment problems addressed", "Recovery concerns reviewed"],
};

function itemBlocked(item: ChecklistItem, hardLabels: string[]): boolean {
  if (!hardLabels.includes(item.label)) return false;
  return item.answer !== "Yes" && item.answer !== "NA";
}

function itemWarning(item: ChecklistItem, softLabels: string[]): boolean {
  if (!softLabels.includes(item.label)) return false;
  return item.answer === "No";
}

export function validateWhoChecklist(
  checklist: OtWhoChecklist,
  options?: { hasSpecimens?: boolean; allowOverride?: boolean },
): WhoValidationResult {
  const hardBlockers: string[] = [];
  const softWarnings: string[] = [];
  const hard = HARD_ITEMS[checklist.type];
  const soft = SOFT_ITEMS[checklist.type];

  for (const item of checklist.items) {
    if (itemBlocked(item, hard)) {
      hardBlockers.push(`${item.label}: must be Yes or NA`);
    }
    if (itemWarning(item, soft)) {
      softWarnings.push(`${item.label}: answered No`);
    }
  }

  if (checklist.type === "SignOut" && options?.hasSpecimens) {
    const specimenItem = checklist.items.find((i) => i.label === "Specimen labelled");
    if (specimenItem && specimenItem.answer !== "Yes") {
      hardBlockers.push("Specimen labelled: required when specimens collected");
    }
  }

  const allSigned = checklist.signatures.every((s) => s.signedAt);
  if (!allSigned) hardBlockers.push("All required signatures pending");

  const unanswered = checklist.items.filter((i) => i.answer === null);
  if (unanswered.length) hardBlockers.push(`${unanswered.length} checklist item(s) unanswered`);

  const canComplete =
    (hardBlockers.length === 0 || options?.allowOverride === true) &&
    (checklist.overridden === true || hardBlockers.length === 0 || options?.allowOverride === true);

  return {
    canComplete: canComplete && unanswered.length === 0,
    hardBlockers: checklist.overridden ? [] : hardBlockers,
    softWarnings,
  };
}

export function enrichWhoItems(type: WhoChecklistType): ChecklistItem[] {
  const whoItems: Record<WhoChecklistType, string[]> = {
    SignIn: ["Identity confirmed", "Site marked and agreed", "Consent confirmed", "Pulse oximeter on patient", "Known allergy", "Difficult airway/aspiration risk", "Risk of blood loss >500ml", "Team members introduced"],
    TimeOut: ["Team pause before incision", "Confirm patient, site, procedure", "Antibiotic prophylaxis given", "Essential imaging displayed", "Anticipated critical events", "Nursing confirms sterility", "Surgeon reviews critical steps"],
    SignOut: ["Procedure name confirmed", "Instrument count correct", "Sponge count correct", "Needle count correct", "Specimen labelled", "Equipment problems addressed", "Recovery concerns reviewed"],
  };
  const hard = HARD_ITEMS[type];
  const soft = SOFT_ITEMS[type];
  return whoItems[type].map((label, i) => ({
    id: `${i}`,
    label,
    answer: null,
    remarks: "",
    blockerType: hard.includes(label) ? "hard" : soft.includes(label) ? "soft" : undefined,
  }));
}
