"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

export function SupportRoleGate<R extends string>({
  role,
  homeHref,
  isAllowed,
  children,
}: {
  role: R | null;
  homeHref: string;
  isAllowed: (pathname: string, role: R) => boolean;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!role || isAllowed(pathname, role)) return;
    router.replace(homeHref);
  }, [role, pathname, router, homeHref, isAllowed]);

  if (!role || !isAllowed(pathname, role)) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--rcv-accent)] border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
}
