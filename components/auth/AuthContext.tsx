"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import {
  getCurrentUser,
  getUserAttributes,
  signOut as authSignOut,
  isProfileComplete,
} from "@/lib/auth";

interface UserInfo {
  username: string;
  userId: string;
  attributes: Record<string, string>;
}

interface AuthContextValue {
  user: UserInfo | null;
  isAuthenticated: boolean;
  loading: boolean;
  profileComplete: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await getCurrentUser();
      const attrs = await getUserAttributes();
      const attributes: Record<string, string> = {};
      for (const [key, value] of Object.entries(attrs)) {
        if (value) attributes[key] = value;
      }
      setUser({
        username: currentUser.username,
        userId: currentUser.userId,
        attributes,
      });
    } catch {
      setUser(null);
    }
  }, []);

  const logout = useCallback(async () => {
    await authSignOut();
    setUser(null);
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setLoading(false));
  }, [refreshUser]);

  const profileComplete = useMemo(
    () => (user ? isProfileComplete(user.attributes) : false),
    [user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      loading,
      profileComplete,
      refreshUser,
      logout,
    }),
    [user, loading, profileComplete, refreshUser, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
