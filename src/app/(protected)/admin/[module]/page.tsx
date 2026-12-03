import { Suspense } from "react";
import { WorkspacePage } from "@/features/workspace/workspace-page";
async function Content({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  return <WorkspacePage fixedPath={"/" + encodeURIComponent(module)} legacyPath={"/admin/" + encodeURIComponent(module)} />;
}
export default function Page(props: { params: Promise<{ module: string }> }) {
  return <Suspense fallback={<p>Loading workspace...</p>}><Content {...props} /></Suspense>;
}
