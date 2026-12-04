import { Suspense } from "react";
import { WorkspacePage } from "@/features/workspace/workspace-page";

export const instant = false;

export default function Page(props: { params: Promise<{ workspace: string[] }> }) {
  return <Suspense fallback={<p>Loading workspace...</p>}><WorkspacePage {...props} /></Suspense>;
}
