import { ws } from "@/lib/hms/workspaceStyles";

export const oc = {
  ...ws,
  page: "relative z-[1] space-y-5",
  pageFull: "relative z-[1] w-full min-w-0 space-y-5",
  heading: "ot-page-title",
  subheading: "text-sm font-semibold text-[var(--rcv-text)]",
  panel: "ot-panel",
  btnPrimary: "ot-btn-primary",
  btnSecondary: "ot-btn-secondary",
  btnSmPrimary: "ot-btn-primary px-3 py-1.5 text-xs",
  btnSmGhost: "ot-btn-secondary px-3 py-1.5 text-xs",
  btnGhost: ws.btnGhost,
  input: ws.input,
  statCard: "ot-kpi-card",
  tabActive: "ot-tab-active",
  tabInactive: "ot-tab-inactive",
  kpiStrip: "grid grid-cols-2 gap-3 sm:grid-cols-5",
  kpiTile: "ot-kpi-card",
  kpiTileAccent: "ot-kpi-card ot-kpi-card-accent",
  kpiLabel: "ot-kpi-label",
  kpiValue: "ot-kpi-value",
  caseCard: "ot-case-card block",
  table: ws.table,
  tableHead: ws.tableHead,
  tableRow: ws.tableRow,
  link: "font-semibold text-[#0e3293] underline decoration-[#0e3293]/30 underline-offset-2 hover:decoration-[#0e3293]",
  specialtyGeneral: "ot-specialty-general",
  specialtyOrtho: "ot-specialty-ortho",
  specialtyCardio: "ot-specialty-cardio",
  specialtyObs: "ot-specialty-obs",
  specialtyNeuro: "ot-specialty-neuro",
  specialtyUrology: "ot-specialty-urology",
  specialtyEmergency: "ot-specialty-emergency ot-emergency-pulse",
};

export function specialtyClass(specialty: string): string {
  const map: Record<string, string> = {
    "General Surgery": oc.specialtyGeneral,
    Orthopaedics: oc.specialtyOrtho,
    Cardiothoracic: oc.specialtyCardio,
    "Obstetrics/Gynae": oc.specialtyObs,
    Neurosurgery: oc.specialtyNeuro,
    Urology: oc.specialtyUrology,
    Emergency: oc.specialtyEmergency,
  };
  return map[specialty] ?? oc.specialtyGeneral;
}
