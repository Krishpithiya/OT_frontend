"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function InlineConfirmButton({
  label,
  confirmLabel = "Confirm?",
  onConfirm,
  variant = "danger",
  className,
}: {
  label: string;
  confirmLabel?: string;
  onConfirm: () => void;
  variant?: "danger" | "primary";
  className?: string;
}) {
  const [confirming, setConfirming] = useState(false);
  if (confirming) {
    return (
      <span className={cn("inline-flex items-center gap-2", className)}>
        <span className="text-xs text-slate-900/70">{confirmLabel}</span>
        <button type="button" onClick={() => { onConfirm(); setConfirming(false); }} className="rounded px-2 py-1 text-xs font-semibold text-red-400 hover:bg-red-500/10">Yes</button>
        <button type="button" onClick={() => setConfirming(false)} className="rounded px-2 py-1 text-xs text-slate-900/60 hover:bg-slate-100">No</button>
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className={cn(
        "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
        variant === "danger" ? "text-red-400 hover:bg-red-500/10" : "text-teal-700 hover:bg-teal-50",
        className,
      )}
    >
      {label}
    </button>
  );
}
