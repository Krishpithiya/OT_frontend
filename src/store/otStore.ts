import { create } from "zustand";
import type { OtRole } from "@/types/ot";
import { OT_ROLES } from "@/lib/ot/otRoleConfig";

export interface OtToast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

const ROLE_KEY = "medicore-ot-role";

interface OtStore {
  role: OtRole | null;
  selectedCaseId: string | null;
  sidebarCollapsed: boolean;
  bookingDrawerOpen: boolean;
  dateFilter: string;
  contextPanelOpen: boolean;
  expandedWidgetId: string | null;
  toasts: OtToast[];
  setRole: (role: OtRole) => void;
  hydrateRole: (defaultRole: OtRole) => void;
  selectCase: (caseId: string | null) => void;
  toggleSidebar: () => void;
  setBookingDrawerOpen: (open: boolean) => void;
  setDateFilter: (date: string) => void;
  toggleContextPanel: () => void;
  setContextPanelOpen: (open: boolean) => void;
  setExpandedWidgetId: (id: string | null) => void;
  showToast: (message: string, type?: OtToast["type"]) => void;
  dismissToast: (id: string) => void;
}

export const useOtStore = create<OtStore>((set, get) => ({
  role: null,
  selectedCaseId: null,
  sidebarCollapsed: false,
  bookingDrawerOpen: false,
  dateFilter: new Date().toISOString().slice(0, 10),
  contextPanelOpen: false,
  expandedWidgetId: null,
  toasts: [],

  setRole: (role) => {
    if (typeof window !== "undefined") localStorage.setItem(ROLE_KEY, role);
    set({ role });
  },

  hydrateRole: (defaultRole) => {
    if (typeof window === "undefined") { set({ role: defaultRole }); return; }
    const saved = localStorage.getItem(ROLE_KEY) as OtRole | null;
    set({ role: saved && (OT_ROLES as readonly string[]).includes(saved) ? saved : defaultRole });
  },

  selectCase: (caseId) => set({ selectedCaseId: caseId }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setBookingDrawerOpen: (open) => set({ bookingDrawerOpen: open }),
  setDateFilter: (date) => set({ dateFilter: date }),
  toggleContextPanel: () => set((s) => ({ contextPanelOpen: !s.contextPanelOpen })),
  setContextPanelOpen: (open) => set({ contextPanelOpen: open }),
  setExpandedWidgetId: (id) => set({ expandedWidgetId: id }),

  showToast: (message, type = "success") => {
    const id = `t-${Date.now()}`;
    set((s) => ({ toasts: [...s.toasts.slice(-4), { id, message, type }] }));
    setTimeout(() => get().dismissToast(id), 4000);
  },

  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
