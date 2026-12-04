import { Suspense } from "react";
import { WorkspacePageSkeleton } from "@/components/layout/workspace-skeleton";
import { WorkspacePage } from "@/features/workspace/workspace-page";

export const instant = false;

export default function Page(props: { params: Promise<{ workspace: string[] }> }) {
  return <Suspense fallback={<WorkspacePageSkeleton />}><WorkspacePage {...props} /></Suspense>;
}
