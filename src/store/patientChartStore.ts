import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PatientChartTab } from "@/types/patientChart";

const RECENT_KEY = "patient-chart-recent";

function loadRecent(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

function saveRecent(uhids: string[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(RECENT_KEY, JSON.stringify(uhids.slice(0, 12)));
}

interface PatientChartState {
  commandPaletteOpen: boolean;
  recentChartUhids: string[];
  selectedEncounterId: string | null;
  activeTab: PatientChartTab;
  setCommandPaletteOpen: (open: boolean) => void;
  addRecentChartUhid: (uhid: string) => void;
  setSelectedEncounterId: (id: string | null) => void;
  setActiveTab: (tab: PatientChartTab) => void;
  hydrateRecent: () => void;
}

export const usePatientChartStore = create<PatientChartState>()((set, get) => ({
  commandPaletteOpen: false,
  recentChartUhids: [],
  selectedEncounterId: null,
  activeTab: "overview",
  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
  addRecentChartUhid: (uhid) => {
    const prev = get().recentChartUhids.length ? get().recentChartUhids : loadRecent();
    const next = [uhid, ...prev.filter((u) => u !== uhid)].slice(0, 12);
    saveRecent(next);
    set({ recentChartUhids: next });
  },
  setSelectedEncounterId: (selectedEncounterId) => set({ selectedEncounterId }),
  setActiveTab: (activeTab) => set({ activeTab }),
  hydrateRecent: () => set({ recentChartUhids: loadRecent() }),
}));
