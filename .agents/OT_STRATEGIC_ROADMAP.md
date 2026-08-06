# OT Module — Strategic Roadmap (Master Reference)

> **Last Updated**: 2026-07-22
> **Status**: Phase 1 in progress

---

## Completed: OT Coordinator Role (14/14 screens ✅)

| # | Screen | Route | Status |
|---|--------|-------|--------|
| 1 | Today's Cases | `/ot/cases` | ✅ Live |
| 2 | Case Chart Hub | `/ot/cases/:caseId` | ✅ Live |
| 3 | Surgery Requests | `/ot/requests` | ✅ Live |
| 4 | OT Scheduling | `/ot/scheduling` | ✅ Live |
| 5 | Block Management | `/ot/blocks` | ✅ Live |
| 6 | Command Board | `/ot/schedule-board` | ✅ Live |
| 7 | Readiness Dashboard | `/ot/readiness` | ✅ Live |
| 8 | Patient Transport | `/ot/transport` | ✅ Live |
| 9 | Delays & Cancellations | `/ot/delays` | ✅ Live |
| 10 | Incidents Log | `/ot/incidents` | ✅ Live |
| 11 | OT Analytics | `/ot/analytics` | ✅ Live |
| 12 | Audit Timeline | `/ot/audit` | ✅ Live |
| 13 | Master Configuration | `/ot/admin/config` | ✅ Live |
| 14 | Utilization Report | `/ot/reports/utilization` | ✅ Live |

---

## Phase 1: Coordinator Gaps + actorRole Foundation

| # | Task | Route | Status |
|---|------|-------|--------|
| 1 | `actorRole` field on all backend models | Backend only | ⬜ |
| 2 | Staff/Team Assignment | `/ot/staff` | ⬜ |
| 3 | OT Charges / Billing Capture | `/ot/charges/[caseId]` | ⬜ |
| 4 | Consumables & Implant Logging | (Case Chart Hub section) | ⬜ |
| 5 | Specimen Tracking | (Case Chart Hub section) | ⬜ |
| 6 | In-app Notifications | Header bell + toasts | ⬜ |

### Design Decisions (Locked)
- Staff Assignment: **Per-room-per-shift + per-case** (real hospital flow)
- Charges: **Full line-item charge sheet** (room time + consumables + implants + fees)
- Notifications: **In-app toasts + persistent notification bell** (no FCM)

---

## Phase 2: Surgeon Workspace

| Moment | Screen | Status |
|--------|--------|--------|
| Pre-op | Consent explanation, laterality marking | ⬜ |
| Intra-op | WHO Time Out lead, critical events | ⬜ |
| Post-op | Operative Note dictation/finalize, Post-op Orders | ⬜ |

- Surgeon Dashboard: "My Cases Today" filtered by `primarySurgeonId`
- Post-op Orders screen: new backend model + component

---

## Phase 3: Anaesthetist Workspace

| Moment | Screen | Status |
|--------|--------|--------|
| Pre-op | PAC assessment, ASA grading, clearance | ⬜ |
| Intra-op | WHO Sign In, induction, vitals charting | ⬜ |
| Post-op | PACU handover, emergence notes | ⬜ |

- Anaesthetist Dashboard: "My Clearances Pending" + "My Cases Today"

---

## Phase 4: OT Nurse Workspace

| Moment | Screen | Status |
|--------|--------|--------|
| Pre-op | Pre-op checklist, patient receiving | ⬜ |
| Intra-op | WHO execution, counts, specimens, consumables, implants | ⬜ |
| Post-op | Nursing notes, PACU vitals, Aldrete scoring | ⬜ |

- Nurse Dashboard: "My Room Assignment" + count status + specimen pending

---

## Phase 5 (Optional): PACU/Recovery Nurse

- Aldrete scoring, recovery vitals, discharge/transfer
- Only split from OT Nurse if that screen gets too crowded

---

## Dependency Graph

```
Phase 1 (Gaps + actorRole)
  ├── Phase 2 (Surgeon) — needs actorRole on Consent, OpNote, WHO
  ├── Phase 3 (Anaesthetist) — needs actorRole on WHO, PAC
  └── Phase 4 (OT Nurse) — needs Consumables, Specimens, Counts from Phase 1
```

## Roles NOT being built yet
- CSSD, Blood Bank, Pathology, Store, Billing → become status-update integrations, not full role logins
