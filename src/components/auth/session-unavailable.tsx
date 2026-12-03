"use client";

import { Button } from "@/components/ui/button";

export function SessionUnavailable() {
  return <div className="mx-auto flex min-h-64 max-w-lg flex-col items-center justify-center gap-4 px-5 text-center" role="status">
    <h1 className="text-xl font-semibold">Temporarily unable to check your session</h1>
    <p className="text-sm text-zinc-500">The service may be restarting. Your login has not been cleared. Please retry in a moment.</p>
    <Button onClick={() => window.location.reload()}>Retry</Button>
  </div>;
}
