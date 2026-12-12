"use client";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "@/components/LocalizedLink";
import { useRouter } from "next/navigation";
import { localizedHref } from "@/lib/routes";
import {
  ExternalLink,
  BookOpen,
  ArrowRight,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useLocale, getToolDescription } from "@/lib/locale-context";
import intents from "@/data/search/intents.json";
import goals from "@/data/search/goals.json";
import type { ResourceMatch, ResourceRole } from "@/lib/resource-search/types";
import ResourceSearchBox from "./ResourceSearchBox";
import KeywordChips from "./KeywordChips";
import ResourceGuidance from "./ResourceGuidance";
import ToolDetailPanel from "./ToolDetailPanel";
import QueryWorkbench from "./QueryWorkbench";
import SearchParamsSync from "./SearchParamsSync";
import { getSearchQuery, protectSearchLocation, setSearchQuery } from "@/lib/search-query";

type FindResources = typeof import("@/lib/resource-search").findResources;
const roleIds = ["direct", "pivot", "analysis", "support", "unknown"];
const regionIds = ["us", "uk", "cn", "tw", "hk"];

export default function ResourceFinder({ initial }: {
  initial?: { items: ResourceMatch[]; count: number };
}) {
  const directory = initial !== undefined;
  const { locale, dict } = useLocale();
  const zh = locale === "zh-TW";
  const router = useRouter();
  const [paramsString, setParamsString] = useState("");
  const handleSync = useCallback(() => {
    setParamsString(protectSearchLocation().searchParams.toString());
  }, []);
  const params = useMemo(
    () => new URLSearchParams(paramsString),
    [paramsString],
  );
  const query = getSearchQuery(params);
  const requestedRegion = params.get("region") ?? "";
  const region = regionIds.includes(requestedRegion) ? requestedRegion : "all";
  const freeOnly = params.get("free") === "1";
  const beginnerOnly = params.get("easy") === "1";
  const directOnly = params.get("direct") === "1";
  const knownCoverageOnly = params.get("known") === "1";
  const filtersActive = freeOnly || beginnerOnly || region !== "all" || directOnly || knownCoverageOnly;
  const batchSize = directory ? 12 : 5;
  const [limit, setLimit] = useState(batchSize);
  const [selected, setSelected] = useState<ResourceMatch | null>(null);
  const [findResources, setFindResources] = useState<FindResources | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, retryLoad] = useState(0);
  const roleParam = params.get("role") ?? "";
  const roleFilter = roleIds.includes(roleParam) ? roleParam as ResourceRole : "all";
  const hasSearch = !!query.trim() || intents.some(intent => intent.id === params.get("intent"));
  const showResults = directory || hasSearch || filtersActive || roleFilter !== "all";
  const usingPreview = directory && !hasSearch && !filtersActive && roleFilter === "all";
  const needsCatalogue = showResults && (!usingPreview || limit > batchSize);

  useEffect(() => {
    setLimit(batchSize);
    setSelected(null);
  }, [paramsString, batchSize]);
  useEffect(() => {
    if (!needsCatalogue || findResources) return;
    let active = true;
    setLoadFailed(false);
    import("@/lib/resource-search").then(({ findResources }) => {
      if (active) setFindResources(() => findResources);
    }, () => {
      if (active) setLoadFailed(true);
    });
    return () => { active = false; };
  }, [needsCatalogue, findResources, loadAttempt]);

  const response = useMemo(() => needsCatalogue && findResources ? findResources(query, {
    intent: params.get("intent") ?? undefined,
    goal: params.get("goal") ?? undefined,
    region,
    freeOnly,
    beginnerOnly,
    directOnly,
    knownCoverageOnly,
  }) : null, [needsCatalogue, findResources, query, params, region, freeOnly, beginnerOnly, directOnly, knownCoverageOnly]);
  const intent = response?.intent ?? null;
  const goal = response?.goal ?? null;
  const results = response?.results ?? (usingPreview ? initial.items : []);
  const visibleResults = results.filter(r => roleFilter === "all" || r.role === roleFilter);
  const totalResults = response ? visibleResults.length : usingPreview ? initial.count : 0;
  const failed = needsCatalogue && loadFailed;
  const loading = needsCatalogue && !response && !failed;
  const roleLabels: Record<string, string> = zh
    ? { direct: "可從這類線索開始", pivot: "需要補充線索", analysis: "整理與分析", support: "研究準備", unknown: "用途待整理" }
    : { direct: "Start with this input", pivot: "Needs another clue", analysis: "Organise and analyse", support: "Research preparation", unknown: "Needs classification" };
  const kindLabels: Record<string, string> = zh ? {search: "搜尋工具", database: "資料庫", platform: "公開平台", software: "軟體", directory: "資源目錄", method: "方法資料集"} : {search: "Search tool", database: "Database", platform: "Public platform", software: "Software", directory: "Directory", method: "Method collection"};
  function update(changes: Record<string, string | null>, nextSearch?: string) {
    const next = new URLSearchParams(paramsString);
    if (nextSearch !== undefined) setSearchQuery(next, nextSearch);
    Object.entries(changes).forEach(([key, value]) =>
      value ? next.set(key, value) : next.delete(key),
    );
    const nextQuery = next.toString();
    setParamsString(nextQuery);
    router.push(
      localizedHref(`${directory ? "/directory" : "/search"}${nextQuery ? `?${nextQuery}` : ""}`, locale),
      { scroll: false },
    );
  }
  const regions = [
    ["all", zh ? "不限地區" : "All regions"],
    ["us", zh ? "美國" : "United States"],
    ["uk", zh ? "英國" : "United Kingdom"],
    ["cn", zh ? "中國大陸" : "Mainland China"],
    ["tw", zh ? "台灣" : "Taiwan"],
    ["hk", zh ? "香港" : "Hong Kong"],
  ];
  const activeFilters = [
    { key: "region", label: regions.find(([id]) => id === region)?.[1], active: region !== "all" },
    { key: "free", label: zh ? "免費" : "Free", active: freeOnly },
    { key: "easy", label: zh ? "適合新手" : "Beginner friendly", active: beginnerOnly },
    { key: "known", label: zh ? "地區已標註" : "Annotated coverage", active: knownCoverageOnly },
    { key: "direct", label: zh ? "可直接使用" : "Accepts this input", active: directOnly },
    { key: "goal", label: goals.find(item => item.id === goal)?.label[locale], active: !!goal },
    { key: "role", label: roleLabels[roleFilter], active: roleFilter !== "all" },
  ].filter(filter => filter.active);
  function submitSearch(nextQuery: string) {
    if (nextQuery === query) return;
    update({ intent: null, goal: null, role: null, direct: null }, nextQuery);
  }
  const workbench = intent && ["person", "company", "website", "document", "news", "academic"].includes(intent.id)
    ? <QueryWorkbench key={intent.id} intent={intent.id} /> : null;
  return (
    <main className="resource-finder mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:py-14">
      <Suspense fallback={null}>
        <SearchParamsSync onSync={handleSync} />
      </Suspense>
      <header className="mb-7">
        <h1 className="text-3xl sm:text-4xl mb-3">
          {directory
            ? zh
              ? "工具目錄"
              : "Resource directory"
            : zh
              ? "你想查證什麼？"
              : "What would you like to research?"}
        </h1>
        <p className="resource-muted">
          {directory
            ? zh
              ? "搜尋工具名稱或瀏覽資源。費用與可用性以來源網站為準。"
              : "Search by resource name or browse the collection. Check each source for current access and pricing."
            : zh
              ? "用日常關鍵詞找到資源，再選擇查證目的。"
              : "Use everyday keywords to find resources, then choose your research goal."}
        </p>
      </header>
      <ResourceSearchBox query={query} onSearch={submitSearch} />
      {params.has("lookup") && !query && (
        <p className="resource-small mt-3" role="status">
          {zh ? "原查詢保存在輸入的分頁。可在這裡重新輸入。" : "The original search is saved in its tab. Enter a new search here."}
        </p>
      )}
      {!showResults && (
        <section className="mt-8">
          <h2 className="text-lg mb-4">
            {zh ? "選一個對象開始" : "Choose a starting point"}
          </h2>
          <KeywordChips all />
          <p className="resource-muted mt-5">
            {zh
              ? "自行輸入的查詢保存在這個分頁。開啟資源後可到來源網站查證。"
              : "Custom searches stay in this tab. Open a resource to continue with the source."}
          </p>
          <Link className="resource-text-link mt-5" href="/learn">
            {zh ? "先了解 OSINT" : "Learn about OSINT first"}
            <ArrowRight size={16} />
          </Link>
        </section>
      )}
      {showResults && (
        <>
          {intent && (
            <section
              className="resource-scope mt-5"
              aria-label={zh ? "查證目的" : "Research goal"}
            >
              <div className="flex flex-wrap justify-between items-center gap-3">
                <h2 className="text-xl">
                  {intent.label[locale]} · {zh ? "查證目的" : "Research goals"}
                </h2>
                <Link href={["company","person","image","website","news","document","academic","video","location"].includes(intent.id) ? `/tasks?task=${intent.id}` : "/learn"} className="resource-text-link">
                  <BookOpen size={16} />
                  {zh ? "查證方法與實作" : "Methods and practice"}
                </Link>
              </div>
              <div className="resource-chips mt-4">
                <button
                  className="resource-chip"
                  aria-pressed={!goal}
                  onClick={() => update({ intent: intent.id, goal: "all", role: null })}
                >
                  {zh ? "所有目的" : "All goals"}
                </button>
                {goals
                  .filter((g) => intent.goals.includes(g.id))
                  .map((g) => (
                    <button
                      key={g.id}
                      className="resource-chip"
                      aria-pressed={goal === g.id}
                      onClick={() => update({ intent: intent.id, goal: g.id, role: null })}
                    >
                      {g.label[locale]}
                    </button>
                  ))}
              </div>
            </section>
          )}
          <details key={query} className="resource-filters mt-4">
            <summary>
              <SlidersHorizontal size={16} aria-hidden="true" />
              {zh ? "篩選結果" : "Refine results"}
            </summary>
            {intent && <div className="resource-small mt-2"><p>{intent.hint[locale]}</p><p className="mt-2">{intent.lesson[locale]}</p></div>}
            {hasSearch && !intent && !directory && (
              <div className="resource-refine mt-6">
                <p>
                  {zh
                    ? "想查的是哪一類？選擇對象，可以得到使用方法推薦。"
                    : "What kind of subject is this? Choose a type for guided resource recommendations."}
                </p>
                <div className="resource-chips mt-3">
                  {intents.map((i) => (
                    <button
                      className="resource-chip"
                      key={i.id}
                      onClick={() => update({ intent: i.id, goal: null, role: null })}
                    >
                      {i.label[locale]}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="resource-filter-controls mt-4">
              <label className="resource-region-filter">
                {zh ? "適用地區" : "Region"}
                <select
                  aria-label={zh ? "適用地區" : "Region"}
                  value={region}
                  onChange={(e) =>
                    update({
                      region: e.target.value === "all" ? null : e.target.value,
                    })
                  }
                >
                  {regions.map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={freeOnly}
                  onChange={(e) =>
                    update({ free: e.target.checked ? "1" : null })
                  }
                />
                {zh ? "免費資源" : "Free resources"}
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={beginnerOnly}
                  onChange={(e) =>
                    update({ easy: e.target.checked ? "1" : null })
                  }
                />
                {zh ? "新手可直接用的網站" : "Beginner-friendly websites"}
              </label>
              {intent && <label className="flex items-center gap-2"><input type="checkbox" checked={directOnly} onChange={e => update({ direct: e.target.checked ? "1" : null })}/>{zh ? "只看能直接使用這類線索的資源" : "Only resources accepting this input"}</label>}
              <label className="flex items-center gap-2"><input type="checkbox" checked={knownCoverageOnly} onChange={e => update({ known: e.target.checked ? "1" : null })}/>{zh ? "只看已標註地區的資源" : "Only resources with annotated coverage"}</label>
              {(filtersActive) && (
                <button
                  className="resource-text-link"
                  onClick={() =>
                    update({ free: null, easy: null, region: null, direct: null, known: null })
                  }
                >
                  {zh ? "清除篩選" : "Clear filters"}
                </button>
              )}
            </div>
            <p className="resource-small mt-3">
              {zh
                ? "地區篩選使用已整理的適用範圍，包含跨地區資源；未標註地區的資源會保留並提示涵蓋範圍待確認。"
                : "Region filters include global resources with documented coverage. Resources with unknown coverage remain visible and are labelled."}
            </p>
            {intent && <div className="resource-chips mt-4" aria-label={zh ? "依用途查看" : "Browse by role"}>
              <button className="resource-chip" aria-pressed={roleFilter === "all"} onClick={() => update({ role: null })}>{zh ? "全部相關資源" : "All related resources"} ({results.length})</button>
              {Object.entries(roleLabels).map(([id, label]) => {
                const count = results.filter(r => r.role === id).length;
                return count > 0 && <button className="resource-chip" key={id} aria-pressed={roleFilter === id} onClick={() => update({ role: id })}>{label} ({count})</button>;
              })}
            </div>}
          </details>
          <div
            className="flex flex-wrap items-center justify-between gap-3 mt-8 mb-4"
            aria-live="polite"
            aria-atomic="true"
          >
            <h2 className="text-lg">
              {directory
                ? zh
                  ? "收錄資源"
                  : "Indexed resources"
                : zh
                  ? "適合的資源"
                  : "Useful resources"}{" "}
              {!loading && !failed && <span className="resource-muted">({totalResults})</span>}
            </h2>
          </div>
          {activeFilters.length > 0 && (
            <div className="resource-chips mb-4">
              {activeFilters.map(({ key, label }) => (
                <button key={key} className="resource-chip gap-2" aria-label={zh ? `移除：${label}` : `Remove ${label}`}
                  onClick={() => update(key === "goal" ? { goal: "all", role: null } : { [key]: null })}>
                  {label}<X size={14} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
          {loading && <p role="status" className="resource-muted">{zh ? "正在載入資源…" : "Loading resources…"}</p>}
          {failed && (
            <p role="status" className="resource-muted">
              {zh ? "資源暫時無法載入。" : "Resources could not be loaded."}{" "}
              <button type="button" className="resource-text-link" onClick={() => retryLoad(n => n + 1)}>
                {zh ? "重新載入資源" : "Retry loading resources"}
              </button>
            </p>
          )}
          {!loading && !failed && visibleResults.length === 0 && (
            <section className="resource-empty">
              <h3 className="text-xl mb-3">
                {zh ? "目前沒有匹配的資源" : "No matching resources yet"}
              </h3>
              <p className="resource-muted">
                {zh
                  ? "嘗試較短的關鍵詞，或清除篩選。你也可以選擇下列對象重新開始。"
                  : "Try a shorter keyword or clear the filters. You can also start again with a subject below."}
              </p>
              <div className="mt-5">
                <KeywordChips all />
              </div>
              {roleFilter !== "all" && results.length > 0 && (
                <button type="button" className="resource-secondary mt-5" onClick={() => update({ role: null })}>
                  {zh ? "查看所有用途" : "Show resources in all roles"}
                </button>
              )}
              {(filtersActive || goal || roleFilter !== "all") && (
                <button
                  className="resource-secondary mt-5"
                  onClick={() =>
                    update({
                      free: null,
                      easy: null,
                      region: null,
                      goal: "all",
                      direct: null,
                      known: null,
                      role: null,
                    })
                  }
                >
                  {zh ? "清除篩選和目的" : "Clear filters and goal"}
                </button>
              )}
            </section>
          )}
          <div className="resource-results">
            {visibleResults.slice(0, limit).map((item) => {
              const { resource: r, role } = item;
              return (
                <article key={r.id} className="resource-result">
                    <div className="flex flex-wrap justify-between gap-3">
                      <div>
                        <h3 className="text-xl">{r.name}</h3>
                      </div>
                      <div className="resource-badges">
                        {intent && <span>{roleLabels[role]}</span>}
                        {r.capability && <span>{kindLabels[r.capability.kind] ?? r.capability.kind}</span>}
                        <span>
                          {dict.labels.pricing[r.pricing ?? "unknown"] ?? r.pricing}
                        </span>
                        <span>
                          {dict.labels.difficulty[r.difficulty ?? "unknown"] ??
                            r.difficulty}
                        </span>
                        <span>{(r.capability?.regions.length ? r.capability.regions : r.guide?.regions ?? []).map(reg => regions.find(([id]) => id === reg)?.[1] ?? (zh ? "跨地區" : "Cross-region")).join(" · ") || (zh ? "地區範圍待確認" : "Coverage unknown")}</span>
                        {r.review?.status !== "manually_reviewed" && (
                          <span>{zh ? "待人工審核" : "Pending review"}</span>
                        )}
                        {r.ethical_flag && (
                          <span>
                            {zh ? "使用前查看注意事項" : "Review usage cautions"}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="resource-muted mt-3">
                      {r.guide?.reason[locale] ?? getToolDescription(r, locale)}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 mt-5">
                      <a
                        className="resource-primary"
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={zh ? `打開網站／工具：${r.name}` : `Open resource: ${r.name}`}
                      >
                        {zh ? "打開網站／工具" : "Open resource"}
                        <ExternalLink size={16} aria-hidden="true" />
                      </a>
                      <button
                        className="resource-text-link"
                        onClick={() => setSelected(item)}
                        aria-label={zh ? `完整介紹：${r.name}` : `Full details: ${r.name}`}
                      >
                        {zh ? "完整介紹" : "Full details"}
                      </button>
                    </div>
                </article>
              );
            })}
          </div>
          {!loading && !failed && limit < totalResults && (
            <button
              className="resource-secondary mx-auto mt-6"
              onClick={() => setLimit((n) => n + batchSize)}
            >
              {zh ? "顯示更多資源" : "Show more resources"} (
              {totalResults - limit})
            </button>
          )}
          {workbench}
          {!directory && (
            <Link className="resource-text-link mt-8" href="/directory">
              {zh ? "瀏覽完整工具目錄" : "Browse the full resource directory"}
              <ArrowRight size={16} />
            </Link>
          )}
        </>
      )}
      <ToolDetailPanel tool={selected?.resource ?? null} onClose={() => setSelected(null)}>
        {selected && <ResourceGuidance item={selected} />}
      </ToolDetailPanel>
    </main>
  );
}
