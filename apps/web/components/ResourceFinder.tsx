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
import { LearningFeedback } from "./LearningReferences";
import ResourceSearchBox from "./ResourceSearchBox";
import KeywordChips from "./KeywordChips";
import ResourceGuidance from "./ResourceGuidance";
import ToolDetailPanel from "./ToolDetailPanel";
import QueryWorkbench from "./QueryWorkbench";
import SearchParamsSync from "./SearchParamsSync";
import { getSearchQuery, isPublicSearchQuery, protectSearchLocation, publicSearchIntent, setSearchQuery } from "@/lib/search-query";
import { searchLearningAnchor, searchStarts } from "@/lib/search-starts";

type FindResources = typeof import("@/lib/resource-search").findResources;
const roleIds = ["direct", "pivot", "analysis", "support", "unknown"];
const regionIds = ["us", "uk", "cn", "tw", "hk"];
const taskIdsByIntentAndGoal: Record<string, string> = {
  "company:registration": "company",
  "company:background": "merchant",
  "person:professional": "person",
  "image:image-source": "image",
  "news:claim-check": "news",
  "website:history": "website",
  "document:document-records": "document",
  "academic:academic-records": "academic",
  "video:video-context": "video",
  "location:map-context": "location",
};
const defaultTaskIdsByIntent: Record<string, string> = {
  company: "company",
  person: "person",
  image: "image",
  news: "news",
  website: "website",
  document: "document",
  academic: "academic",
  video: "video",
  location: "location",
};

