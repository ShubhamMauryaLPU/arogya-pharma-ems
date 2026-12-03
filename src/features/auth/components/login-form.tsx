"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authService } from "@/features/auth/services/auth.service";
import { useAuth } from "@/context/auth-context";
import { getRoleHomePath } from "@/lib/auth/rbac";
import { isValidIdentifier } from "@/lib/utils/validators";

export function LoginForm({ onOtpRequired }: { onOtpRequired?: (challengeId: string) => void }) {
  const router = useRouter();
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<"identifier" | "password">("identifier");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function continueWithOtp(challengeId: string) {
    if (onOtpRequired) onOtpRequired(challengeId);
    else router.push(`/verify-otp?challengeId=${encodeURIComponent(challengeId)}`);
  }

  async function handleContinue(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!isValidIdentifier(identifier)) {
      setError("Enter a valid work email or ARG employee username");
      return;
    }
    setLoading(true);
    try {
      const res = await authService.continueLogin(identifier.trim());
      if (res.nextStep === "otp" && res.challengeId) {
        continueWithOtp(res.challengeId);
        return;
      }
      setStep("password");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to continue login");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await login(identifier.trim(), password);
      if (res.nextStep === "otp" && res.challengeId) {
        continueWithOtp(res.challengeId);
        return;
      }
      // Full reload clears public LoginDrawer modal/scroll state and Next's router cache;
      // prefetched menus are restored immediately from sessionStorage.
      window.location.href = getRoleHomePath(res.user?.role?.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  function resetToIdentifier() {
    setStep("identifier");
    setPassword("");
    setShowPassword(false);
    setError(null);
  }

  return (
    <form
      onSubmit={step === "identifier" ? handleContinue : handleLogin}
      className="space-y-5"
    >
      {/* Step indicator */}
      <div className="flex items-center gap-2 text-xs font-medium">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${
            step === "identifier"
              ? "bg-teal-50 text-teal-800 ring-1 ring-teal-600/20 dark:bg-teal-950/70 dark:text-teal-300 dark:ring-teal-500/30"
              : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
          }`}
        >
          <span>1.</span>
          <span>Account</span>
        </span>
        <span className="h-px w-4 bg-zinc-200 dark:bg-zinc-700" />
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${
            step === "password"
              ? "bg-teal-50 text-teal-800 ring-1 ring-teal-600/20 dark:bg-teal-950/70 dark:text-teal-300 dark:ring-teal-500/30"
              : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
          }`}
        >
          <span>2.</span>
          <span>Verify</span>
        </span>
      </div>

      {step === "identifier" ? (
        <Input
          id="identifier"
          label="Email or Employee ID"
          placeholder="employee@arogyapharma.com or ARG100"
          autoComplete="username"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          disabled={loading}
          className="h-11 rounded-lg px-3.5"
          required
        />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm dark:border-zinc-800 dark:bg-zinc-950/60">
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Signing in as
              </p>
              <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                {identifier.trim()}
              </p>
            </div>
            <button
              type="button"
              onClick={resetToIdentifier}
              disabled={loading}
              className="shrink-0 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
            >
              Change
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="password"
              className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
                className="h-11 w-full rounded-lg border border-zinc-300 bg-white px-3.5 pr-16 text-sm text-zinc-900 outline-none transition-colors focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-teal-400 dark:focus:ring-teal-400/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <Button
        type="submit"
        disabled={loading}
        className="h-11 w-full rounded-lg bg-teal-700 text-white shadow-xs hover:bg-teal-800 dark:bg-teal-600 dark:text-white dark:hover:bg-teal-500"
      >
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            <span>Please wait...</span>
          </span>
        ) : step === "identifier" ? (
          "Continue"
        ) : (
          "Sign in to workspace"
        )}
      </Button>
    </form>
  );
}
