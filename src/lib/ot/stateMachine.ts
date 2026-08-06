import type { OtCaseLifecycleState, OtCaseStatus, OtPhase, WhoChecklistType } from "@/types/ot";

const VALID_TRANSITIONS: Record<OtCaseLifecycleState, OtCaseLifecycleState[]> = {
  Requested: ["PreOpPending", "Cancelled", "EmergencyFastTrack"],
  PreOpPending: ["PreOpReady", "Cancelled", "Delayed"],
  PreOpReady: ["CheckedIn", "Cancelled", "Delayed"],
  CheckedIn: ["SignInComplete", "Cancelled"],
  SignInComplete: ["InductionStarted", "Cancelled"],
  InductionStarted: ["TimeOutComplete"],
  TimeOutComplete: ["Incision"],
  Incision: ["Closing"],
  Closing: ["SignOutComplete"],
  SignOutComplete: ["PacuAdmitted", "DocumentationPending"],
  PacuAdmitted: ["PacuReady"],
  PacuReady: ["Transferred", "DocumentationPending"],
  Transferred: ["DocumentationPending", "BillingPending"],
  DocumentationPending: ["BillingPending", "Closed"],
  BillingPending: ["Closed"],
  Closed: [],
  Delayed: ["PreOpPending", "PreOpReady", "CheckedIn", "Cancelled"],
  Cancelled: [],
  EmergencyFastTrack: ["SignInComplete", "InductionStarted"],
};

export function canTransition(from: OtCaseLifecycleState, to: OtCaseLifecycleState): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

export function lifecycleToStatus(state: OtCaseLifecycleState): OtCaseStatus {
  const map: Partial<Record<OtCaseLifecycleState, OtCaseStatus>> = {
    Requested: "Scheduled",
    PreOpPending: "Scheduled",
    PreOpReady: "Waiting",
    CheckedIn: "Waiting",
    SignInComplete: "Prep in Progress",
    InductionStarted: "Prep in Progress",
    TimeOutComplete: "In OT",
    Incision: "In OT",
    Closing: "Closing",
    SignOutComplete: "Closing",
    PacuAdmitted: "In Recovery",
    PacuReady: "In Recovery",
    Transferred: "In Recovery",
    DocumentationPending: "In Recovery",
    BillingPending: "Completed",
    Closed: "Completed",
    Delayed: "Delayed",
    Cancelled: "Cancelled",
    EmergencyFastTrack: "Emergency",
  };
  return map[state] ?? "Scheduled";
}

export function lifecycleToPhase(state: OtCaseLifecycleState): OtPhase {
  const map: Partial<Record<OtCaseLifecycleState, OtPhase>> = {
    Requested: "Pre-op",
    PreOpPending: "Pre-op",
    PreOpReady: "Pre-op",
    CheckedIn: "Pre-op",
    SignInComplete: "Sign In",
    InductionStarted: "Sign In",
    TimeOutComplete: "Time Out",
    Incision: "Surgery",
    Closing: "Surgery",
    SignOutComplete: "Sign Out",
    PacuAdmitted: "Recovery",
    PacuReady: "Recovery",
    Transferred: "Recovery",
    DocumentationPending: "Recovery",
    BillingPending: "Completed",
    Closed: "Completed",
    Delayed: "Pre-op",
    Cancelled: "Pre-op",
    EmergencyFastTrack: "Sign In",
  };
  return map[state] ?? "Pre-op";
}

export function whoCompleteTarget(type: WhoChecklistType): OtCaseLifecycleState {
  const map: Record<WhoChecklistType, OtCaseLifecycleState> = {
    SignIn: "SignInComplete",
    TimeOut: "TimeOutComplete",
    SignOut: "SignOutComplete",
  };
  return map[type];
}

export const HARD_SAFETY_RULES = {
  inductionRequiresSignIn: true,
  incisionRequiresTimeOut: true,
  closeRequiresSignOut: true,
  countMismatchBlocksClose: true,
  unlabeledSpecimenBlocksClose: true,
  finalizedNotesImmutable: true,
} as const;
