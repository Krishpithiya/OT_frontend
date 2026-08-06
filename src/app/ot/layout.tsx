"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { LAUNCHER_COMING_SOON_MODULES } from "@/data/launcherComingSoon";
import { isModuleAccessible } from "@/lib/access";
import { OtLayout } from "@/components/ot/OtLayout";

export default function OtRootLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const user = useAuthStore((s) => s.user);
  const mod = LAUNCHER_COMING_SOON_MODULES.find((m) => m.id === "ot_cs");

  useEffect(() => setHydrated(true), []);
useEffect(() => {
  if (!hydrated) return;
  if (!user) { router.replace("/login"); return; }
  
  // Redirect unauthorized roles to the HMS Launcher on Port 3000
  if (!mod || !isModuleAccessible(mod, user.role)) {
    window.location.replace("http://localhost:3000/launcher");
  }
}, [hydrated, user, router, mod]);

  if (!hydrated || !user) return null;
  return <OtLayout>{children}</OtLayout>;
}
