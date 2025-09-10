"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Errors = Partial<Record<"name" | "email" | "dob" | "password" | "confirm", string>> & {
  error?: string;
};

const SESSION_KEY = "ss_session";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [dob, setDob] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [success, setSuccess] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setSuccess(null);
    // client-side check: passwords match
    if (password !== confirm) {
      setErrors({ confirm: "Passwords do not match" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, dob, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.errors || { error: data.error || "Registration failed" });
      } else {
        // Auto-login: persist lightweight client session and go home
        try {
          localStorage.setItem(
            SESSION_KEY,
            JSON.stringify({ id: data.id, email: data.email })
          );
          window.dispatchEvent(new Event("ss-authchange"));
        } catch {}
        router.push("/");
        return;
      }
    } catch {
      setErrors({ error: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 sm:px-6 py-10 sm:py-14">
      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Create Account</h1>
      <p className="mt-2 text-sm text-foreground/80">
        Sign up with your name, email, and a password. Date of birth helps personalize your experience.
      </p>

      <form onSubmit={onSubmit} className="mt-6 grid gap-3 rounded-lg border border-black/10 dark:border-white/10 bg-background p-5 shadow-sm">
        {errors.error && (
          <div className="text-sm text-red-600 dark:text-red-400" role="alert">{errors.error}</div>
        )}

        <label className="grid gap-1">
          <span className="text-sm font-medium">Name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jane Doe"
            className="h-10 px-3 rounded-md border border-black/10 dark:border-white/15 bg-background"
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && <span className="text-xs text-red-600">{errors.name}</span>}
        </label>

        <label className="grid gap-1">
          <span className="text-sm font-medium">Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-10 px-3 rounded-md border border-black/10 dark:border-white/15 bg-background"
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <span className="text-xs text-red-600">{errors.email}</span>}
        </label>

        <label className="grid gap-1">
          <span className="text-sm font-medium">Date of birth</span>
          <input
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="h-10 px-3 rounded-md border border-black/10 dark:border-white/15 bg-background"
            aria-invalid={Boolean(errors.dob)}
          />
          {errors.dob && <span className="text-xs text-red-600">{errors.dob}</span>}
        </label>

        <label className="grid gap-1">
          <span className="text-sm font-medium">Password</span>
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="h-10 px-3 rounded-md border border-black/10 dark:border-white/15 bg-background"
            aria-invalid={Boolean(errors.password)}
          />
          {errors.password && <span className="text-xs text-red-600">{errors.password}</span>}
        </label>

        <label className="grid gap-1">
          <span className="text-sm font-medium">Confirm password</span>
          <input
            type={showPassword ? "text" : "password"}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Re-enter password"
            className="h-10 px-3 rounded-md border border-black/10 dark:border-white/15 bg-background"
            aria-invalid={Boolean(errors.confirm)}
          />
          {errors.confirm && <span className="text-xs text-red-600">{errors.confirm}</span>}
        </label>

        <div className="flex items-center justify-end">
          <label className="inline-flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
            />
            Show password
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex items-center justify-center h-10 px-4 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Creating..." : "Create Account"}
        </button>
      </form>
    </main>
  );
}
