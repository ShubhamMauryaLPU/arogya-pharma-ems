"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth-context";
import { getRoleHomePath } from "@/lib/auth/rbac";
import { isValidOtpCode } from "@/lib/utils/validators";

export function OtpForm({ challengeId }: { challengeId?: string }) {
  const { verifyOtp } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!challengeId) {
      setError("Missing login challenge. Please start sign in again.");
      return;
    }
    if (!isValidOtpCode(code)) {
      setError("Enter the 6-digit verification code");
      return;
    }
    setLoading(true);
    try {
      const user = await verifyOtp(challengeId, code.trim());
      window.location.href = getRoleHomePath(user.role?.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : "OTP verification failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        id="otp"
        label="6-Digit Login Code"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        placeholder="000000"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        disabled={loading}
        required
      />
      {error && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{error}</p>}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Verifying..." : "Verify & Sign in"}
      </Button>
    </form>
  );
}
