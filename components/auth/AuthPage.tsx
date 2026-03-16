"use client";

import { useState } from "react";
import { useAuth } from "./AuthContext";
import SignInForm from "./SignInForm";
import SignUpForm from "./SignUpForm";
import ConfirmCodeForm from "./ConfirmCodeForm";
import ForgotPasswordForm from "./ForgotPasswordForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles } from "lucide-react";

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

  const titles: Record<AuthMode, string> = {
    signIn: "Welcome back",
    signUp: "Create your account",
    confirmSignUp: "Verify your email",
    forgotPassword: "Reset password",
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <Sparkles className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight font-[family-name:var(--font-space-grotesk)]">
              NovaBuddy
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">{titles[mode]}</p>
        </div>

        <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <CardTitle className="sr-only">{titles[mode]}</CardTitle>
          </CardHeader>
          <CardContent>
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
                onConfirmed={() => setMode("signIn")}
                onSwitchToSignIn={() => setMode("signIn")}
              />
            )}
            {mode === "forgotPassword" && (
              <ForgotPasswordForm
                onResetComplete={() => setMode("signIn")}
                onSwitchToSignIn={() => setMode("signIn")}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
