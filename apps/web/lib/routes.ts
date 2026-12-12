import type { Locale } from "./i18n";

export const staticPaths = ["/", "/search", "/directory", "/learn", "/tasks", "/workflows", "/about"] as const;
export type StaticPath = (typeof staticPaths)[number];

export function routePath(pathname: string) {
  return pathname.replace(/^\/zh-tw(?=\/|$)/, "").replace(/\/+$/, "") || "/";
}

export function localizedHref(href: string, locale: Locale) {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const suffixIndex = href.search(/[?#]/);
  const pathname = suffixIndex === -1 ? href : href.slice(0, suffixIndex);
  const suffix = suffixIndex === -1 ? "" : href.slice(suffixIndex);
  const base = routePath(pathname);
  const prefix = locale === "zh-TW" ? "/zh-tw" : "";
  return `${prefix}${base === "/" ? "/" : `${base}/`}${suffix}`;
}
