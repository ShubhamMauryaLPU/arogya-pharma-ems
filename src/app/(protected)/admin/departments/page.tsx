import { Suspense } from "react";
import { WorkspacePage } from "@/features/workspace/workspace-page";
export default function Page() {
  return <Suspense fallback={<p>Loading workspace...</p>}><WorkspacePage fixedPath="/departments" legacyPath="/admin/departments" /></Suspense>;
}
