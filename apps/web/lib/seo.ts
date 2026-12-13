import type { Metadata } from "next";
import type { Locale } from "./i18n";
import { localizedHref, type StaticPath } from "./routes";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.205044.xyz").replace(/\/+$/, "");
export const SITE_NAME = "OSINT Hub";
export const DEFAULT_OG_IMAGE_URL = `${SITE_URL}/og-image.png`;

const pageCopy: Record<StaticPath, Record<Locale, readonly [string, string]>> = {
  "/": {
    en: ["OSINT Hub — Find Public Information", "Find public sources for a person, company or website and learn what to search and how to read the results."],
    "zh-TW": ["OSINT Hub — 找公開資料", "依姓名、公司名稱或網址找公開來源，了解怎麼搜尋和閱讀結果。"],
  },
  "/search": {
    en: ["Find resources", "Find public-source research resources using everyday keywords, with practical first steps and coverage notes."],
    "zh-TW": ["找查證資源", "輸入日常關鍵詞，依查證目的與地區找資源，查看操作起點和適用範圍。"],
  },
  "/directory": {
    en: ["Resource directory", "Browse public-source research tools and websites by access, difficulty and documented coverage."],
    "zh-TW": ["工具目錄", "瀏覽公開資訊查證工具和網站，依存取條件、使用難度和涵蓋範圍選擇。"],
  },
  "/learn": {
    en: ["OSINT basics", "Understand digital footprints, choose search terms, find official sources and check what the original record says."],
    "zh-TW": ["OSINT 入門", "認識數位足跡、搜尋詞和官方資料庫，了解怎麼找資料與核對原始來源。"],
  },
  "/tasks": {
    en: ["Practical research tasks", "Investigate photos, public notices and more. Collect evidence, cite the entries that support your conclusion and export a Markdown report."],
    "zh-TW": ["查證實作", "練習查證照片、公開公告與其他資料。逐條收集和引用證據，匯出可複查的 Markdown 報告。"],
  },
  "/workflows": {
    en: ["Research workflows", "Browse step-by-step guides for planning public-source research, selecting sources and reviewing evidence."],
    "zh-TW": ["查證工作流", "依情境選擇公開資訊查證流程，從準備、選來源到核對記錄。"],
  },
  "/about": {
    en: ["About OSINT Hub", "Learn about OSINT Hub, its educational purpose, attribution and responsible use of public sources."],
    "zh-TW": ["關於 OSINT Hub", "了解專案定位、資料來源、資源審核方式與負責任的公開資料使用。"],
  },
};

export function pageUrl(path: string, locale: Locale = "en") {
  return SITE_URL + localizedHref(path, locale);
}

export function languageUrls(path: string) {
  return { en: pageUrl(path), "zh-TW": pageUrl(path, "zh-TW"), "x-default": pageUrl(path) };
}

export function buildPageMetadata({ title, description, path, locale = "en" }: {
  title: string;
  description: string;
  path: string;
  locale?: Locale;
}): Metadata {
  const titleWithBrand = title.includes(SITE_NAME) ? title : `${title} — ${SITE_NAME}`;
  const canonical = pageUrl(path, locale);
  return {
    title: titleWithBrand,
    description,
    alternates: { canonical, languages: languageUrls(path) },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: locale === "zh-TW" ? "zh_TW" : "en_US",
      alternateLocale: locale === "zh-TW" ? "en_US" : "zh_TW",
      url: canonical,
      title: titleWithBrand,
      description,
      images: [{ url: DEFAULT_OG_IMAGE_URL, width: 1200, height: 630, alt: titleWithBrand, type: "image/png" }],
    },
    twitter: { card: "summary_large_image", title: titleWithBrand, description, images: [DEFAULT_OG_IMAGE_URL] },
  };
}

export function staticPageMetadata(path: StaticPath, locale: Locale = "en") {
  const [title, description] = pageCopy[path][locale];
  return buildPageMetadata({ path, locale, title, description });
}

export function siteMetadata(locale: Locale): Metadata {
  return {
    ...staticPageMetadata("/", locale),
    metadataBase: new URL(SITE_URL),
    authors: [{ name: SITE_NAME }],
    icons: {
      icon: [
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon-32x32.png", sizes: "32x32", type: "image/png" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
    manifest: "/manifest.json",
  };
}

export function siteDescription(locale: Locale) {
  return pageCopy["/"][locale][1];
}
