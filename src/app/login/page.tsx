"use client";

import { useEffect } from "react";

import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    useAuthStore.getState().loginWithSession("admin", {
      accessToken: "mock-default-access-token",
      refreshToken: "mock-default-refresh-token",
      userId: "mock-default-user-id",
      email: "admin@hygosoftware.com",
      displayName: "OT Admin",
      userType: "Staff",
    });
    router.replace("/ot/requests");
  }, [router]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-slate-50 font-sans">
      <div className="flex flex-col items-center gap-3">
        <div className="h-7 w-7 animate-spin rounded-full border-3 border-blue-600 border-t-transparent"></div>
        <p className="text-xs font-semibold text-slate-500 tracking-wide uppercase">Redirecting to OT Dashboard...</p>
      </div>
    </div>
  );
}