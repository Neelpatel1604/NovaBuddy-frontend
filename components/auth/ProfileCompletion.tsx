"use client";

import { FormEvent, useState } from "react";
import { updateUserAttributes } from "@/lib/auth";
import { useAuth } from "./AuthContext";

export default function ProfileCompletion() {
  const { user, refreshUser } = useAuth();
  const [company, setCompany] = useState(
    user?.attributes["custom:company"] ?? ""
  );
  const [role, setRole] = useState(user?.attributes["custom:role"] ?? "");
  const [country, setCountry] = useState(
    user?.attributes["custom:country"] ?? ""
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!company.trim() || !role.trim() || !country.trim()) {
      setError("All fields are required");
      return;
    }

    setLoading(true);
    try {
      await updateUserAttributes({
        "custom:company": company.trim(),
        "custom:role": role.trim(),
        "custom:country": country.trim(),
      });
      await refreshUser();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update profile"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50 dark:bg-gray-950">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold tracking-tight">
            Complete your profile
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Just a few more details before you get started.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="profile-company"
                className="block text-sm font-medium mb-1"
              >
                Company <span className="text-red-500">*</span>
              </label>
              <input
                id="profile-company"
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
                           focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                           dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                placeholder="Acme Inc."
              />
            </div>

            <div>
              <label
                htmlFor="profile-role"
                className="block text-sm font-medium mb-1"
              >
                Role <span className="text-red-500">*</span>
              </label>
              <input
                id="profile-role"
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
                           focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                           dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                placeholder="Developer"
              />
            </div>

            <div>
              <label
                htmlFor="profile-country"
                className="block text-sm font-medium mb-1"
              >
                Country <span className="text-red-500">*</span>
              </label>
              <input
                id="profile-country"
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
                           focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                           dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                placeholder="United States"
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
                  Saving…
                </span>
              ) : (
                "Continue"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
