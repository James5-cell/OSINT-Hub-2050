"use client";

import Link from "next/link";
import { useLocale } from "@/lib/locale-context";
import type { Locale } from "@/lib/i18n";
import { localizedHref } from "@/lib/routes";

function RecoveryLinks({ locale }: { locale: Locale }) {
  const zh = locale === "zh-TW";
  return (
    <>
      <h1 className="text-3xl sm:text-4xl">{zh ? "404 · 找不到這個頁面" : "404 · Page not found"}</h1>
      <p className="resource-muted mt-4">
        {zh ? "這個網址可能已變更。你可以重新搜尋，或從目錄瀏覽資源。" :
          "This address may have changed. Search again or browse the resource directory."}
      </p>
      <div className="resource-chips mt-6">
        <Link href={localizedHref("/search", locale)} className="resource-primary">{zh ? "找資源" : "Find resources"}</Link>
        <Link href={localizedHref("/directory", locale)} className="resource-secondary">{zh ? "瀏覽工具目錄" : "Browse the directory"}</Link>
      </div>
    </>
  );
}

export default function NotFound({ fallback = false }: { fallback?: boolean }) {
  const { locale } = useLocale();
  return (
    <main className="resource-learn mx-auto w-full max-w-4xl flex-1 px-5 py-14">
      {fallback
        ? (["en", "zh-TW"] as const).map(language => (
          <div className="not-found-copy" lang={language} key={language}><RecoveryLinks locale={language} /></div>
        ))
        : <RecoveryLinks locale={locale} />}
    </main>
  );
}
