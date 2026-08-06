"use client";

import { useState } from "react";
import { sp } from "./supportStyles";

export function StickyDataTable<T extends Record<string, unknown>>({
  columns,
  rows,
  onRowClick,
  emptyMessage = "No records found.",
}: {
  columns: { key: keyof T; label: string; format?: (v: unknown, row: T) => React.ReactNode }[];
  rows: T[];
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
}) {
  const [sortKey, setSortKey] = useState<keyof T | null>(null);
  const [asc, setAsc] = useState(true);

  const sorted = [...rows].sort((a, b) => {
    if (!sortKey) return 0;
    const av = a[sortKey];
    const bv = b[sortKey];
    if (typeof av === "number" && typeof bv === "number") return asc ? av - bv : bv - av;
    return asc ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
  });

  return (
    <div className={`${sp.panel} overflow-x-auto`}>
      <table className={sp.table}>
        <thead className="sticky top-0 z-10">
          <tr className={sp.tableHead}>
            {columns.map((c) => (
              <th
                key={String(c.key)}
                className="cursor-pointer px-3 py-2"
                onClick={() => {
                  setSortKey(c.key);
                  setAsc(sortKey === c.key ? !asc : true);
                }}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-3 py-8 text-center text-sm text-[var(--rcv-text-muted)]">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            sorted.map((row, i) => (
              <tr
                key={i}
                className={`${sp.tableRow} ${onRowClick ? "cursor-pointer" : ""}`}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map((c) => (
                  <td key={String(c.key)} className="px-3 py-2">
                    {c.format ? c.format(row[c.key], row) : String(row[c.key] ?? "")}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
