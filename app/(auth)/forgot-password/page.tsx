import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Sign-In Assistance</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Employee accounts and authentication preferences (Password, OTP, or Both)
        are managed by HR and IT Administrators. Contact your Admin or Super
        Admin to reset credentials.
      </p>
      <Link
        href="/login"
        className="inline-block text-sm font-medium text-zinc-900 underline dark:text-zinc-100"
      >
        Return to Sign In
      </Link>
    </div>
  );
}
