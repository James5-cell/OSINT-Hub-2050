"use client";
import Link from "@/components/LocalizedLink";
import { useLocale } from "@/lib/locale-context";
import searchIntents from "@/data/search/intents.json";
import { searchStartHref, searchStarts } from "@/lib/search-starts";

export default function KeywordChips({ all = false }: { all?: boolean }) {
  const { locale } = useLocale();
  const intents = all
    ? searchIntents
    : searchIntents.filter((i) =>
        ["company", "person", "website", "image"].includes(i.id),
      );
  return (
    <div
      className="resource-chips"
      aria-label={locale === "zh-TW" ? "依對象開始查找" : "Search by subject"}
    >
      {searchStarts.map((start) => (
        <Link
          className="resource-chip" href={searchStartHref(start)} key={start.intent}
        >
          {start.label[locale]}
        </Link>
      ))}
      {intents.filter((intent) => !searchStarts.some((start) => start.intent === intent.id)).map((intent) => (
        <Link
          className="resource-chip" href={`/search?q=${encodeURIComponent(intent.label[locale])}`} key={intent.id}
        >
          {intent.label[locale]}
        </Link>
      ))}
    </div>
  );
}
