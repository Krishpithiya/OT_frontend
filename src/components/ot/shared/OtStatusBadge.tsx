import type { OtCaseStatus } from "@/types/ot";

const STATUS_CLASS: Record<string, string> = {
  Waiting: "ot-status-waiting",
  "Prep in Progress": "ot-status-prep",
  "In OT": "ot-status-inot",
  Closing: "ot-status-closing",
  "In Recovery": "ot-status-recovery",
  Completed: "ot-status-completed",
  Delayed: "ot-status-delayed",
  Cancelled: "ot-status-cancelled",
  Scheduled: "ot-status-scheduled",
  Emergency: "ot-status-emergency",
};

export function OtStatusBadge({ status, large }: { status: OtCaseStatus | string; large?: boolean }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 font-bold ${large ? "text-sm px-4 py-1.5" : "text-[10px]"} ${STATUS_CLASS[status] ?? "ot-status-scheduled"}`}>
      {status}
    </span>
  );
}
