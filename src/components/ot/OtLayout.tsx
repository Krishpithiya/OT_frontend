"use client";

import { Suspense, useEffect } from "react";
import { OtSidebar } from "./OtSidebar";
import { OtTopBar } from "./OtTopBar";
import { OtContextPanel } from "./OtContextPanel";
import { OtToastContainer } from "./OtToastContainer";
import { useAuthStore } from "@/store/authStore";
import { useOtStore } from "@/store/otStore";
import { getDefaultOtRoleForAuth } from "@/lib/ot/otRoleConfig";

export function OtLayout({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const hydrateRole = useOtStore((s) => s.hydrateRole);
  const setBookingDrawerOpen = useOtStore((s) => s.setBookingDrawerOpen);

  useEffect(() => {
    hydrateRole(getDefaultOtRoleForAuth(user?.role));
  }, [hydrateRole, user?.role]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setBookingDrawerOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setBookingDrawerOpen]);

  return (
    <div className="ot-workspace ot-shell flex h-screen flex-col overflow-hidden">
      <div className="ot-shell-bg" aria-hidden>
        <div className="ot-shell-grid" />
        <div className="ot-shell-orb ot-shell-orb-1" />
        <div className="ot-shell-orb ot-shell-orb-2" />
      </div>
      <Suspense fallback={<div className="ot-topbar h-12 shrink-0 border-b border-[var(--rcv-border)] bg-white/90" />}>
        <OtTopBar />
      </Suspense>
      <div className="relative z-[1] flex min-h-0 flex-1 overflow-hidden">
        <OtSidebar />
        <main className="rcv-scroll min-w-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8">
          {children}
        </main>
        <OtContextPanel />
      </div>
      <OtToastContainer />
    </div>
  );
}
