import { AuditTimelineView } from "@/components/ot/sections/AuditTimelineView";

export default async function Page({ params }: { params: Promise<{ caseId: string }> | { caseId: string } }) {
  const resolvedParams = await params;
  return <AuditTimelineView caseId={resolvedParams.caseId} />;
}


