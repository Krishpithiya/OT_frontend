"use client";

import { useOtStore } from "@/store/otStore";

export function OtToastContainer() {
  const toasts = useOtStore((s) => s.toasts);
  const dismiss = useOtStore((s) => s.dismissToast);
  if (!toasts.length) return null;
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => dismiss(t.id)}
          className={`pointer-events-auto rounded-xl px-4 py-2.5 text-sm font-medium text-white shadow-lg ${
            t.type === "error" ? "bg-red-600" : t.type === "info" ? "bg-[#0e3293]" : "bg-green-600"
          }`}
        >
          {t.message}
        </button>
      ))}
    </div>
  );
}
