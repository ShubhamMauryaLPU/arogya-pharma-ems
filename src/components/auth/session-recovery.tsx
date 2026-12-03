"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ApiError, refreshSession } from "@/lib/api/client";
import { safeSessionReturnPath } from "@/lib/auth/return-path";

export function SessionRecovery({ returnTo }: { returnTo?: string }) {
  const destination = safeSessionReturnPath(returnTo);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    void refreshSession().then(() => {
      if (!cancelled) window.location.replace(destination);
    }, (reason: unknown) => {
      if (cancelled) return;
      if (reason instanceof ApiError && (reason.status === 401 || reason.status === 403)) {
        window.location.replace("/login");
      } else {
        setError("The service may be restarting. Your login has not been cleared. Please retry in a moment.");
      }
    });
    return () => { cancelled = true; };
  }, [attempt, destination]);
  return <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-4 px-5 text-center" role="status">
    <h1 className="text-xl font-semibold">{error ? "Temporarily unable to renew your session" : "Restoring your session"}</h1>
    <p className="text-sm text-zinc-500">{error ?? "Please wait while we reconnect you to your workspace."}</p>
    {error && <Button onClick={() => { setError(null); setAttempt(value => value + 1); }}>Retry</Button>}
  </main>;
}
