"use client";

import Link from "@/components/LocalizedLink";
import { useLocale } from "@/lib/locale-context";

export default function NotFound() {
  const { locale } = useLocale();
  const zh = locale === "zh-TW";
  return (
    <main className="resource-learn mx-auto w-full max-w-4xl flex-1 px-5 py-14">
      <h1 className="text-3xl sm:text-4xl">{zh ? "404 · 找不到這個頁面" : "404 · Page not found"}</h1>
      <p className="resource-muted mt-4">
        {zh ? "這個網址可能已變更。你可以重新搜尋，或從目錄瀏覽資源。" :
          "This address may have changed. Search again or browse the resource directory."}
      </p>
      <div className="resource-chips mt-6">
        <Link href="/" className="resource-primary">{zh ? "回到找資源" : "Find resources"}</Link>
        <Link href="/directory" className="resource-secondary">{zh ? "瀏覽工具目錄" : "Browse the directory"}</Link>
      </div>
    </main>
  );
}
