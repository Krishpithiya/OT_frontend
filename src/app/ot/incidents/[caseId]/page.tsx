"use client";

import { use } from "react";
import { IncidentsView } from "@/components/ot/sections/IncidentsView";

export default function Page({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = use(params);
  return <IncidentsView caseId={caseId} />;
}