"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { localizedHref } from "@/lib/routes";
import { Search, ArrowRight } from "lucide-react";
import { useLocale } from "@/lib/locale-context";
import { setSearchQuery } from "@/lib/search-query";

export default function ResourceSearchBox({
  query = "",
  placeholder,
  onSearch,
}: {
  query?: string;
  placeholder?: string;
  onSearch?: (query: string) => void;
}) {
  const { locale } = useLocale();
  const zh = locale === "zh-TW";
  const router = useRouter();
  const [draft, setDraft] = useState(query);
  useEffect(() => setDraft(query), [query]);
  return (
    <form
      className="resource-search-form"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = draft.trim();
        if (onSearch) {
          onSearch(q);
        } else {
          const params = new URLSearchParams();
          setSearchQuery(params, q);
          router.push(localizedHref(params.size ? `/search?${params}` : "/search", locale));
        }
      }}
    >
      <label htmlFor="resource-query" className="sr-only">
        {placeholder ?? (zh ? "輸入關鍵詞或工具名稱" : "Enter a keyword or resource name")}
      </label>
      <Search size={22} aria-hidden="true" />
      <input
        id="resource-query"
        name="query"
        type="search"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={placeholder ?? (zh ? "姓名、公司名或網址" : "Name, company or website")}
        autoComplete="off"
      />
      <button className="resource-primary" type="submit">
        <span>{zh ? "搜尋" : "Search"}</span>
        <ArrowRight size={18} aria-hidden="true" />
      </button>
    </form>
  );
}
