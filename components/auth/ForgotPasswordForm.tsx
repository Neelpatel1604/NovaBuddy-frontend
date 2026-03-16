"use client";

import { FormEvent, useState } from "react";
import { resetPassword, confirmResetPassword } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

interface ForgotPasswordFormProps {
  onResetComplete: () => void;
  onSwitchToSignIn: () => void;
}

type Step = "requestCode" | "confirmReset";

export default function ForgotPasswordForm({
  onResetComplete,
  onSwitchToSignIn,
}: ForgotPasswordFormProps) {
  const [step, setStep] = useState<Step>("requestCode");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRequestCode(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await resetPassword(email);
      setStep("confirmReset");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send reset code");
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmReset(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await confirmResetPassword(email, code, newPassword);
      onResetComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Password reset failed");
    } finally {
      setLoading(false);
    }
  }

  if (step === "requestCode") {
    return (
      <form onSubmit={handleRequestCode} className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Enter your email and we&apos;ll send you a code to reset your password.
        </p>
        <div className="space-y-2">
          <Label htmlFor="forgot-email">Email</Label>
          <Input
            id="forgot-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Sending code…" : "Send reset code"}
        </Button>
        <button
          type="button"
          onClick={onSwitchToSignIn}
          className="block w-full text-center text-sm text-primary hover:underline"
        >
          Back to sign in
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleConfirmReset} className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Enter the code sent to <strong className="text-foreground">{email}</strong> and your new password.
      </p>
      <div className="space-y-2">
        <Label htmlFor="reset-code">Reset Code</Label>
        <Input
          id="reset-code"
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
      <div className="space-y-2">
        <Label htmlFor="reset-new-password">New Password</Label>
        <Input
          id="reset-new-password"
          type="password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Min 8 characters"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="reset-confirm-password">Confirm New Password</Label>
        <Input
          id="reset-confirm-password"
          type="password"
          required
          minLength={8}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Repeat new password"
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {loading ? "Resetting…" : "Reset password"}
      </Button>
      <button
        type="button"
        onClick={onSwitchToSignIn}
        className="block w-full text-center text-sm text-primary hover:underline"
      >
        Back to sign in
      </button>
    </form>
  );
}
