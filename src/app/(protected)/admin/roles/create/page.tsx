import { Suspense } from "react";
import { WorkspacePage } from "@/features/workspace/workspace-page";
export default function Page() {
  return <Suspense fallback={<p>Loading workspace...</p>}><WorkspacePage fixedPath="/roles/create" legacyPath="/admin/roles/create" /></Suspense>;
}
