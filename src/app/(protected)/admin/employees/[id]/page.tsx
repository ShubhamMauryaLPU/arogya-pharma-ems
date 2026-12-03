import { Suspense } from "react";
import { WorkspacePage } from "@/features/workspace/workspace-page";
async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <WorkspacePage fixedPath={"/employees/" + encodeURIComponent(id)} legacyPath={"/admin/employees/" + encodeURIComponent(id)} />;
}
export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<p>Loading workspace...</p>}><Content {...props} /></Suspense>;
}
