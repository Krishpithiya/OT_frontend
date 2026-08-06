export interface Patient {
  uhid: string;
  fullName: string;
  dob: string;
  age: number;
  gender: string;
  bloodGroup: string;
  mobile: string;
  email: string;
}

export type PatientChartModule =
  | "reception"
  | "opd"
  | "ipd"
  | "icu"
  | "ot"
  | "radiology"
  | "billing"
  | "abdm"
  | "pmjay"
  | "lab"
  | "pharmacy";

export type EncounterStatus = "open" | "closed";

export type ChartTimelineCategory =
  | "vital"
  | "medication"
  | "note"
  | "order"
  | "result"
  | "procedure"
  | "plan"
  | "admission"
  | "visit"
  | "billing";

export type AttributionFilter = "all" | "vitals" | "medications" | "notes";

export interface PatientEncounter {
  encounterId: string;
  uhid: string;
  module: PatientChartModule;
  status: EncounterStatus;
  title: string;
  diagnosis: string;
  startedAt: string;
  endedAt: string | null;
  subtitle?: string;
  deepLink: string;
}

export interface ChartTimelineEvent {
  id: string;
  uhid: string;
  encounterId?: string;
  problemLabel?: string;
  module: PatientChartModule;
  category: ChartTimelineCategory;
  title: string;
  summary: string;
  actor: string;
  occurredAt: string;
  status: EncounterStatus | "draft";
  deepLink: string;
  payloadRef: string;
}

export interface ClinicalAttributionEntry {
  id: string;
  uhid: string;
  encounterId?: string;
  action: string;
  detail: string;
  actor: string;
  role?: string;
  timestamp: string;
  sourceModule: PatientChartModule;
  category: "vitals" | "medications" | "notes" | "other";
}

export interface ClinicalDocument {
  id: string;
  uhid: string;
  encounterId?: string;
  title: string;
  module: PatientChartModule;
  documentType: string;
  date: string;
  author: string;
  summary: string;
  deepLink: string;
  status: EncounterStatus;
}

export interface ProblemGroup {
  id: string;
  label: string;
  icdCode?: string;
  events: ChartTimelineEvent[];
}

export interface PatientChartSnapshot {
  latestVitals?: {
    bp: string;
    hr: string;
    spo2: string;
    recordedAt: string;
    source: string;
  };
  marDue: number;
  pendingLabs: number;
  dischargeReadiness?: string;
}

export interface PatientChart {
  patient: Patient;
  openEncounters: PatientEncounter[];
  closedEncounters: PatientEncounter[];
  timeline: ChartTimelineEvent[];
  problems: ProblemGroup[];
  documents: ClinicalDocument[];
  attribution: ClinicalAttributionEntry[];
  snapshot: PatientChartSnapshot;
  activeAdmissionId: string | null;
  activeIcuEncounterId: string | null;
}

export type PatientChartTab =
  | "overview"
  | "timeline"
  | "problems"
  | "vitals"
  | "drugs"
  | "surgery"
  | "documents"
  | "attribution";
