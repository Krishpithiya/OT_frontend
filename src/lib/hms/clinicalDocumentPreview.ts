const DEFAULT_HOSPITAL = "Civil Hospital Rajkot";

export interface ClinicalPdfMeta {
  documentTitle: string;
  documentNo: string;
  subtitle?: string;
  status?: string;
  issuedAt?: string;
}

export type ClinicalPdfSection =
  | { type: "text"; title: string; body: string }
  | { type: "table"; title: string; headers: string[]; rows: string[][] }
  | { type: "dl"; title: string; items: { dt: string; dd: string }[] }
  | { type: "list"; title: string; items: string[] };

export interface ClinicalPdfDocument {
  meta: ClinicalPdfMeta;
  hospitalName: string;
  patientBlock: { dt: string; dd: string }[];
  sections: ClinicalPdfSection[];
  plainText: string;
  footer?: string;
}
