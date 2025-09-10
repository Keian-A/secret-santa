"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const SESSION_KEY = "ss_session";
const PENDING_JOIN_KEY = "ss_pending_join_code";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failedOnce, setFailedOnce] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        setFailedOnce(true);
      } else {
        // lightweight client-side session for now
        localStorage.setItem(SESSION_KEY, JSON.stringify({ id: data.id, email: data.email }));
        try { window.dispatchEvent(new Event("ss-authchange")); } catch {}
        // If there was a pending invite code, auto join then redirect
        const pending = localStorage.getItem(PENDING_JOIN_KEY);
        if (pending) {
          try {
            await fetch("/api/groups/join", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ userId: data.id, code: pending }),
            });
          } catch {}
          localStorage.removeItem(PENDING_JOIN_KEY);
          try { window.dispatchEvent(new Event("ss-authchange")); } catch {}
          router.push("/groups/mine");
          return;
        }
        router.push("/");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 sm:px-6 py-10 sm:py-14">
      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Log in</h1>
      <p className="mt-2 text-sm text-foreground/80">Enter your email and password to continue.</p>

      <form onSubmit={onSubmit} className="mt-6 grid gap-3 rounded-lg border border-black/10 dark:border-white/10 bg-background p-5 shadow-sm">
        {error && (
          <div className="text-sm text-red-600 dark:text-red-400" role="alert">{error}</div>
        )}
        {failedOnce && (
          <div className="text-xs text-foreground/80">
            Don’t have an account? <a className="underline" href="/signup">Create one</a>.
          </div>
        )}
        <label className="grid gap-1">
          <span className="text-sm font-medium">Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-10 px-3 rounded-md border border-black/10 dark:border-white/15 bg-background"
          />
        </label>
        <label className="grid gap-1">
          <span className="text-sm font-medium">Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-10 px-3 rounded-md border border-black/10 dark:border-white/15 bg-background"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex items-center justify-center h-10 px-4 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Log in"}
        </button>
      </form>
    </main>
  );
}
