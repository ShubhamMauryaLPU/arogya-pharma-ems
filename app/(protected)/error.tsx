"use client";

import { Button } from "@/app/_components/ui/button";

export default function ProtectedError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 p-12 text-center">
      <h2 className="text-lg font-semibold text-red-600">
        Unable to load workspace
      </h2>
      <p className="text-sm text-zinc-500">{error.message}</p>
      <Button onClick={reset}>Retry</Button>
    </div>
  );
}
