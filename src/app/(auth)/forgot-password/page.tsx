import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Sign-in assistance
        </h1>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Employee accounts and authentication preferences (Password, OTP, or Both)
          are managed by HR and IT Administrators. Contact your Admin or Super
          Admin to reset your credentials.
        </p>
      </div>
      <Link
        href="/login"
        className="inline-flex items-center rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
      >
        Return to Sign In
      </Link>
    </div>
  );
}
