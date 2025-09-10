"use client";

import { useEffect, useState } from "react";
import { setTheme, Theme } from "@/components/ThemeProvider";

const THEME_KEY = "theme";

export default function SettingsPage() {
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    const stored = (localStorage.getItem(THEME_KEY) as Theme | null) || "light";
    setThemeState(stored);
  }, []);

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

      <section className="mt-6 rounded-lg border border-black/10 dark:border-white/10 bg-background p-5 shadow-sm">
        <h2 className="text-base sm:text-lg font-medium">Account</h2>
        <p className="mt-2 text-sm text-foreground/80">
          Sign-in and account management will appear here once the backend is ready.
        </p>
      </section>
    </main>
  );
}

