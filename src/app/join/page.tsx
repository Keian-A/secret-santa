"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "ss_join_codes";

function loadCodes(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function saveCodes(codes: string[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(codes));
}

export default function JoinPage() {
  const [code, setCode] = useState("");
  const [codes, setCodes] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setCodes(loadCodes());
  }, []);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const entered = code.trim().toUpperCase();
    if (!entered) {
      setError("Please enter an invite code.");
      return;
    }
    if (!/^[A-Z0-9]{6,12}$/.test(entered)) {
      setError("Invite code should be 6–12 letters/numbers.");
      return;
    }

    const next = Array.from(new Set([entered, ...codes]));
    setCodes(next);
    saveCodes(next);
    setSuccess(`Joined with code ${entered}.`);
    setCode("");
  }

  return (
    <main className="mx-auto max-w-md px-4 sm:px-6 py-10 sm:py-14">
      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Join a Group</h1>
      <p className="mt-2 text-sm text-foreground/80">
        Enter the invite code you received to join a Secret Santa group.
      </p>

      <form onSubmit={onSubmit} className="mt-6 grid gap-3 rounded-lg border border-black/10 dark:border-white/10 bg-background p-5 shadow-sm">
        {error && (
          <div className="text-sm text-red-600 dark:text-red-400" role="alert">
            {error}
          </div>
        )}
        {success && (
          <div className="text-sm text-green-700 dark:text-green-400" role="status">
            {success}
          </div>
        )}
        <label className="grid gap-1">
          <span className="text-sm font-medium">Invite code</span>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g., 8‑CHARCODE"
            className="h-10 px-3 rounded-md border border-black/10 dark:border-white/15 bg-background tracking-widest uppercase"
            aria-label="Invite code"
          />
        </label>
        <button
          type="submit"
          className="mt-2 inline-flex items-center justify-center h-10 px-4 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90"
        >
          Join Group
        </button>
      </form>

      {codes.length > 0 && (
        <section className="mt-6">
          <h2 className="text-base font-medium">Recently joined codes</h2>
          <ul className="mt-2 grid gap-2">
            {codes.map((c) => (
              <li key={c} className="flex items-center justify-between rounded border border-black/10 dark:border-white/10 px-3 py-2">
                <code className="font-mono text-sm">{c}</code>
                <span className="text-xs text-foreground/60">Saved locally</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

