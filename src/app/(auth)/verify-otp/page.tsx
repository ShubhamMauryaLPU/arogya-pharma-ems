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
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Verify login code
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Enter the 6-digit verification code sent to your registered email.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading challenge...</p>}>
        <OtpSection searchParams={searchParams} />
      </Suspense>
      <div>
        <Link
          href="/login"
          className="text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
        >
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
