"use client";

import { useEffect, useMemo, useState } from "react";

type Group = {
  id: string;
  name: string;
  budget?: number;
  revealDate?: string;
  inviteCode: string;
  assignments?: Record<string, string>;
};

const SESSION_KEY = "ss_session";

export default function GroupsPage() {
  const [name, setName] = useState("");
  const [budget, setBudget] = useState("");
  const [revealDate, setRevealDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [created, setCreated] = useState<Group | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      const s = raw ? (JSON.parse(raw) as { id?: string }) : null;
      setUserId(s?.id ?? null);
    } catch {}
  }, []);

  useEffect(() => {
    async function load() {
      if (!userId) return;
      try {
        const res = await fetch(`/api/groups?userId=${encodeURIComponent(userId)}`);
        const data = await res.json();
        if (res.ok) setGroups(data.groups || []);
      } catch {}
    }
    load();
  }, [userId]);

  const shareUrl = useMemo(() => {
    if (!created) return "";
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/join/${created.inviteCode}`;
  }, [created]);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please enter a group name.");
      return;
    }
    const b = budget.trim() ? Number(budget) : undefined;
    if (b !== undefined && (Number.isNaN(b) || b < 0)) {
      setError("Budget must be a positive number.");
      return;
    }
    if (!userId) {
      setError("Please log in to create a group.");
      return;
    }
    try {
      const res = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ownerId: userId, name: trimmed, budget: b, revealDate: revealDate || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create group");
      } else {
        const g: Group = data;
        setCreated(g);
        setGroups((prev) => [g, ...prev]);
        setName("");
        setBudget("");
        setRevealDate("");
      }
    } catch {
      setError("Network error. Please try again.");
    }
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      alert("Copied to clipboard");
    } catch {
      // no-op
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-10">
      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Create a Group</h1>
      <p className="mt-2 text-sm text-foreground/80">
        Make a private gift exchange group. You’ll get an invite code that others can use to join.
      </p>

      <form onSubmit={onCreate} className="mt-6 grid gap-4 rounded-lg border border-black/10 dark:border-white/10 bg-background p-5 shadow-sm">
        {error && (
          <div className="text-sm text-red-600 dark:text-red-400" role="alert">
            {error}
          </div>
        )}
        <label className="grid gap-1">
          <span className="text-sm font-medium">Group name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Family 2025"
            className="h-10 px-3 rounded-md border border-black/10 dark:border-white/15 bg-background"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="grid gap-1">
            <span className="text-sm font-medium">Budget (optional)</span>
            <input
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="e.g., 50"
              inputMode="decimal"
              className="h-10 px-3 rounded-md border border-black/10 dark:border-white/15 bg-background"
            />
          </label>
          <label className="grid gap-1">
            <span className="text-sm font-medium">Reveal date (optional)</span>
            <input
              type="date"
              value={revealDate}
              onChange={(e) => setRevealDate(e.target.value)}
              className="h-10 px-3 rounded-md border border-black/10 dark:border-white/15 bg-background"
            />
          </label>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            className="inline-flex items-center justify-center h-10 px-4 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90"
          >
            Create Group
          </button>
        </div>
      </form>

      {created && (
        <section className="mt-6 rounded-lg border border-black/10 dark:border-white/10 bg-background p-5 shadow-sm">
          <h2 className="text-base sm:text-lg font-medium">Group created</h2>
          <div className="mt-2 text-sm">
            <div><span className="font-medium">Name:</span> {created.name}</div>
            {created.budget !== undefined && (
              <div><span className="font-medium">Budget:</span> ${""}{created.budget}</div>
            )}
            {created.revealDate && (
              <div><span className="font-medium">Reveal:</span> {created.revealDate}</div>
            )}
            <div className="mt-2 flex items-center gap-2">
              <span className="font-medium">Invite code:</span>
              <code className="px-2 py-0.5 rounded bg-foreground/10 font-mono text-sm">{created.inviteCode}</code>
              <button onClick={() => copy(created.inviteCode)} className="text-xs px-2 h-7 rounded border border-black/10 dark:border-white/15 hover:bg-foreground/5">Copy</button>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="font-medium">Share link:</span>
              <a href={shareUrl} className="text-sm underline break-all" onClick={(e) => e.preventDefault()}>
                {shareUrl}
              </a>
              <button onClick={() => copy(shareUrl)} className="text-xs px-2 h-7 rounded border border-black/10 dark:border-white/15 hover:bg-foreground/5">Copy</button>
            </div>
          </div>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-base sm:text-lg font-medium">Your groups</h2>
        {groups.length === 0 ? (
          <p className="mt-2 text-sm text-foreground/80">No groups yet. Create your first group above.</p>
        ) : (
          <ul className="mt-3 grid gap-3">
            {groups.map((g) => (
              <li key={g.id} className="rounded-md border border-black/10 dark:border-white/10 p-4 flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">{g.name}</div>
                  {g.assignments ? (
                    <div className="text-xs text-foreground/70">Activated</div>
                  ) : (
                    <div className="text-xs text-foreground/70">Invite: {g.inviteCode}</div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => copy(g.inviteCode)} className="text-xs px-2 h-7 rounded border border-black/10 dark:border-white/15 hover:bg-foreground/5">Copy code</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