function getTaskId(intentId?: string | null, goalId?: string | null) {
  if (!intentId) return null;
  const exact = goalId ? taskIdsByIntentAndGoal[`${intentId}:${goalId}`] : undefined;
  return exact ?? defaultTaskIdsByIntent[intentId] ?? null;
}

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
  const requestedIntent = intents.find(({ id }) => id === params.get("intent"))?.id;
  const chosenIntent = requestedIntent ?? (!directory ? publicSearchIntent(query) : undefined);
  const chosenStart = !directory ? searchStarts.find((start) => start.intent === chosenIntent) : undefined;
  const requestedGoal = params.get("goal") ?? chosenStart?.goal;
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
  const [copyStatus, setCopyStatus] = useState("");
  const [findResources, setFindResources] = useState<FindResources | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, retryLoad] = useState(0);
  const roleParam = params.get("role") ?? "";
  const roleFilter = roleIds.includes(roleParam) ? roleParam as ResourceRole : "all";
  const hasSearch = Boolean(query.trim() || requestedIntent);
  const showResults = directory || hasSearch || filtersActive || roleFilter !== "all";
  const usingPreview = directory && !hasSearch && !filtersActive && roleFilter === "all";
  const needsCatalogue = showResults && (!usingPreview || limit > batchSize);

  useEffect(() => {
    setLimit(batchSize);
    setSelected(null);
    setCopyStatus("");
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
    intent: requestedIntent ?? chosenStart?.intent,
    goal: requestedGoal,
    region,
    freeOnly,
    beginnerOnly,
    directOnly,
    knownCoverageOnly,
  }) : null, [needsCatalogue, findResources, query, requestedIntent, chosenStart, requestedGoal, region, freeOnly, beginnerOnly, directOnly, knownCoverageOnly]);
  const intent = response?.intent ?? null;
  const goal = response?.goal ?? null;
  const searchStart = chosenStart ?? (!directory ? searchStarts.find((start) => start.intent === intent?.id) : undefined);
  const selectedGoal = goal ?? requestedGoal;
  const quickGuide = searchStart && (!selectedGoal || selectedGoal === "all" || selectedGoal === searchStart.goal)
    ? searchStart : undefined;
  const learningAnchor = intent && searchLearningAnchor(intent.id, goal);
  const taskId = getTaskId(intent?.id, goal);
  const results = response?.results ?? (usingPreview ? initial.items : []);
  const visibleResults = results.filter(r => roleFilter === "all" || r.role === roleFilter);
  const totalResults = response ? visibleResults.length : usingPreview ? initial.count : 0;
  const failed = needsCatalogue && loadFailed;
  const loading = needsCatalogue && !response && !failed;
  const chooseSubject = !directory && hasSearch && !intent && !loading && !failed;
  const hasCustomQuery = Boolean(query && !isPublicSearchQuery(query));
  const showSubjects = !directory && (chooseSubject || Boolean(searchStart || requestedIntent || hasCustomQuery));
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
  function changeSubject(id: string) {
    const start = searchStarts.find(item => item.intent === id);
    update({ intent: id, goal: start?.goal ?? null, role: null, direct: null }, hasCustomQuery ? undefined : "");
  }
  const clearFilters = () => update({ free: null, easy: null, region: null, direct: null, known: null, role: null });
  const regions = [
    ["all", zh ? "不限地區" : "All regions"],
    ["us", zh ? "美國" : "United States"],
    ["uk", zh ? "英國" : "United Kingdom"],
    ["cn", zh ? "中國大陸" : "Mainland China"],
    ["tw", zh ? "台灣" : "Taiwan"],
    ["hk", zh ? "香港" : "Hong Kong"],
  ];
  const showRegistryRegion = quickGuide?.intent === "company";
  const regionRegistry = useMemo(() => {
    if (!showRegistryRegion || region === "all" || !findResources) return;
    return findResources("", { intent: "company", goal: "registration", region }).results.find(({ resource, role }) =>
      role === "direct" && resource.guide?.goals.includes("registration") &&
      resource.capability?.kind === "database" && resource.capability.regions.includes(region)
    )?.resource;
  }, [showRegistryRegion, region, findResources]);
  const regionFilter = (
    <label className="resource-region-filter">
      {showRegistryRegion ? (zh ? "登記地區" : "Jurisdiction of registration") : (zh ? "適用地區" : "Region")}
      <select name="region" value={region} onChange={(event) => update({ region: event.target.value === "all" ? null : event.target.value })}>
        {regions.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>
    </label>
  );
  const activeFilters = [
    { key: "region", label: regions.find(([id]) => id === region)?.[1], active: region !== "all" && !showRegistryRegion },
    { key: "free", label: zh ? "免費" : "Free", active: freeOnly },
    { key: "easy", label: zh ? "適合新手" : "Beginner friendly", active: beginnerOnly },
    { key: "known", label: zh ? "地區已標註" : "Annotated coverage", active: knownCoverageOnly },
    { key: "direct", label: zh ? "可直接使用" : "Accepts this input", active: directOnly },
    { key: "goal", label: goals.find(item => item.id === goal)?.label[locale], active: !!goal && !quickGuide },
    { key: "role", label: roleLabels[roleFilter], active: roleFilter !== "all" },
  ].filter(filter => filter.active);
  function submitSearch(nextQuery: string) {
    if (nextQuery === query) return;
    const keepSubject = Boolean(requestedIntent && nextQuery && !isPublicSearchQuery(nextQuery));
    update({
      intent: keepSubject ? requestedIntent ?? null : null,
      goal: keepSubject ? requestedGoal ?? null : null,
      role: null,
      direct: null,
    }, nextQuery);
  }
  async function copyQuery() {
    try {
      await navigator.clipboard.writeText(query);
      setCopyStatus(zh ? "已複製查詢詞" : "Search terms copied");
    } catch {
      setCopyStatus(zh ? "可從上方搜尋框選取並複製" : "Select and copy the terms from the search box");
    }
  }
  const goalOptions = intent && (
    <div className="resource-chips" role="group" aria-label={zh ? "查找目的" : "Search goal"}>
      <button className="resource-chip" aria-pressed={!goal}
        onClick={() => update({ intent: intent.id, goal: "all", role: null })}>
        {zh ? "所有目的" : "All goals"}
      </button>
      {goals.filter((item) => intent.goals.includes(item.id)).map((item) => (
        <button className="resource-chip" key={item.id} aria-pressed={goal === item.id}
          onClick={() => update({ intent: intent.id, goal: item.id, role: null })}>
          {item.label[locale]}
        </button>
      ))}
    </div>
  );
  const workbench = !directory && intent && ["person", "company", "website", "document", "news", "academic"].includes(intent.id)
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
              ? "輸入手上的線索，或依對象找到可以先查的公開網站。"
              : "Enter what you know, or choose a subject to find a public source to start with."}
        </p>
      </header>
      <ResourceSearchBox query={query} placeholder={directory
        ? (zh ? "工具名稱或關鍵詞" : "Resource name or keyword")
        : searchStart?.input[locale]} onSearch={submitSearch} />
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
            {zh ? "認識查找概念" : "Read the OSINT basics"}
            <ArrowRight size={16} />
          </Link>
        </section>
      )}
      {showResults && (
        <>
          {chooseSubject && (
            <p className="resource-muted mt-4">
              {zh ? "選擇查找對象，讓本站依你手上的線索推薦來源。" : "Choose a subject to find sources for the clues you entered."}
            </p>
          )}
          {showSubjects && (
            <div className="resource-chips mt-4" role="group" aria-label={zh ? "選擇查找對象" : "Choose the subject"}>
              {searchStarts.map((start) => (
                <button
                  key={start.intent}
                  className="resource-chip"
                  aria-pressed={searchStart?.intent === start.intent}
                  onClick={() => changeSubject(start.intent)}
                >
                  {start.label[locale]}
                </button>
              ))}
            </div>
          )}
          {quickGuide && (
            <section className="resource-intent mt-5" aria-labelledby="quick-guide-title">
              <h2 id="quick-guide-title" className="text-lg">{quickGuide.title[locale]}</h2>
              <p className="resource-muted mt-2">{quickGuide.start[locale]}</p>
              <div className="flex flex-wrap items-end gap-4 mt-3">
                {showRegistryRegion && regionFilter}
                {regionRegistry && (
                  <a className="resource-primary" href={regionRegistry.url} target="_blank" rel="noopener noreferrer"
                    aria-label={zh ? `開啟登記庫：${regionRegistry.name}` : `Open register: ${regionRegistry.name}`}>
                    {zh ? "開啟登記庫" : "Open the register"}
                    <ExternalLink size={16} aria-hidden="true" />
                  </a>
                )}
                {showRegistryRegion && hasCustomQuery && (
                  <button className="resource-text-link" type="button" onClick={copyQuery}>
                    {zh ? "複製查詢詞" : "Copy search terms"}
                  </button>
                )}
                {hasCustomQuery && (
                  <a className={regionRegistry ? "resource-text-link" : "resource-secondary"}
                    href={`https://www.google.com/search?q=${encodeURIComponent(query)}`}
                    target="_blank" rel="noopener noreferrer">
                    {zh ? "用目前關鍵詞在 Google 查找" : "Search Google with these terms"}
                    <ExternalLink size={16} aria-hidden="true" />
                  </a>
                )}
                <Link className="resource-text-link" href={`/learn#${quickGuide.concept.id}`}>
                  {quickGuide.concept.label[locale]}
                </Link>
              </div>
              {showRegistryRegion && hasCustomQuery && <p role="status" className="resource-small">{copyStatus}</p>}
              <LearningFeedback check={quickGuide.check} sources={quickGuide.references} />
            </section>
          )}
          {intent && !quickGuide && (
            <section
              className="resource-scope mt-5"
              aria-label={zh ? "查證目的" : "Research goal"}
            >
              <h2 className="text-lg mb-3">{intent.label[locale]} · {zh ? "查找目的" : "Search goals"}</h2>
              {goalOptions}
              {learningAnchor && (
                <Link className="resource-text-link mt-2" href={`/learn#${learningAnchor}`}>
                  {zh ? "看相關查找示範" : "See the search example"}
                </Link>
              )}
            </section>
          )}
          {showSubjects && (
            <details className="resource-filters mt-2">
              <summary>{zh ? "其他查找對象" : "Other subjects"}</summary>
              <div className="resource-chips mt-2">
                {intents.filter((item) => !searchStarts.some((start) => start.intent === item.id)).map((item) => (
                  <button className="resource-chip" key={item.id} aria-pressed={intent?.id === item.id}
                    onClick={() => changeSubject(item.id)}>
                    {item.label[locale]}
                  </button>
                ))}
              </div>
            </details>
          )}
          <details key={query} className="resource-filters mt-4">
            <summary>
              <SlidersHorizontal size={16} aria-hidden="true" />
              {quickGuide ? (zh ? "篩選或換查找目的" : "Filters and other search goals") : (zh ? "篩選結果" : "Refine results")}
            </summary>
            {quickGuide && goalOptions}
            {intent && !quickGuide && <div className="resource-small mt-2"><p>{intent.hint[locale]}</p><p className="mt-2">{intent.lesson[locale]}</p></div>}
            <div className="resource-filter-controls mt-4">
              {!showRegistryRegion && regionFilter}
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
              {(filtersActive || roleFilter !== "all") && (
                <button className="resource-text-link" onClick={clearFilters}>
                  {zh ? "清除篩選" : "Clear filters"}
                </button>
              )}
            </div>
            <p className="resource-small mt-3">
              {zh
                ? "地區篩選使用已整理的適用範圍，包含跨地區資源；未標註地區的資源會保留並提示涵蓋範圍待確認。"
                : "Region filters include global resources with documented coverage. Resources with unknown coverage remain visible and are labelled."}
            </p>
            {intent && <div className="resource-chips mt-4" role="group" aria-label={zh ? "依用途查看" : "Browse by role"}>
              <button className="resource-chip" aria-pressed={roleFilter === "all"} onClick={() => update({ role: null })}>{zh ? "全部相關資源" : "All related resources"} ({results.length})</button>
              {Object.entries(roleLabels).map(([id, label]) => {
                const count = results.filter(r => r.role === id).length;
                return count > 0 && <button className="resource-chip" key={id} aria-pressed={roleFilter === id} onClick={() => update({ role: id })}>{label} ({count})</button>;
              })}
            </div>}
          </details>
          {workbench}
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
          {!loading && !failed && !chooseSubject && visibleResults.length === 0 && (
            <section className="resource-empty">
              <h3 className="text-xl mb-3">
                {zh ? "目前沒有匹配的資源" : "No matching resources yet"}
              </h3>
              <p className="resource-muted">
                {zh
                  ? "試試較短的關鍵詞，或清除目前的篩選。"
                  : "Try a shorter keyword or clear the current filters."}
              </p>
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
              const firstStep = searchStart && r.guide?.start[locale];
              const goalLabel = goals.find(g => g.id === goal)?.label[locale];
              const purposeLabel = [intent?.label[locale], goalLabel].filter(Boolean).join(" · ");
              const roleReason = role === "direct"
                ? zh ? "可直接使用這類線索" : "accepts this input"
                : role === "pivot"
                  ? zh ? "可從相關線索接續查找" : "supports a follow-on search"
                  : role === "analysis"
                    ? zh ? "適合整理與分析結果" : "supports organising or analysis"
                    : role === "support"
                      ? zh ? "可輔助研究準備" : "supports research preparation"
                      : zh ? "與目前用途相關" : "is related to the current purpose";
              const matchReason = !hasSearch
                ? null
                : item.match === "name"
                  ? zh ? "名稱與搜尋詞相符" : "Name matches your search"
                  : item.match === "text"
                    ? zh ? "索引描述與搜尋詞相符" : "Indexed description matches your search"
                    : purposeLabel
                      ? zh
                        ? `${item.match === "intent" ? "收錄指引涵蓋" : "資源元資料涵蓋"}「${purposeLabel}」，${roleReason}`
                        : `${item.match === "intent" ? "Guidance covers" : "Resource metadata covers"} ${purposeLabel}, and it ${roleReason}`
                      : null;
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
                    {(firstStep || matchReason || r.capability?.output) && (
                      <div className="resource-small mt-3">
                        {firstStep ? (
                          <p><strong>{zh ? "怎麼查" : "How to search"}</strong>{" · "}{firstStep}</p>
                        ) : matchReason && (
                          <p><strong>{zh ? "推薦依據" : "Why this matches"}</strong>{" · "}{matchReason}</p>
                        )}
                        {r.capability?.output && <p className={firstStep || matchReason ? "mt-1" : undefined}><strong>{zh ? "可查到的資料" : "What you can find"}</strong>{" · "}{r.capability.output[locale]}</p>}
                      </div>
                    )}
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
          {!directory && (
            <Link className="resource-text-link mt-8" href="/directory">
              {zh ? "瀏覽完整工具目錄" : "Browse the full resource directory"}
              <ArrowRight size={16} />
            </Link>
          )}
        </>
      )}
      <ToolDetailPanel tool={selected?.resource ?? null} onClose={() => setSelected(null)}>
        {selected && (
          <>
            <ResourceGuidance item={selected} />
            {taskId && (
              <Link className="resource-text-link mt-3"
                href={`/tasks?task=${encodeURIComponent(taskId)}&resource=${encodeURIComponent(selected.resource.id)}`}>
                <BookOpen size={16} aria-hidden="true" />
                {zh ? "帶入查證任務" : "Use in research task"}
              </Link>
            )}
          </>
        )}
      </ToolDetailPanel>
    </main>
  );
}
