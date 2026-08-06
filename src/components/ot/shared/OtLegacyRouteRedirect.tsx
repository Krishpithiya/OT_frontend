"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { LEGACY_ROUTE_SECTION } from "@/lib/ot/otCaseSections";

export function OtLegacyRouteRedirect({ basePath }: { basePath: string }) {
  const router = useRouter();
  const params = useParams();
  const caseId = params.caseId as string | undefined;
  const section = LEGACY_ROUTE_SECTION[basePath];

  useEffect(() => {
    if (caseId) {
      router.replace(section ? `/ot/cases/${caseId}?section=${section}` : `/ot/cases/${caseId}`);
    } else {
      router.replace("/ot/cases");
    }
  }, [router, caseId, section]);

  return (
    <div className="flex min-h-[12rem] items-center justify-center text-sm text-slate-500">
      Redirecting to case chart…
    </div>
  );
}
