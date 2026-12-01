import Link from "next/link";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">Employee Sign In</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Use your work email or ARG employee username.
        </p>
      </div>
      <LoginForm />
      <div className="text-right">
        <Link
          href="/forgot-password"
          className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
        >
          Need sign-in help?
        </Link>
      </div>
    </div>
  );
}
