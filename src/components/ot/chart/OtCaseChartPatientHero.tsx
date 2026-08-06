"use client";

import type { OtCaseBoardDetail } from "@/lib/ot/mockStore";
import { getCaseProgressStats } from "@/lib/ot/otCaseWidgetStatus";
import { OtStatusBadge } from "../shared/OtStatusBadge";
import { specialtyClass } from "../otStyles";
import type { OtCase } from "@/types/ot";

export function OtCaseChartPatientHero({ detail }: { detail: OtCaseBoardDetail }) {
  const c: OtCase = detail.case;
  const stats = getCaseProgressStats(c.caseId, c);
  const isEmergency = c.category === "Emergency" || c.status === "Emergency";
  const hasBlockers = detail.readinessBlockers.length > 0 || detail.closureBlockers.length > 0;

  return (
    <header className={`ot-case-hero ${isEmergency ? "ot-case-hero-emergency" : ""}`}>
      <div className="ot-case-hero-main">
        <div className="ot-case-hero-topline">
          <span className="ot-case-room-badge">{c.roomName}</span>
          <span className="ot-case-time">{c.startTime}–{c.endTime}</span>
          <span className="ot-case-id">{c.uhid}</span>
        </div>

        <h1 className="ot-case-hero-name">{c.patientName}</h1>
        <p className="ot-case-hero-demo">
          {c.age}y · {c.gender} · {c.bloodGroup} · {c.wardBed}
        </p>

        <p className="ot-case-hero-surgery">{c.surgeryName}</p>
        <p className="ot-case-hero-team">
          {c.primarySurgeonName} · {c.anaesthetistName}
        </p>

        <div className="ot-case-hero-tags">
          <OtStatusBadge status={c.status} />
          <span className={`ot-case-tag ${specialtyClass(c.specialty)}`}>{c.specialty}</span>
          <span className="ot-case-tag ot-case-tag-phase">{c.phase}</span>
          {isEmergency && <span className="ot-case-tag ot-case-tag-alert">Emergency</span>}
        </div>
      </div>

      <div className="ot-case-hero-aside">
        <div className="ot-case-hero-progress-card">
          <p className="ot-case-hero-progress-label">Pathway progress</p>
          <div className="ot-case-hero-progress-bar-wrap">
            <div className="ot-case-hero-progress-bar" style={{ width: `${stats.percent}%` }} />
          </div>
          <p className="ot-case-hero-progress-meta">
            <strong>{stats.complete}</strong> of {stats.total} steps
            {stats.blocked > 0 && <span className="ot-case-hero-blocked"> · {stats.blocked} blocked</span>}
          </p>
        </div>

        <dl className="ot-case-hero-checklist">
          <div className={detail.preOpComplete ? "done" : ""}>
            <dt>Pre-op</dt>
            <dd>{detail.preOpComplete ? "Ready" : "Pending"}</dd>
          </div>
          <div className={detail.consentComplete ? "done" : ""}>
            <dt>Consent</dt>
            <dd>{detail.consentComplete ? "Signed" : "Pending"}</dd>
          </div>
          <div className={detail.anaesthesiaClearance === "Cleared" ? "done" : ""}>
            <dt>PAC</dt>
            <dd>{detail.anaesthesiaClearance ?? "—"}</dd>
          </div>
          <div>
            <dt>WHO</dt>
            <dd>
              {[detail.whoSignInComplete, detail.whoTimeOutComplete, detail.whoSignOutComplete].filter(Boolean).length}/3
            </dd>
          </div>
        </dl>
      </div>

      {hasBlockers && (
        <div className="ot-case-hero-alerts">
          {detail.readinessBlockers.map((b) => (
            <p key={b} className="ot-case-alert ot-case-alert-warn">{b}</p>
          ))}
          {detail.closureBlockers.map((b) => (
            <p key={b} className="ot-case-alert ot-case-alert-danger">{b}</p>
          ))}
        </div>
      )}

      {c.relevantHistory && (
        <p className="ot-case-hero-history">{c.relevantHistory}</p>
      )}
    </header>
  );
}
