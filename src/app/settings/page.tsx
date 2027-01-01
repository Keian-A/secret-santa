"use client";

import { useEffect, useState } from "react";
import { setTheme, Theme } from "@/components/ThemeProvider";

const THEME_KEY = "theme";
const SESSION_KEY = "ss_session";

export default function SettingsPage() {
  const [theme, setThemeState] = useState<Theme>("light");
  const [authed, setAuthed] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [profileStatus, setProfileStatus] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  useEffect(() => {
    const stored = (localStorage.getItem(THEME_KEY) as Theme | null) || "light";
    setThemeState(stored);
    // auth state
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      setAuthed(Boolean(raw));
      if (raw) {
        try {
          const s = JSON.parse(raw) as { id?: string; email?: string };
          setUserId(s.id ?? null);
          setProfileEmail(s.email ?? "");
        } catch {}
      } else {
        setUserId(null);
        setProfileEmail("");
      }
    } catch {
      setAuthed(false);
      setUserId(null);
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === SESSION_KEY) {
        const next = e.newValue;
        setAuthed(Boolean(next));
        if (next) {
          try {
            const s = JSON.parse(next) as { id?: string; email?: string };
            setUserId(s.id ?? null);
            setProfileEmail(s.email ?? "");
          } catch {}
        } else {
          setUserId(null);
          setProfileEmail("");
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    async function loadProfile() {
      setProfileStatus(null);
      setProfileError(null);
      if (!userId) return;
      try {
        const res = await fetch(`/api/account?userId=${encodeURIComponent(userId)}`);
        const data = await res.json();
        if (!res.ok) {
          setProfileError(data.error || "Failed to load profile");
        } else {
          setProfileName(data.name || "");
          setProfileEmail((current) => data.email || current);
        }
      } catch {
        setProfileError("Network error loading profile");
      }
    }
    if (authed) loadProfile();
  }, [authed, userId]);

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    setProfileError(null);
    setProfileStatus(null);
    if (!userId) return;
    if (!profileName.trim()) {
      setProfileError("Name cannot be empty");
      return;
    }
    setProfileLoading(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, name: profileName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileError(data.error || "Failed to update name");
      } else {
        setProfileStatus("Saved");
      }
    } catch {
      setProfileError("Network error saving name");
    } finally {
      setProfileLoading(false);
    }
  }

  function onChange(next: Theme) {
    setThemeState(next);
    setTheme(next);
  }

  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-14">
      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Settings</h1>
      <p className="mt-2 text-sm text-foreground/80">
        Personalize how Secret Santa looks. Account options will be available once authentication is added.
      </p>

      <section className="mt-6 rounded-lg border border-black/10 dark:border-white/10 bg-background p-5 shadow-sm">
        <h2 className="text-base sm:text-lg font-medium">Appearance</h2>
        <fieldset className="mt-3 grid gap-2">
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="theme"
              value="light"
              checked={theme === "light"}
              onChange={() => onChange("light")}
            />
            Light mode
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="theme"
              value="dark"
              checked={theme === "dark"}
              onChange={() => onChange("dark")}
            />
            Dark mode
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="theme"
              value="gray"
              checked={theme === "gray"}
              onChange={() => onChange("gray")}
            />
            Gray mode
          </label>
        </fieldset>
      </section>

      {authed && (
        <section className="mt-6 rounded-lg border border-black/10 dark:border-white/10 bg-background p-5 shadow-sm">
          <h2 className="text-base sm:text-lg font-medium">Account</h2>
          <p className="mt-2 text-sm text-foreground/80">Update your display name.</p>
          <form onSubmit={saveName} className="mt-3 grid gap-2 sm:max-w-sm">
            {profileError && (
              <div className="text-sm text-red-600 dark:text-red-400" role="alert">{profileError}</div>
            )}
            {profileStatus && (
              <div className="text-sm text-green-700 dark:text-green-400" role="status">{profileStatus}</div>
            )}
            <label className="grid gap-1">
              <span className="text-sm font-medium">Display name</span>
              <input
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="h-10 px-3 rounded-md border border-black/10 dark:border-white/15 bg-background"
                placeholder="Your name"
              />
            </label>
            <div className="text-xs text-foreground/70">Email: {profileEmail || ""}</div>
            <div className="mt-1">
              <button
                type="submit"
                disabled={profileLoading}
                className="inline-flex items-center justify-center h-9 px-3 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 disabled:opacity-60"
              >
                {profileLoading ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </section>
      )}
    </main>
  );
}

