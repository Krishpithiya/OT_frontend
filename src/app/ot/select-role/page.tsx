"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useOtStore } from "@/store/otStore";
import { getDefaultOtRoleForAuth, ROLE_WORKSPACES } from "@/lib/ot/otRoleConfig";

export default function OtSelectRolePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const hydrateRole = useOtStore((s) => s.hydrateRole);

  useEffect(() => {
    console.log("OtSelectRolePage: Hydrated User Session:", user);
    const defaultRole = getDefaultOtRoleForAuth(user?.role);
    console.log("OtSelectRolePage: Calculated Default OT Role:", defaultRole);
    
    hydrateRole(defaultRole);
    const role = useOtStore.getState().role ?? defaultRole;
    console.log("OtSelectRolePage: Active OT Store Role:", role);
    
    const workspace = ROLE_WORKSPACES[role];
    if (workspace && workspace.homeHref) {
      console.log("OtSelectRolePage: Redirecting user to homeHref:", workspace.homeHref);
      router.replace(workspace.homeHref);
    } else {
      console.error("OtSelectRolePage: No workspace routing found for role:", role);
    }
  }, [router, hydrateRole, user?.role]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-slate-50 font-sans">
      <div className="flex flex-col items-center gap-3">
        <div className="h-7 w-7 animate-spin rounded-full border-3 border-blue-600 border-t-transparent"></div>
        <p className="text-xs font-semibold text-slate-500 tracking-wide uppercase">Redirecting to Workspace...</p>
      </div>
    </div>
  );
}
