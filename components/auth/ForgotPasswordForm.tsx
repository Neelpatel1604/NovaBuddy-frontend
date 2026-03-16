"use client";

import { FormEvent, useState } from "react";
import { resetPassword, confirmResetPassword } from "@/lib/auth";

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
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Enter your email and we&apos;ll send you a code to reset your password.
        </p>

        <div>
          <label htmlFor="forgot-email" className="block text-sm font-medium mb-1">
            Email
          </label>
          <input
            id="forgot-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                       dark:bg-gray-800 dark:border-gray-600 dark:text-white"
            placeholder="you@example.com"
          />
        </div>

        {error && (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white
                     hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500
                     disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Sending code…
            </span>
          ) : (
            "Send reset code"
          )}
        </button>

        <button
          type="button"
          onClick={onSwitchToSignIn}
          className="w-full text-center text-sm text-blue-600 hover:underline dark:text-blue-400"
        >
          Back to sign in
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleConfirmReset} className="space-y-4">
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Enter the code sent to <strong>{email}</strong> and your new password.
      </p>

      <div>
        <label htmlFor="reset-code" className="block text-sm font-medium mb-1">
          Reset Code
        </label>
        <input
          id="reset-code"
          type="text"
          required
          inputMode="numeric"
          pattern="[0-9]{6}"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm tracking-widest text-center
                     focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                     dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          placeholder="000000"
        />
      </div>

      <div>
        <label htmlFor="reset-new-password" className="block text-sm font-medium mb-1">
          New Password
        </label>
        <input
          id="reset-new-password"
          type="password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
                     focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                     dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          placeholder="Min 8 characters"
        />
      </div>

      <div>
        <label htmlFor="reset-confirm-password" className="block text-sm font-medium mb-1">
          Confirm New Password
        </label>
        <input
          id="reset-confirm-password"
          type="password"
          required
          minLength={8}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
                     focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                     dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          placeholder="Repeat new password"
        />
      </div>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white
                   hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500
                   disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Resetting password…
          </span>
        ) : (
          "Reset password"
        )}
      </button>

      <button
        type="button"
        onClick={onSwitchToSignIn}
        className="w-full text-center text-sm text-blue-600 hover:underline dark:text-blue-400"
      >
        Back to sign in
      </button>
    </form>
  );
}
