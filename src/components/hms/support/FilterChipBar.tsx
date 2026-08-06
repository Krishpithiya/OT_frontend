"use client";

import { sp } from "./supportStyles";

export function FilterChipBar<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string; count?: number }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={`${sp.chip} ${value === opt.id ? sp.chipActive : sp.chipInactive}`}
        >
          {opt.label}
          {opt.count !== undefined ? ` (${opt.count})` : ""}
        </button>
      ))}
    </div>
  );
}
