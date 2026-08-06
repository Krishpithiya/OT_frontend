"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../store/authStore";

export default function Home() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

 useEffect(() => {
  // 1. Check for incoming SSO parameters
  const searchParams = new URLSearchParams(window.location.search);
  if (searchParams.get("sso") === "true") {
    const ssoEmail = searchParams.get("email") || "";
    const ssoRole = searchParams.get("role") as any;
    const ssoDisplayName = searchParams.get("displayName") || "";

    // 2. Hydrate the local Zustand auth store with a mock session token
    useAuthStore.getState().loginWithSession(ssoRole, {
      accessToken: "mock-sso-access-token",
      refreshToken: "mock-sso-refresh-token",
      userId: "mock-sso-user-id",
      email: ssoEmail,
      displayName: ssoDisplayName,
      userType: "Staff",
    });

    // 3. Clear the URL bar and route to dashboard
    router.replace("/ot/requests");
    return;
  }

    // 4. Auto-hydrate session if missing and redirect straight to OT dashboard
    if (!user?.accessToken) {
      useAuthStore.getState().loginWithSession("admin", {
        accessToken: "mock-default-access-token",
        refreshToken: "mock-default-refresh-token",
        userId: "mock-default-user-id",
        email: "admin@hygosoftware.com",
        displayName: "OT Admin",
        userType: "Staff",
      });
    }
    router.replace("/ot/requests");
  }, [user?.accessToken, router]);

  return (
    <div className="flex h-screen items-center justify-center bg-indigo-950 text-white font-sans">
      <div className="flex flex-col items-center gap-4">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-400 border-t-transparent"></div>
        <p className="text-lg font-medium text-indigo-200">Loading MediCore HMS...</p>
      </div>
    </div>
  );
}
