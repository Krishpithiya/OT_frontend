"use client";

import { PostOpOrdersView } from "./PostOpOrdersView";
import { OtCaseDetailShell } from "../shared/OtCaseDetailShell";
export function PostOpOrdersPageView() {
  return <OtCaseDetailShell title="Post-op Orders" basePath="/ot/post-op-orders">{(id) => <PostOpOrdersView caseId={id} />}</OtCaseDetailShell>;
}
