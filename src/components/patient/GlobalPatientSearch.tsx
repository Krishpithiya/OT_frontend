"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, UserCircle } from "lucide-react";
import { searchPatientsExtended } from "@/lib/patient/searchPatientsExtended";
import { usePatientChartStore } from "@/store/patientChartStore";
import { cn } from "@/lib/utils";

export function GlobalPatientSearch({ compact = false, className }: { compact?: boolean; className?: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const setPaletteOpen = usePatientChartStore((s) => s.setCommandPaletteOpen);

  const results = useMemo(() => (q.trim().length >= 2 ? searchPatientsExtended(q) : []), [q]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const pick = (uhid: string) => {
    setQ("");
    setOpen(false);
    router.push(`/patients/${encodeURIComponent(uhid)}`);
  };

  return (
    <div ref={wrapRef} className={cn("relative", compact ? "max-w-xs flex-1" : "w-full max-w-md", className)}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
            if (e.key === "Enter" && results[0]) pick(results[0].uhid);
          }}
          placeholder={compact ? "Search patient…" : "Search patient UHID, name, mobile…"}
          className={cn(
            "w-full rounded-lg border border-slate-200 bg-white pl-8 pr-16 text-sm outline-none focus:border-[#0e3293] focus:ring-2 focus:ring-[#0e3293]/15",
            compact ? "py-1.5 text-xs" : "py-2",
          )}
        />
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-[10px] font-medium text-slate-400 hover:bg-slate-100"
        >
          ⌘K
        </button>
      </div>
      {open && results.length > 0 && (
        <div className="absolute z-[100] mt-1 max-h-72 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
          {results.map((p) => (
            <button
              key={p.uhid}
              type="button"
              className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-slate-50"
              onClick={() => pick(p.uhid)}
            >
              <img src={p.photoUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">{p.fullName}</p>
                <p className="truncate text-xs text-slate-500">{p.uhid} · {p.mobile}</p>
                {p.hint && <p className="truncate text-[10px] text-teal-700">{p.hint}</p>}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
