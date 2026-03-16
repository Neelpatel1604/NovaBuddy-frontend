"use client";

import "@/lib/auth";
import { AuthProvider } from "./AuthContext";
import AuthWrapper from "./AuthWrapper";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AuthWrapper>{children}</AuthWrapper>
    </AuthProvider>
  );
}
