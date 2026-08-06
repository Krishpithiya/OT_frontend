import { cn } from "@/lib/utils";

const STATUS_MAP: Record<string, { label: string; className: string; pulse?: boolean }> = {
  Waiting: { label: "Waiting", className: "bg-amber-50 text-amber-800 border-amber-200" },
  "In Progress": { label: "In Progress", className: "bg-blue-50 text-blue-800 border-blue-200" },
  Done: { label: "Done", className: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  Cancelled: { label: "Cancelled", className: "bg-slate-100 text-slate-600 border-slate-200" },
  Scheduled: { label: "Scheduled", className: "bg-blue-50 text-blue-800 border-blue-200" },
  Confirmed: { label: "Confirmed", className: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  "Checked-in": { label: "Checked-in", className: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  "No-show": { label: "No-show", className: "bg-red-50 text-red-700 border-red-200" },
  Rescheduled: { label: "Rescheduled", className: "bg-amber-50 text-amber-800 border-amber-200" },
  "Pending Confirmation": { label: "Pending", className: "bg-amber-50 text-amber-800 border-amber-200" },
  Active: { label: "Active", className: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  Exited: { label: "Exited", className: "bg-slate-100 text-slate-600 border-slate-200" },
  Overstay: { label: "Overstay", className: "bg-amber-50 text-amber-800 border-amber-200" },
  Emergency: { label: "Emergency", className: "bg-red-50 text-red-700 border-red-200", pulse: true },
  Urgent: { label: "Urgent", className: "bg-red-50 text-red-700 border-red-200", pulse: true },
  Normal: { label: "Normal", className: "bg-slate-100 text-slate-700 border-slate-200" },
  Senior: { label: "Senior", className: "bg-blue-50 text-blue-800 border-blue-200" },
  "Differently-abled": { label: "Differently-abled", className: "bg-violet-50 text-violet-800 border-violet-200" },
  "Waiting for Nurse": { label: "Waiting for Nurse", className: "bg-amber-50 text-amber-800 border-amber-200" },
  "Vitals Done": { label: "Vitals Done", className: "bg-blue-50 text-blue-800 border-blue-200" },
  "Waiting for Doctor": { label: "Waiting for Doctor", className: "bg-amber-50 text-amber-800 border-amber-200" },
  "In Consultation": { label: "In Consultation", className: "bg-teal-50 text-teal-800 border-teal-200" },
  Skipped: { label: "Skipped", className: "bg-slate-100 text-slate-600 border-slate-200" },
  "In-Progress": { label: "In Progress", className: "bg-blue-50 text-blue-800 border-blue-200" },
  Draft: { label: "Draft", className: "bg-slate-100 text-slate-600 border-slate-200" },
  Issued: { label: "Issued", className: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  "Sent to Pharmacy": { label: "Sent to Pharmacy", className: "bg-blue-50 text-blue-800 border-blue-200" },
  Dispensed: { label: "Dispensed", className: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  Ordered: { label: "Ordered", className: "bg-blue-50 text-blue-800 border-blue-200" },
  "Report Ready": { label: "Report Ready", className: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  Collected: { label: "Collected", className: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  Pregnant: { label: "Pregnant", className: "bg-violet-50 text-violet-800 border-violet-200" },
};

export function StatusChip({ status, className }: { status: string; className?: string }) {
  const cfg = STATUS_MAP[status] ?? { label: status, className: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30" };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        cfg.className,
        cfg.pulse && "animate-pulse",
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full bg-current", cfg.pulse && "animate-pulse")} />
      {cfg.label}
    </span>
  );
}
