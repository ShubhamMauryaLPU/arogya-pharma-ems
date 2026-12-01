"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authService } from "@/features/auth/services/auth.service";
import { useAuth } from "@/context/auth-context";
import { isValidIdentifier } from "@/lib/utils/validators";

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<"identifier" | "password">("identifier");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleContinue(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!isValidIdentifier(identifier)) {
      setError("Enter a valid email or ARG employee username");
      return;
    }
    setLoading(true);
    try {
      const res = await authService.continueLogin(identifier.trim());
      if (res.nextStep === "otp" && res.challengeId) {
        router.push(`/verify-otp?challengeId=${encodeURIComponent(res.challengeId)}`);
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
        router.push(`/verify-otp?challengeId=${encodeURIComponent(res.challengeId)}`);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={step === "identifier" ? handleContinue : handleLogin}
      className="space-y-4"
    >
      <Input
        id="identifier"
        label="Email or Employee ID (ARG...)"
        placeholder="employee@arogyapharma.com or ARG100"
        value={identifier}
        onChange={(e) => setIdentifier(e.target.value)}
        disabled={step === "password" || loading}
        required
      />
      {step === "password" && (
        <Input
          id="password"
          type="password"
          label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
          required
        />
      )}
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
      <div className="flex items-center gap-2">
        {step === "password" && (
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setStep("identifier");
              setPassword("");
              setError(null);
            }}
          >
            Change user
          </Button>
        )}
        <Button type="submit" className="flex-1" disabled={loading}>
          {loading
            ? "Please wait..."
            : step === "identifier"
              ? "Continue"
              : "Sign in"}
        </Button>
      </div>
    </form>
  );
}
