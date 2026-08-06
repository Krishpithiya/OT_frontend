"use client";

import { ResponsiveContainer, AreaChart, Area } from "recharts";
import { sp } from "./supportStyles";

export interface KpiStat {
  label: string;
  value: string | number;
  trend?: string;
  trendUp?: boolean;
  sparkline?: number[];
  accent?: boolean;
}

export function KpiStatGrid({ stats }: { stats: KpiStat[] }) {
  return (
    <div className={sp.kpiStrip}>
      {stats.map((s) => (
        <div key={s.label} className={s.accent ? sp.kpiTileAccent : sp.kpiTile}>
          <p className={sp.kpiLabel}>{s.label}</p>
          <p className={sp.kpiValue}>{s.value}</p>
          {s.trend ? (
            <p
              className={`${sp.kpiTrend} ${s.trendUp === true ? "text-emerald-600" : s.trendUp === false ? "text-red-600" : "text-[var(--rcv-text-muted)]"}`}
            >
              {s.trend}
            </p>
          ) : null}
          {s.sparkline && s.sparkline.length > 1 ? (
            <div className="mt-2 h-8">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={s.sparkline.map((v, i) => ({ i, v }))}>
                  <Area
                    type="monotone"
                    dataKey="v"
                    stroke="var(--rcv-accent)"
                    fill="var(--rcv-accent)"
                    fillOpacity={0.15}
                    strokeWidth={1.5}
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}
