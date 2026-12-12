"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { themeStorageKey } from "./theme-init";

export type Theme = "dark" | "light";
export type ThemePreference = Theme | "system";
export const THEME_OPTIONS = ["system", "light", "dark"] as const;

interface ThemeCtx {
  preference: ThemePreference;
  setTheme: (value: ThemePreference) => void;
}

const Ctx = createContext<ThemeCtx>({ preference: "system", setTheme: () => {} });

function applyTheme(preference: ThemePreference, darkMode: MediaQueryList) {
  const chosen = preference === "system" ? (darkMode.matches ? "dark" : "light") : preference;
  document.documentElement.classList.remove("dark", "light");
  document.documentElement.classList.add(chosen);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<ThemePreference | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(themeStorageKey);
      setPreference(saved === "dark" || saved === "light" ? saved : "system");
    } catch { setPreference("system"); }
  }, []);

  useEffect(() => {
    if (!preference) return;
    const darkMode = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => applyTheme(preference, darkMode);
    sync();
    darkMode.addEventListener("change", sync);
    return () => darkMode.removeEventListener("change", sync);
  }, [preference]);

  function setTheme(next: ThemePreference) {
    setPreference(next);
    applyTheme(next, window.matchMedia("(prefers-color-scheme: dark)"));
    try { localStorage.setItem(themeStorageKey, next); } catch { /* Preference still works for this page. */ }
  }

  return <Ctx.Provider value={{ preference: preference ?? "system", setTheme }}>{children}</Ctx.Provider>;
}

export function useTheme(): ThemeCtx {
  return useContext(Ctx);
}
