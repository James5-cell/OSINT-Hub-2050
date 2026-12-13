"use client";

import { useRef } from "react";
import Link from "@/components/LocalizedLink";
import { ExternalLink } from "lucide-react";
import type { WorkflowDef } from "@/lib/workflows";
import { useLocale } from "@/lib/locale-context";
import { t, DICT } from "@/lib/i18n";

const categoryIds = new Map(Object.entries(DICT.en.categories).map(([id, category]) => [category.name.toLowerCase(), id]));

function ToolLinks({ names, urls }: { names: string[]; urls: Record<string, string> }) {
  const { dict } = useLocale();
  return <div className="workflow-tool-links">{names.map((name) => {
    const url = urls[name];
    return url ? <a className="workflow-tool-link" href={url} target="_blank" rel="noopener noreferrer" key={name}>{name}<ExternalLink size={13} aria-hidden="true" /></a>
      : <span className="workflow-tool-name" title={dict.common.notIndexed} key={name}>{name}</span>;
  })}</div>;
}

export default function WorkflowDetailClient({ workflow: wf, toolUrls, lesson }: {
  workflow: WorkflowDef;
  toolUrls: Record<string, string>;
  lesson?: { anchor: string; title: string };
}) {
  const { dict, locale } = useLocale();
  const contents = useRef<HTMLDetailsElement>(null);
  const zh = locale === "zh-TW";
  return (
    <main className="resource-learn workflow-detail mx-auto w-full max-w-4xl flex-1 px-5 py-10 sm:py-14">
      <nav className="workflow-breadcrumb" aria-label={zh ? "麵包屑導覽" : "Breadcrumb"}>
        <Link href="/">{zh ? "首頁" : "Home"}</Link><span aria-hidden="true">/</span>
        <Link href="/workflows">{dict.workflow.allWorkflows}</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{wf.title}</span>
      </nav>
      <header className="workflow-detail-header">
        <h1>{wf.title}</h1>
        <p className="workflow-subtitle mt-3">{wf.subtitle}</p>
        <p className="resource-muted mt-4">{wf.summary}</p>
        <div className="workflow-meta" role="group" aria-label={zh ? "流程資訊" : "Workflow information"}>
          <span>{dict.labels.difficulty[wf.difficulty] ?? wf.difficulty}</span>
          <span>{wf.estimated_time}</span>
          <span>{t(dict.workflow.stepsCount, { n: wf.steps.length })}</span>
          <span>{dict.labels.riskLevel[wf.risk_level] ?? wf.risk_level}</span>
        </div>
        {lesson && (
          <Link className="resource-text-link mt-3" href={`/learn#${lesson.anchor}`}>
            {zh ? "相關入門示範" : "Related example"} · {lesson.title}
          </Link>
        )}
      </header>
      <details className="workflow-contents" ref={contents}>
        <summary id="workflow-step-index">{zh ? "跳至步驟" : "Jump to a step"}</summary>
        <nav aria-label={zh ? "流程步驟" : "Workflow steps"}>
          <ol>
            {wf.steps.map(step => (
              <li key={step.step_number}>
                <a href={`#step-${step.step_number}`}>{step.step_number}. {step.title}</a>
              </li>
            ))}
          </ol>
        </nav>
      </details>
      <div className="workflow-context">
        <div><h2>{dict.workflow.startingPoint}</h2><p>{wf.starting_point}</p></div>
        <div><h2>{dict.workflow.endGoal}</h2><p>{wf.end_goal}</p></div>
      </div>
      <section className="workflow-checkpoint">
        <h2>{dict.workflow.ethicalCheckpoint}</h2>
        <p>{wf.ethical_checkpoint.summary}</p>
        <div className="workflow-safety">{wf.ethical_checkpoint.badges.map((badge) => <span key={badge}>{dict.labels.safetyBadge[badge] ?? badge}</span>)}</div>
      </section>
      <section className="workflow-steps">
        <h2>{dict.workflow.investigationSteps.replace(/^\/\/\s*/, "")}</h2>
        <ol>
          {wf.steps.map((step) => <li className="workflow-step" key={step.step_number}>
            <div className="workflow-step-heading">
              <span aria-hidden="true">{step.step_number}</span>
              <div>
                <h3 id={`step-${step.step_number}`} tabIndex={-1}><span className="sr-only">{step.step_number}. </span>{step.title}</h3>
                <p>{step.objective}</p>
              </div>
            </div>
            <dl className="workflow-step-details">
              <div><dt>{dict.workflow.whatToDo}</dt><dd>{step.what_to_do}</dd></div>
              {step.tools.length > 0 && <div><dt>{dict.workflow.tools}</dt><dd><ToolLinks urls={toolUrls} names={step.tools} /></dd></div>}
              <div><dt>{dict.workflow.whatToLookFor}</dt><dd>{step.what_to_look_for}</dd></div>
              <div><dt>{dict.workflow.commonPitfall}</dt><dd>{step.pitfalls}</dd></div>
              {step.safety_notes && <div><dt>{dict.workflow.safetyNote}</dt><dd>{step.safety_notes}</dd></div>}
            </dl>
            <a className="resource-text-link mt-3" href="#workflow-step-index" onClick={() => {
              if (contents.current) contents.current.open = true;
            }}>
              {zh ? "回到步驟目錄" : "Back to step list"}
            </a>
          </li>)}
        </ol>
      </section>
      <section className="workflow-more">
        {wf.related_tools.length > 0 && <div><h2>{dict.workflow.relatedTools}</h2><ToolLinks urls={toolUrls} names={wf.related_tools} /></div>}
        {wf.related_categories.length > 0 && <div><h2>{dict.workflow.relatedCategories}</h2><div className="workflow-tool-links">{wf.related_categories.map((name) => {
          const id = categoryIds.get(name.toLowerCase());
          return id ? <Link className="workflow-tool-link" key={name} href={`/?category=${encodeURIComponent(id)}`}>{dict.categories[id]?.name ?? name}</Link> : <span className="workflow-tool-name" key={name}>{name}</span>;
        })}</div></div>}
        {wf.user_groups.length > 0 && <div><h2>{dict.workflow.forGroups}</h2><p>{wf.user_groups.join(" · ")}</p></div>}
        {wf.signals.length > 0 && <div><h2>{dict.workflow.signals}</h2><p>{wf.signals.join(" · ")}</p></div>}
        <div><h2>{dict.workflow.metadata}</h2><p>{dict.workflow.publicSafe}: {wf.public_safe ? dict.workflow.yes : dict.workflow.no} · {dict.workflow.authNeeded}: {wf.requires_authorization ? dict.workflow.yes : dict.workflow.no}</p></div>
      </section>
      <nav className="resource-chips mt-8" aria-label={zh ? "繼續查找" : "Continue researching"}>
        <Link className="resource-text-link" href="/workflows">{dict.workflow.backToWorkflows}</Link>
        <Link className="resource-text-link" href="/directory">{zh ? "瀏覽工具目錄" : "Browse the directory"}</Link>
      </nav>
    </main>
  );
}
