import type { AuditLogEntry, OtAuditAction } from "@/types/ot";

let auditSeq = 1;

export function createAuditEntry(
  entityType: string,
  entityId: string,
  action: OtAuditAction,
  actorId: string,
  actorName: string,
  before: unknown,
  after: unknown,
  reason?: string,
): AuditLogEntry {
  return {
    auditId: `AUD-${String(auditSeq++).padStart(6, "0")}`,
    entityType,
    entityId,
    action,
    actorId,
    actorName,
    beforeJson: before != null ? JSON.stringify(before) : null,
    afterJson: after != null ? JSON.stringify(after) : null,
    timestamp: new Date().toISOString(),
    reason,
  };
}

export function resetAuditSeq(n: number) {
  auditSeq = n;
}
