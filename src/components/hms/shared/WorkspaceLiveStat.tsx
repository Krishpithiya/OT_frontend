import { cn } from "@/lib/utils";

export interface WorkspaceLiveStatProps {
  label: string;
  value: number | string;
  tone?: "default" | "warn" | "ok";
  className?: string;
}

export function WorkspaceLiveStat({ label, value, tone = "default", className }: WorkspaceLiveStatProps) {
  const toneClass =
    tone === "warn" ? "text-amber-800 bg-amber-50 ring-amber-200"
      : tone === "ok" ? "text-emerald-800 bg-emerald-50 ring-emerald-200"
        : "text-slate-700 bg-white ring-slate-200";
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold ring-1 whitespace-nowrap", toneClass, className)}>
      <span className="font-normal text-slate-500">{label}</span>
      {value}
    </span>
  );
}
