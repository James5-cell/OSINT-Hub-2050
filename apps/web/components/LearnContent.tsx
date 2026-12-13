"use client";

import { useEffect } from "react";
import Link from "@/components/LocalizedLink";
import { learningFoundations, type LearningGuide } from "@/lib/learning-guides";
import { learningMethods } from "@/lib/learning-methods";
import { useLocale } from "@/lib/locale-context";
import { researchStages } from "@/lib/research-stages";
import { searchStartHref, searchStarts } from "@/lib/search-starts";
import EvidenceNotebook from "./EvidenceNotebook";
import LearningReferences, { LearningFeedback } from "./LearningReferences";
import LearnPractice from "./LearnPractice";
import QueryWorkbench from "./QueryWorkbench";

function openLearningTarget(hash: string) {
  const target = document.getElementById(hash.slice(1));
  const guide = target?.closest("details[data-learning-detail]")
    ?? target?.closest("[data-learning-group]")?.querySelector(":scope > details[data-learning-detail]");
  if (!(guide instanceof HTMLDetailsElement) || guide.open) return;
  guide.open = true;
  target?.scrollIntoView({ block: "start" });
}

function GuideSteps({ guide, method = false }: { guide: LearningGuide; method?: boolean }) {
  const { locale } = useLocale();
  const StepHeading = method ? "h4" : "h3";

  return (
    <>
      {guide.links && (
        <div className="resource-chips mt-2">
          {guide.links.map(({ href, label }) => (
            <a className="resource-text-link" key={href} href={href} target="_blank" rel="noopener noreferrer">
              {label[locale]}
            </a>
          ))}
        </div>
      )}
      <ol className="learning-steps">
        {guide.steps.map((step) => (
          <li key={step.title.en}>
            <StepHeading>{step.title[locale]}</StepHeading>
            <p>{step.action[locale]}</p>
            {step.query && (
              <div className="resource-query mt-3">
                <div><code lang="en">{step.query}</code></div>
                <a className="resource-secondary" href={`https://www.google.com/search?q=${encodeURIComponent(step.query)}`}
                  target="_blank" rel="noopener noreferrer">
                  {locale === "zh-TW" ? "用這組詞搜尋" : "Run this search"}
                </a>
              </div>
            )}
            <LearningFeedback check={step.check} sources={step.references} />
          </li>
        ))}
      </ol>
    </>
  );
}

export default function LearnContent() {
  const { locale } = useLocale();
  const zh = locale === "zh-TW";
  const practiceTitle = zh ? "延伸練習與查證步驟" : "Practice and research steps";

  useEffect(() => {
    const openLinkedGuide = () => openLearningTarget(window.location.hash);
    openLinkedGuide();
    window.addEventListener("hashchange", openLinkedGuide);
    return () => window.removeEventListener("hashchange", openLinkedGuide);
  }, []);

  return (
    <main className="resource-learn mx-auto w-full max-w-4xl flex-1 px-5 py-10 sm:py-14"
      onClick={(event) => {
        const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
        if (link && link.hash === window.location.hash) openLearningTarget(link.hash);
      }}>
      <header>
        <h1 className="text-3xl sm:text-4xl mb-4">{zh ? "OSINT 入門" : "OSINT basics"}</h1>
        <p className="resource-lead">
          {zh
            ? "OSINT（開源情報）是查找、核對與分析公開可取得的資訊，用來回答具體問題。從手上的線索開始，找到能回答問題的來源，再核對原文。"
            : "Open-source intelligence (OSINT) means finding, checking and analysing publicly available information to answer a specific question. Start with your clue, choose a source that can answer the question, then check the original record."}
        </p>
        <LearningReferences sources={["hassanBasics"]} />
        <nav className="resource-chips mt-5" aria-label={zh ? "立即查找" : "Start looking"}>
          {searchStarts.map((start) => (
            <Link className="resource-chip" key={start.intent} href={searchStartHref(start)}>
              {start.label[locale]}
            </Link>
          ))}
          <a className="resource-chip" href="#find-methods">{zh ? "查找示範" : "Search examples"}</a>
        </nav>
      </header>

      {learningFoundations.map((guide) => (
        <section id={guide.id} data-learning-group className="resource-lesson mt-6" key={guide.id} aria-labelledby={`${guide.id}-title`}>
          <h2 id={`${guide.id}-title`} className="text-xl mb-2 text-[var(--text)]">{guide.title[locale]}</h2>
          <p>{guide.summary[locale]}</p>
          <LearningReferences sources={guide.references} />
          <details data-learning-detail className="learning-foundation">
            <summary>{zh ? "查看步驟與核對方式" : "Steps and result checks"}</summary>
            <GuideSteps guide={guide} />
          </details>
        </section>
      ))}

      <section className="mt-9" id="find-methods" aria-labelledby="find-methods-title">
        <h2 id="find-methods-title" className="text-2xl">{zh ? "查找示範" : "Search examples"}</h2>
        {learningMethods.map((guide) => (
          <details id={guide.id} data-learning-detail className="resource-workbench mt-3" key={guide.id}>
            <summary>{guide.title[locale]}</summary>
            <h3 className="sr-only">{guide.title[locale]}</h3>
            <p className="resource-muted">{guide.summary[locale]}</p>
            <LearningReferences sources={guide.references} />
            <GuideSteps guide={guide} method />
            {guide.id === "find-documents" && <QueryWorkbench intent="document" />}
            {guide.id === "check-claim" && (
              <Link className="resource-text-link mt-3" href="/tasks?task=document">
                {zh ? "練習比對圖書館公告" : "Practise comparing library notices"}
              </Link>
            )}
          </details>
        ))}
      </section>

      <details id="practice" data-learning-detail className="resource-workbench mt-8">
        <summary>{practiceTitle}</summary>
        <h2 className="sr-only">{practiceTitle}</h2>
        <nav className="resource-chips" aria-label={zh ? "延伸使用" : "Explore further"}>
          <Link className="resource-text-link" href="/tasks">{zh ? "查證任務" : "Research tasks"}</Link>
          <Link className="resource-text-link" href="/workflows">{zh ? "進階工作流" : "Detailed workflows"}</Link>
        </nav>
        <LearnPractice />
        <h3 className="text-xl mt-8">{zh ? "六個查證步驟" : "Six steps for checking a claim"}</h3>
        <p className="resource-small mt-3">
          {zh
            ? "本站先加上「限定問題」，其餘五步改編自 Hassan 與 Hijazi 的查證流程。"
            : "This guide adds a question-setting step before the five stages adapted from Hassan and Hijazi."}
        </p>
        <ol className="learning-stages mt-3">
          {researchStages.map((stage, index) => (
            <li key={stage.id}>
              <span className="learning-stage-number" aria-hidden="true">{index + 1}</span>
              <div>
                <h4>{stage.title[locale]}</h4>
                <p className="resource-muted">{stage.description[locale]}</p>
                <LearningFeedback check={stage.check} sources={stage.references} />
              </div>
            </li>
          ))}
        </ol>
      </details>

      <EvidenceNotebook />
    </main>
  );
}
