"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./AuthContext";
import ProfileCompletion from "./ProfileCompletion";

const PUBLIC_ROUTES = ["/", "/pricing", "/auth"];
const PUBLIC_PREFIXES = ["/docs"];

function isPublicRoute(pathname: string): boolean {
  if (PUBLIC_ROUTES.includes(pathname)) return true;
  return PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export default function AuthWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, loading, profileComplete } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated && !isPublicRoute(pathname)) {
      router.replace(`/auth?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    if (isAuthenticated && pathname === "/auth") {
      const params = new URLSearchParams(window.location.search);
      router.replace(params.get("redirect") || "/");
      return;
    }
  }, [isAuthenticated, loading, pathname, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <svg
            className="animate-spin h-8 w-8 text-blue-600"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          <p className="text-sm text-gray-500">Loading…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated && !isPublicRoute(pathname)) {
    return null;
  }

  if (
    isAuthenticated &&
    !profileComplete &&
    pathname !== "/auth" &&
    pathname !== "/profile-complete"
  ) {
    return <ProfileCompletion />;
  }

  return <>{children}</>;
}
