import { Suspense } from "react";
import { SessionRecovery } from "@/components/auth/session-recovery";
import { safeSessionReturnPath } from "@/lib/auth/return-path";

async function Content({ searchParams }: { searchParams: Promise<{ returnTo?: string | string[] }> }) {
  const { returnTo } = await searchParams;
  return <SessionRecovery returnTo={safeSessionReturnPath(returnTo)} />;
}

export default function Page(props: { searchParams: Promise<{ returnTo?: string | string[] }> }) {
  return <Suspense fallback={<p role="status">Restoring your session...</p>}><Content {...props} /></Suspense>;
}
