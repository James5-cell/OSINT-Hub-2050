"use client";

import { useId, useState } from "react";
import { useLocale } from "@/lib/locale-context";
import { buildQueryTemplates, queryDomain } from "@/lib/query-templates.mjs";
import { LearningFeedback } from "./LearningReferences";

export default function QueryWorkbench({ intent = "person" }: { intent?: string }) {
  const { locale } = useLocale();
  const zh = locale === "zh-TW";
  const [subject, setSubject] = useState("");
  const [context, setContext] = useState("");
  const [domain, setDomain] = useState("");
  const [status, setStatus] = useState("");
  const domainError = useId();
  const invalidDomain = Boolean(domain.trim() && !queryDomain(domain));
  const queries = buildQueryTemplates(subject, context, domain, intent);
  const copyLabel = zh ? "複製" : "Copy";
  const searchLabel = zh ? "前往 Google" : "Search Google";
  const names: Record<string, string> = zh
    ? { site: "限定來源", document: "尋找 PDF", exact: "完整名稱與線索" }
    : { site: "Limit source", document: "Find PDFs", exact: "Exact phrase and context" };

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setStatus(zh ? "已複製查詢" : "Query copied");
    } catch {
      setStatus(zh ? "請選取查詢文字並複製" : "Select and copy the query text");
    }
  }

  return (
    <details className="resource-workbench mt-5">
      <summary>{zh ? "建立查詢範本" : "Build a search query"}</summary>
      <p className="resource-muted mt-3">
        {zh ? "先輸入名稱或原句，再補上單位或地區。選擇前往 Google 時，才會送出查詢。" : "Start with a name or exact phrase and add an organisation or location. Choose Search Google to send the query."}
      </p>
      <div className="resource-form-grid mt-4">
        <label>{zh ? "名稱、主題或原句" : "Name, topic or claim"}<input value={subject} onChange={event => setSubject(event.target.value)} /></label>
        <label>{zh ? "補充線索（選填）" : "Context (optional)"}<input value={context} onChange={event => setContext(event.target.value)} /></label>
        <label>{zh ? "限定網站（選填）" : "Website domain (optional)"}
          <input value={domain} onChange={event => setDomain(event.target.value)} placeholder="example.org"
            inputMode="url" spellCheck={false} autoCapitalize="none" aria-invalid={invalidDomain || undefined}
            aria-describedby={invalidDomain ? domainError : undefined} />
        </label>
      </div>
      {invalidDomain && <p id={domainError} role="status" className="resource-small mt-2">
        {zh ? "請輸入網域，例如 example.org。" : "Enter a domain such as example.org."}
      </p>}
      {queries.length > 0 && <div className="mt-4 space-y-3">
        {queries.map(query => (
          <div className="resource-query" key={query.id}>
            <div><strong>{names[query.id]}</strong><code>{query.query}</code></div>
            <div className="resource-chips">
              <button className="resource-secondary" aria-label={`${copyLabel} · ${names[query.id]}`} onClick={() => copy(query.query)}>{copyLabel}</button>
              <a className="resource-primary" target="_blank" rel="noopener noreferrer" aria-label={`${searchLabel} · ${names[query.id]}`}
                href={`https://www.google.com/search?q=${encodeURIComponent(query.query)}`}>{searchLabel}</a>
            </div>
          </div>
        ))}
      </div>}
      <LearningFeedback
        check={{
          en: "Open a promising result and compare the name, source and date on that page. If a narrow query returns very little, try changing one condition at a time or use the publisher’s own index.",
          "zh-TW": "打開相關結果，在頁面上核對名稱、資料來源和日期。結果太少時，一次調整一個搜尋條件，或改用發布機構的資料索引。",
        }}
        sources={["googleSearch", "googleOperators", "googleSite"]}
      />
      <p role="status" className="resource-small">{status}</p>
    </details>
  );
}
