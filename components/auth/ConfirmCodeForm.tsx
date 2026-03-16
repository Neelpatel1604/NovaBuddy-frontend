"use client";

import { FormEvent, useState } from "react";
import { confirmSignUp, resendSignUpCode } from "@/lib/auth";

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
      if (result.isSignUpComplete) {
        onConfirmed();
      }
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
      <p className="text-sm text-gray-600 dark:text-gray-400">
        We sent a verification code to <strong>{email}</strong>
      </p>

      <div>
        <label htmlFor="confirm-code" className="block text-sm font-medium mb-1">
          Confirmation Code
        </label>
        <input
          id="confirm-code"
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

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      {resent && (
        <p className="text-sm text-green-600 dark:text-green-400">
          Code resent! Check your email.
        </p>
      )}

      <button
        type="submit"
        disabled={loading || code.length !== 6}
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
            Verifying…
          </span>
        ) : (
          "Verify"
        )}
      </button>

      <div className="flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={handleResend}
          className="text-blue-600 hover:underline dark:text-blue-400"
        >
          Resend code
        </button>
        <button
          type="button"
          onClick={onSwitchToSignIn}
          className="text-blue-600 hover:underline dark:text-blue-400"
        >
          Back to sign in
        </button>
      </div>
    </form>
  );
}
