"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { DEFAULT_LOCALE, DICT, type Locale } from "./i18n";
import type { Tool } from "./types";
import { localizedHref } from "./routes";
import { protectSearchLocation } from "./search-query";

const LS_LOCALE   = "osint-hub-locale";
const LS_SETTINGS = "osint-hub-settings";

/* ── App settings interface ──────────────────────────────────── */
export interface AppSettings {
  showFullEthicalGuidance: boolean;
  showMascot: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  showFullEthicalGuidance: true,
  showMascot: false,
};

/* ── Context type ────────────────────────────────────────────── */
interface LocaleCtx {
  locale:         Locale;
  setLocale:      (l: Locale) => void;
  dict:           (typeof DICT)[Locale];
  settings:       AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
}

const Ctx = createContext<LocaleCtx>({
  locale:         DEFAULT_LOCALE,
  setLocale:      () => {},
  dict:           DICT[DEFAULT_LOCALE],
  settings:       DEFAULT_SETTINGS,
  updateSettings: () => {},
});

/* ── Provider ────────────────────────────────────────────────── */
export function LocaleProvider({ locale: routeLocale, children, localizeFallback = false }: {
  locale: Locale;
  children: ReactNode;
  localizeFallback?: boolean;
}) {
  const [fallbackLocale, setFallbackLocale] = useState<Locale>(routeLocale);
  const [settings, setSettingsState] = useState<AppSettings>(DEFAULT_SETTINGS);
  const locale = localizeFallback ? fallbackLocale : routeLocale;

  useEffect(() => {
    if (!localizeFallback) return;
    const locale = window.location.pathname.split("/")[1] === "zh-tw" ? "zh-TW" : "en";
    document.documentElement.lang = locale;
    document.title = locale === "zh-TW" ? "找不到這個頁面 — OSINT Hub" : "Page not found — OSINT Hub";
    setFallbackLocale(locale);
  }, [localizeFallback]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_SETTINGS) ?? "null");
      if (saved) setSettingsState({
        showFullEthicalGuidance: typeof saved.showFullEthicalGuidance === "boolean"
          ? saved.showFullEthicalGuidance : DEFAULT_SETTINGS.showFullEthicalGuidance,
        showMascot: typeof saved.showMascot === "boolean" ? saved.showMascot : DEFAULT_SETTINGS.showMascot,
      });
      // Migrate the old browser-only preference at the public entry point.
      if (window.location.pathname === "/") {
        const previous = localStorage.getItem(LS_LOCALE);
        localStorage.removeItem(LS_LOCALE);
        if (previous === "zh-TW") {
          const { pathname, search, hash } = protectSearchLocation();
          window.location.replace(localizedHref(pathname + search + hash, previous));
        }
      }
    } catch { /* Settings are also usable without local storage. */ }
  }, []);

  function setLocale(next: Locale) {
    if (next === locale) return;
    const { pathname, search, hash } = protectSearchLocation();
    try { localStorage.removeItem(LS_LOCALE); } catch { /* Ignore unavailable settings storage. */ }
    window.location.assign(localizedHref(pathname + search + hash, next));
  }

  function updateSettings(patch: Partial<AppSettings>) {
    setSettingsState((prev) => {
      const next = { ...prev, ...patch };
      try { localStorage.setItem(LS_SETTINGS, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }

  return (
    <Ctx.Provider
      value={{
        locale,
        setLocale,
        dict:           DICT[locale],
        settings,
        updateSettings,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useLocale(): LocaleCtx {
  return useContext(Ctx);
}

/* ══════════════════════════════════════════════════════════════
   HELPER FUNCTIONS (pure, no React dependency)
   ══════════════════════════════════════════════════════════════ */

/**
 * Returns the best available description for a tool given the current locale.
 * EN  → description_en   → description_zh_tw → raw_description → ""
 * zhTW→ description_zh_tw → description_en  → raw_description → ""
 */
export function getToolDescription(tool: Tool, locale: Locale): string {
  if (locale === "zh-TW") {
    return (
      tool.description_zh_tw ??
      tool.description_en    ??
      tool.raw_description   ??
      ""
    );
  }
  return (
    tool.description_en    ??
    tool.description_zh_tw ??
    tool.raw_description   ??
    ""
  );
}

/**
 * Returns a locale-translated difficulty label.
 * Falls back to the raw value if no translation exists.
 */
export function formatDifficulty(d: string, locale: Locale): string {
  return DICT[locale].labels.difficulty[d] ?? d;
}

/**
 * Returns a locale-translated risk level label.
 */
export function formatRiskLevel(r: string, locale: Locale): string {
  return DICT[locale].labels.riskLevel[r] ?? r;
}

/**
 * Returns a locale-translated safety badge label.
 */
export function formatSafetyBadge(b: string, locale: Locale): string {
  return DICT[locale].labels.safetyBadge[b] ?? b;
}

/**
 * Returns a locale-translated workflow tag (badge, difficulty, risk).
 * Tries difficulty → riskLevel → safetyBadge in order.
 */
export function formatWorkflowTag(tag: string, locale: Locale): string {
  const d = DICT[locale];
  return (
    d.labels.difficulty[tag] ??
    d.labels.riskLevel[tag]  ??
    d.labels.safetyBadge[tag] ??
    tag
  );
}
