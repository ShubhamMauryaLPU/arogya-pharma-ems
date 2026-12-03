import { Suspense } from "react";
import { WorkspacePage } from "@/features/workspace/workspace-page";

export default function CommonDashboardRedirectPage() {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">Redirecting to your portal...</p>}>
      <WorkspacePage fixedPath="/dashboard" legacyPath="/dashboard" />
    </Suspense>
  );
}
