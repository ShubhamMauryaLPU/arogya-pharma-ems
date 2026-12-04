import { Suspense } from "react";
import { WorkspacePageSkeleton } from "@/components/layout/workspace-skeleton";
import { WorkspacePage } from "@/features/workspace/workspace-page";

export const instant = false;

async function Content({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  return <WorkspacePage fixedPath={"/" + encodeURIComponent(module)} legacyPath={"/admin/" + encodeURIComponent(module)} />;
}
export default function Page(props: { params: Promise<{ module: string }> }) {
  return <Suspense fallback={<WorkspacePageSkeleton />}><Content {...props} /></Suspense>;
}
