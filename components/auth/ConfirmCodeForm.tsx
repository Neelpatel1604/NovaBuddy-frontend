"use client";

import { FormEvent, useState } from "react";
import { confirmSignUp, resendSignUpCode } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

interface ConfirmCodeFormProps {
  email: string;
  onConfirmed: () => void;
  onSwitchToSignIn: () => void;
}

export default function ConfirmCodeForm({
  email,
  onConfirmed,
  onSwitchToSignIn,
}: ConfirmCodeFormProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resent, setResent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await confirmSignUp(email, code);
      if (result.isSignUpComplete) onConfirmed();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Confirmation failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError("");
    try {
      await resendSignUpCode(email);
      setResent(true);
      setTimeout(() => setResent(false), 5000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resend code");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-muted-foreground">
        We sent a verification code to <strong className="text-foreground">{email}</strong>
      </p>

      <div className="space-y-2">
        <Label htmlFor="confirm-code">Confirmation Code</Label>
        <Input
          id="confirm-code"
          type="text"
          required
          inputMode="numeric"
          pattern="[0-9]{6}"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          placeholder="000000"
          className="text-center tracking-[0.3em] text-lg"
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {resent && (
        <p className="text-sm text-success">Code resent! Check your email.</p>
      )}

      <Button
        type="submit"
        className="w-full"
        disabled={loading || code.length !== 6}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {loading ? "Verifying…" : "Verify"}
      </Button>

      <div className="flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={handleResend}
          className="text-primary hover:underline"
        >
          Resend code
        </button>
        <button
          type="button"
          onClick={onSwitchToSignIn}
          className="text-primary hover:underline"
        >
          Back to sign in
        </button>
      </div>
    </form>
  );
}
