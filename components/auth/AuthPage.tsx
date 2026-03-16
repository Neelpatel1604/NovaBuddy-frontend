"use client";

import { useState } from "react";
import { useAuth } from "./AuthContext";
import SignInForm from "./SignInForm";
import SignUpForm from "./SignUpForm";
import ConfirmCodeForm from "./ConfirmCodeForm";
import ForgotPasswordForm from "./ForgotPasswordForm";

export type AuthMode =
  | "signIn"
  | "signUp"
  | "confirmSignUp"
  | "forgotPassword";

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>("signIn");
  const [confirmEmail, setConfirmEmail] = useState("");
  const { refreshUser } = useAuth();

  async function handleSignInSuccess() {
    await refreshUser();
  }

  function handleNeedConfirmation(email: string) {
    setConfirmEmail(email);
    setMode("confirmSignUp");
  }

  function handleConfirmed() {
    setMode("signIn");
  }

  function handleResetComplete() {
    setMode("signIn");
  }

  const titles: Record<AuthMode, string> = {
    signIn: "Welcome back",
    signUp: "Create your account",
    confirmSignUp: "Verify your email",
    forgotPassword: "Reset password",
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50 dark:bg-gray-950">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold tracking-tight">
            Nova Buddy
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {titles[mode]}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 p-6">
          {mode === "signIn" && (
            <SignInForm
              onSuccess={handleSignInSuccess}
              onSwitchToSignUp={() => setMode("signUp")}
              onSwitchToForgotPassword={() => setMode("forgotPassword")}
            />
          )}

          {mode === "signUp" && (
            <SignUpForm
              onNeedConfirmation={handleNeedConfirmation}
              onSwitchToSignIn={() => setMode("signIn")}
            />
          )}

          {mode === "confirmSignUp" && (
            <ConfirmCodeForm
              email={confirmEmail}
              onConfirmed={handleConfirmed}
              onSwitchToSignIn={() => setMode("signIn")}
            />
          )}

          {mode === "forgotPassword" && (
            <ForgotPasswordForm
              onResetComplete={handleResetComplete}
              onSwitchToSignIn={() => setMode("signIn")}
            />
          )}
        </div>
      </div>
    </div>
  );
}
