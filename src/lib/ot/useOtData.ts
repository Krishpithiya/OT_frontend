"use client";

import { useEffect, useState } from "react";
import { subscribe } from "./mockStore";

export function useOtRefresh(intervalMs?: number): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const unsub = subscribe(() => setTick((t) => t + 1));
    if (intervalMs) {
      const id = setInterval(() => setTick((t) => t + 1), intervalMs);
      return () => { unsub(); clearInterval(id); };
    }
    return () => { unsub(); };
  }, [intervalMs]);
  return tick;
}

export function useOtData<T>(selector: () => T): T {
  const [data, setData] = useState(selector);
  useEffect(() => {
    const refresh = () => setData(selector());
    refresh();
    const unsub = subscribe(refresh);
    return () => { unsub(); };
  }, [selector]);
  return data;
}
