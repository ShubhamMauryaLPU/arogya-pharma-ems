"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { LoginForm } from "./login-form";
import { OtpForm } from "./otp-form";

type Screen = { view: "signin" | "help" } | { view: "otp"; challengeId: string };

export function SignInPanel() {
  const { isAuthenticated } = useAuth();
  const [screen, setScreen] = useState<Screen>({ view: "signin" });
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, [screen.view]);

  const title = isAuthenticated ? "Your workspace is ready"
    : screen.view === "otp" ? "Verify your login code"
    : screen.view === "help" ? "Need help signing in?"
    : "Welcome back";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 ref={heading} tabIndex={-1} className="outline-none">{title}</h2>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {isAuthenticated ? "Continue to your employee workspace."
            : screen.view === "otp" ? "Enter the 6-digit verification code sent to your registered email."
            : screen.view === "help" ? "Employee accounts and sign-in preferences are managed by HR and IT. Contact your Admin or Super Admin to reset your credentials."
            : "Sign in with your work email or ARG employee ID to access your workspace."}
        </p>
      </div>

      {isAuthenticated ? (
        <Link href="/dashboard" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-teal-700 px-4 py-3 text-sm font-medium text-white hover:bg-teal-800 dark:bg-teal-600">
          Go to workspace
        </Link>
      ) : screen.view === "signin" ? (
        <>
          <LoginForm onOtpRequired={(challengeId) => setScreen({ view: "otp", challengeId })} />
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-zinc-500 dark:text-zinc-400">Password &amp; OTP supported</span>
            <button type="button" className="min-h-11 font-medium text-teal-700 hover:underline dark:text-teal-400" onClick={() => setScreen({ view: "help" })}>
              Need sign-in help?
            </button>
          </div>
        </>
      ) : (
        <>
          {screen.view === "otp" && <OtpForm challengeId={screen.challengeId} />}
          <button type="button" className="min-h-11 self-start text-sm font-medium text-teal-700 hover:underline dark:text-teal-400" onClick={() => setScreen({ view: "signin" })}>
            Back to sign in
          </button>
        </>
      )}
    </div>
  );
}
