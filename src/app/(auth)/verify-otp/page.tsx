import { Suspense } from "react";
import Link from "next/link";
import { OtpForm } from "@/features/auth/components/otp-form";

async function OtpSection({
  searchParams,
}: {
  searchParams: Promise<{ challengeId?: string }>;
}) {
  const { challengeId } = await searchParams;
  return <OtpForm challengeId={challengeId} />;
}

export default function VerifyOtpPage({
  searchParams,
}: {
  searchParams: Promise<{ challengeId?: string }>;
}) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">Verify Login Code</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Enter the 6-digit code sent to your registered email.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading challenge...</p>}>
        <OtpSection searchParams={searchParams} />
      </Suspense>
      <div>
        <Link
          href="/login"
          className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
        >
          Back to login
        </Link>
      </div>
    </div>
  );
}
