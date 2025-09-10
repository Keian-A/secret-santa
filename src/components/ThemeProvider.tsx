"use client";

import { useEffect } from "react";

export type Theme = "light" | "dark" | "gray";

const THEME_KEY = "theme";

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const stored = (localStorage.getItem(THEME_KEY) as Theme | null) || "light";
    applyTheme(stored);

    function onStorage(e: StorageEvent) {
      if (e.key === THEME_KEY && e.newValue) {
        applyTheme(e.newValue as Theme);
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return <>{children}</>;
}

export function setTheme(theme: Theme) {
  if (typeof window === "undefined") return;
  localStorage.setItem(THEME_KEY, theme);
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
}

