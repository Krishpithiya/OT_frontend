import type { OtCase } from "@/types/ot";
import { OtStatusBadge } from "./OtStatusBadge";

export function CaseSummaryCard({ c }: { c: OtCase }) {
  return (
    <div className="ot-case-card">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-lg font-bold">{c.patientName}</p>
          <p className="text-xs ot-case-card-muted">{c.uhid} · {c.ipdNo} · {c.wardBed}</p>
        </div>
        <OtStatusBadge status={c.status} />
      </div>
      <p className="mt-2 text-sm font-medium">{c.surgeryName}</p>
      <div className="mt-2 flex flex-wrap gap-2 text-xs ot-case-card-muted">
        <span className="ot-case-card-pill">{c.roomName}</span>
        <span className="ot-case-card-pill">{c.startTime}–{c.endTime}</span>
        <span className="ot-case-card-pill">{c.primarySurgeonName}</span>
        <span className="ot-case-card-pill">Phase: {c.phase}</span>
      </div>
      {c.relevantHistory && (
        <p className="icu-history-block mt-3 text-xs">{c.relevantHistory}</p>
      )}
    </div>
  );
}
