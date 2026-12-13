"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "@/components/LocalizedLink";
import rawTasks from "@/data/search/tasks.json";
import { downloadText } from "@/lib/download-text";
import { useLocale } from "@/lib/locale-context";
import { practiceCases, practicePhoto, type PracticeMaterial } from "@/lib/practice-materials";
import { researchStages } from "@/lib/research-stages";
import type { LocalText } from "@/lib/resource-search/types";
import { localizedHref } from "@/lib/routes";
import {
  assessmentForClaim,
  canCite,
  createTaskEvidence,
  createTaskSearch,
  formatTaskReport,
  needsConclusionReview,
  type EvidenceAssessment,
  type TaskEvidence,
  type TaskSearch,
} from "@/lib/task-notes";
import { useTaskNote } from "@/lib/use-task-note";
import { useTaskProgress } from "@/lib/use-task-progress";
import { LearningFeedback } from "./LearningReferences";
import QueryWorkbench from "./QueryWorkbench";
import SearchParamsSync from "./SearchParamsSync";
import { AnalyseEvidence, EvidenceFields, EvidenceTimeline, VerifyEvidence } from "./TaskEvidence";
import TaskSearchLog from "./TaskSearchLog";

type Exercise = { title: LocalText; evidence: LocalText[]; choices: LocalText[]; correct: number; feedback: LocalText };
type Task = {
  id: string;
  title: LocalText;
  intent: string;
  goal: string;
  primary: string[];
  fallback: string;
  inputs: LocalText;
  steps: { title: LocalText; text: LocalText }[];
  no_result: LocalText;
  exercise?: Exercise;
};
export type TaskSource = { name: string; url: string; regions: string[]; output?: LocalText };

const tasks: Task[] = rawTasks;
const taskWorkflows: Record<string, string> = {
  company: "company-organization-research",
  person: "public-records-research",
  image: "image-verification-geolocation",
  news: "social-media-verification",
  website: "domain-reconnaissance",
  merchant: "company-organization-research",
  document: "public-records-research",
  video: "social-media-verification",
  location: "image-verification-geolocation",
};
const materialAnchor = (material: PracticeMaterial) => `material-${material.id}`;

function taskRecordId(prefix: string) {
  return globalThis.crypto?.randomUUID?.() ?? `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function MaterialCards({ materials, recorded, ready, add }: {
  materials: PracticeMaterial[];
  recorded: string[];
  ready: boolean;
  add: (material: PracticeMaterial) => void;
}) {
  const { locale } = useLocale();
  const zh = locale === "zh-TW";

  useEffect(() => {
    function openLinkedMaterial() {
      const material = materials.find(item => `#${materialAnchor(item)}` === window.location.hash);
      if (!material) return;
      const card = document.getElementById(materialAnchor(material));
      if (card instanceof HTMLDetailsElement) {
        card.open = true;
        card.scrollIntoView({ block: "start" });
      }
    }
    openLinkedMaterial();
    window.addEventListener("hashchange", openLinkedMaterial);
    return () => window.removeEventListener("hashchange", openLinkedMaterial);
  }, [materials]);

  return (
    <div className="task-material-grid">
      {materials.map((material, index) => {
        const added = recorded.includes(material.id);
        return (
          <details className="task-material" id={materialAnchor(material)} key={material.id}>
            <summary>
              <span>{String.fromCharCode(65 + index)}. {material.title[locale]}</span>
              <small>{material.publisher[locale]} {material.published && <>· <time dateTime={material.published}>{material.published}</time></>}</small>
            </summary>
            <div className="task-material-body">
              {material.photo && (
                <div className={`task-material-photo${material.photo === "crop" ? " task-material-crop" : ""}`}>
                  <Image src={practicePhoto.src} alt={practicePhoto.alt[locale]} width={1200} height={800} unoptimized />
                </div>
              )}
              <blockquote>{material.excerpt[locale]}</blockquote>
              <button type="button" className="resource-secondary" disabled={!ready || added} onClick={() => add(material)}>
                {added ? (zh ? "已記錄" : "Recorded") : (zh ? "記錄這份資料" : "Record this material")}
              </button>
            </div>
          </details>
        );
      })}
    </div>
  );
}

function ExerciseReview({ exercise, answer, ready, setAnswer }: {
  exercise: Exercise;
  answer: number | undefined;
  ready: boolean;
  setAnswer: (answer: number) => void;
}) {
  const { locale } = useLocale();
  const zh = locale === "zh-TW";
  const result = answer === exercise.correct
    ? (zh ? "判斷正確" : "Correct")
    : (zh ? "再核對證據的範圍" : "Check the scope of the evidence");
  return (
    <details className="resource-workbench mt-5">
      <summary>{zh ? "對照你的判斷" : "Check your reasoning"}</summary>
      <h3 className="text-lg mb-3">{exercise.title[locale]}</h3>
      <div className="space-y-2">
        {exercise.choices.map((choice, index) => (
          <button type="button" key={index} className="resource-choice" aria-pressed={answer === index}
            disabled={!ready} onClick={() => setAnswer(index)}>{choice[locale]}</button>
        ))}
      </div>
      <p role="status" className="sr-only">{answer === undefined ? "" : `${result}. ${exercise.feedback[locale]}`}</p>
      {answer !== undefined && (
        <div className="resource-feedback mt-3">
          <strong>{result}</strong>
          <p>{exercise.feedback[locale]}</p>
          <p>{exercise.choices[exercise.correct][locale]}</p>
        </div>
      )}
    </details>
  );
}

function TaskWorkspace({ task, sources, selectedSource }: {
  task: Task;
  sources: Record<string, TaskSource>;
  selectedSource?: TaskSource;
}) {
  const { locale } = useLocale();
  const zh = locale === "zh-TW";
  const practiceCase = practiceCases[task.id];
  const exercise = practiceCase ? undefined : task.exercise;
  const materials = useMemo(() => practiceCase?.materials ?? exercise?.evidence.map((excerpt, index) => ({
    id: `${task.id}-${index + 1}`,
    title: { en: `Case record ${index + 1}`, "zh-TW": `案例資料 ${index + 1}` },
    publisher: { en: "Fictional scenario", "zh-TW": "虛構情境" },
    published: "",
    excerpt,
  })) ?? [], [exercise, practiceCase, task.id]);
  const { progress, ready, saved, setStep, setAnswer, reset } = useTaskProgress(task.id, task.steps.length, exercise?.choices.length ?? 0);
  const notebook = useTaskNote(task.id);
  const { note, change } = notebook;
  const [openEntry, setOpenEntry] = useState<string>();
  const [review, setReview] = useState(false);
  const [reportStatus, setReportStatus] = useState("");
  const defaultQuestion = practiceCase?.question[locale] ?? task.title[locale];
  const exampleClaim = practiceCase?.claim[locale];
  const question = note.question.trim() || defaultQuestion;
  const claim = note.claim.trim();
  const reviewConclusion = needsConclusionReview(note);
  const canExport = Boolean(!reviewConclusion && note.conclusion.trim() &&
    note.evidence.some(entry => canCite(entry) && note.citations.includes(entry.id)));
  const includesPractice = Boolean(practiceCase && (
    Object.values(practiceCase.question).includes(question) || Object.values(practiceCase.claim).includes(claim)
  )) || note.evidence.some(entry => materials.some(material => material.id === entry.id));
  const coverageLabels: Record<string, string> = zh
    ? { global: "跨地區", uk: "英國", us: "美國", cn: "中國大陸", tw: "台灣", hk: "香港" }
    : { global: "Cross-region", uk: "UK", us: "US", cn: "Mainland China", tw: "Taiwan", hk: "Hong Kong" };
  const saveStatus = {
    loading: zh ? "正在載入記錄…" : "Loading notes…",
    ready: zh ? "編輯後會自動儲存到此瀏覽器。" : "Edits save in this browser.",
    saving: zh ? "正在儲存記錄…" : "Saving notes…",
    saved: zh ? "任務記錄已儲存在此瀏覽器。" : "Task notes saved in this browser.",
    failed: zh ? "這次編輯尚未儲存。你可以下載草稿。" : "These edits haven’t saved. You can download the draft.",
  }[notebook.persistence];

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id.startsWith("step-")) document.getElementById(id)?.scrollIntoView({ block: "start" });
  }, []);

  function addEvidence(material?: PracticeMaterial) {
    const base = createTaskEvidence();
    const id = material?.id ?? taskRecordId("entry");
    const entry: TaskEvidence = material
      ? {
        ...base,
        id,
        title: `${material.publisher[locale]} · ${material.title[locale]}`,
        url: new URL(localizedHref(`/tasks?task=${task.id}#${materialAnchor(material)}`, locale), window.location.origin).href,
        published: material.published,
        observation: material.excerpt[locale],
      }
      : { ...base, id };
    change(current => current.evidence.some(item => item.id === id)
      ? current
      : { ...current, evidence: [...current.evidence, entry] });
    if (!material) setOpenEntry(id);
  }

  function editEvidence(id: string, patch: Partial<TaskEvidence>) {
    change(current => ({
      ...current,
      evidence: current.evidence.map(entry => entry.id === id ? { ...entry, ...patch } : entry),
    }));
  }

  function removeEvidence(id: string) {
    if (!window.confirm(zh ? "要移除這條證據及其引用嗎？" : "Remove this evidence entry and its citation?")) return;
    change(current => ({
      ...current,
      evidence: current.evidence.filter(entry => entry.id !== id),
      citations: current.citations.filter(citation => citation !== id),
    }));
  }

  function setClaim(value: string) {
    change(current => ({ ...current, claim: value }));
  }

  function updateConclusion(conclusion: string) {
    change(current => ({
      ...current,
      conclusion,
      conclusionClaim: current.conclusion.trim() ? current.conclusionClaim : current.claim.trim(),
    }));
  }

  function confirmConclusion() {
    change(current => current.claim.trim() === claim ? { ...current, conclusionClaim: claim } : current);
    setReportStatus("");
  }

  function assessEvidence(id: string, patch: Partial<Pick<EvidenceAssessment, "stance" | "reason">>) {
    change(current => {
      if (current.claim.trim() !== claim) return current;
      return {
        ...current,
        evidence: current.evidence.map(entry => entry.id === id ? {
          ...entry,
          assessment: { claim, stance: "", reason: "", ...assessmentForClaim(entry, claim), ...patch },
        } : entry),
      };
    });
  }

  function addSearch() {
    const search = { id: taskRecordId("search"), ...createTaskSearch() };
    change(current => ({ ...current, searches: [...current.searches, search] }));
  }

  function editSearch(id: string, patch: Partial<TaskSearch>) {
    change(current => ({
      ...current,
      searches: current.searches.map(search => search.id === id ? { ...search, ...patch } : search),
    }));
  }

  function removeSearch(id: string) {
    if (!window.confirm(zh ? "要移除這筆查詢紀錄嗎？" : "Remove this search record?")) return;
    change(current => ({ ...current, searches: current.searches.filter(search => search.id !== id) }));
  }

  function markCitation(id: string, checked: boolean) {
    change(current => ({
      ...current,
      citations: checked
        ? [...new Set([...current.citations, id])]
        : current.citations.filter(citation => citation !== id),
    }));
  }

  function showSource(source: TaskSource) {
    const coverage = source.regions.map(region => coverageLabels[region] ?? region).join(" / ");
    return (
      <>
        <a className="resource-text-link" href={source.url} target="_blank" rel="noopener noreferrer">{source.name} ↗</a>
        <span className="resource-small"> · {coverage || (zh ? "請核對地區涵蓋範圍" : "Check geographic coverage")}</span>
        {source.output && <p className="resource-muted mt-1">{source.output[locale]}</p>}
      </>
    );
  }

  function stage(index: number, content: ReactNode) {
    const { id, check, references } = researchStages[index];
    const step = task.steps[index];
    const title = step.title[locale];
    return (
      <section className="task-stage" id={`step-${id}`} tabIndex={-1} aria-labelledby={`step-${id}-title`}>
        <div className="task-stage-heading">
          <h2 id={`step-${id}-title`}>{index + 1}. {title}</h2>
          <label className="task-check">
            <input type="checkbox" disabled={!ready} checked={progress.steps.includes(index)}
              aria-label={zh ? `完成「${title}」` : `Mark ${title} complete`}
              onChange={event => setStep(index, event.target.checked)} />
            {zh ? "完成" : "Done"}
          </label>
        </div>
        <p className="resource-muted mt-2">{step.text[locale]}</p>
        <LearningFeedback check={check} sources={references} />
        {content}
      </section>
    );
  }

  function exportReport() {
    if (!canExport) return;
    downloadText(formatTaskReport(note, question, locale, includesPractice), `osint-${task.id}-report.md`, "text/markdown;charset=utf-8");
    setReportStatus(zh ? "已匯出查證報告" : "Report exported");
  }

  async function copyReport() {
    if (!canExport) return;
    try {
      await navigator.clipboard.writeText(formatTaskReport(note, question, locale, includesPractice));
      setReportStatus(zh ? "已複製查證報告" : "Report copied");
    } catch {
      setReportStatus(zh ? "複製失敗，請使用匯出。" : "Could not copy. Use the download option.");
    }
  }

  const reading = taskWorkflows[task.id];
  return (
    <>
      <div className="task-overview mt-7">
        <h2>{task.title[locale]}</h2>
        <p className="resource-small" role="status">
          {progress.steps.length}/{task.steps.length} {zh ? "步驟已完成" : "steps complete"}
          {ready && !saved && (zh ? " · 進度僅保留在此頁" : " · Progress stays on this page")}
        </p>
        <p className="resource-small" role="status">{saveStatus}</p>
        {notebook.persistence === "failed" && (
          <button type="button" className="resource-text-link" onClick={() =>
            downloadText(JSON.stringify(note, null, 2), `osint-${task.id}-draft.json`, "application/json;charset=utf-8")}>
            {zh ? "下載任務草稿" : "Download task draft"}
          </button>
        )}
        {notebook.recovery.length > 0 && (
          <div className="resource-feedback mt-3">
            <p>{zh ? "先前的記錄需要復原。可以下載原始資料並繼續編輯。" : "An earlier note needs recovery. Download the original data and continue editing."}</p>
            <button type="button" className="resource-text-link" onClick={() =>
              downloadText(JSON.stringify(notebook.recovery, null, 2), `osint-${task.id}-recovery.json`, "application/json;charset=utf-8")}>
              {zh ? "下載復原資料" : "Download recovery data"}
            </button>
          </div>
        )}
        <nav aria-label={zh ? "查證步驟" : "Research stages"}>
          <ol className="task-step-links">
            {researchStages.map(({ id, title }, index) => (
              <li key={id}><a href={`#step-${id}`}>{index + 1}. {title[locale]}</a></li>
            ))}
          </ol>
        </nav>
        {(progress.steps.length > 0 || progress.answer !== undefined) && (
          <button type="button" className="resource-text-link" onClick={() => {
            if (window.confirm(zh ? "要重置本任務的步驟進度與練習答案嗎？" : "Reset this task’s progress and exercise answer?")) reset();
          }}>
            {zh ? "重置步驟與判讀進度" : "Reset steps and exercise answer"}
          </button>
        )}
      </div>

      {stage(0, (
        <div className="resource-form-grid mt-4">
          <label className="task-wide-field">
            {zh ? "本次查證問題" : "Your research question"}
            <input value={note.question} placeholder={defaultQuestion} disabled={!notebook.ready}
              onChange={event => {
                const question = event.target.value;
                change(current => ({ ...current, question }));
              }} />
          </label>
          <label className="task-wide-field">
            {zh ? "待查主張（選填）" : "Claim to test (optional)"}
            <input value={note.claim} disabled={!notebook.ready} onChange={event => setClaim(event.target.value)} />
          </label>
          {exampleClaim && <div className="task-wide-field">
            <p className="resource-small">{exampleClaim}</p>
            <button type="button" className="resource-secondary mt-2"
              disabled={!notebook.ready || claim === exampleClaim} onClick={() => setClaim(exampleClaim)}>
              {zh ? "使用這句主張練習" : "Use this claim for the exercise"}
            </button>
          </div>}
          <p className="task-wide-field resource-small">{zh ? "先準備" : "Have ready"} · {task.inputs[locale]}</p>
        </div>
      ))}

      {stage(1, (
        <>
          {selectedSource && (
            <div className="resource-feedback mt-4">
              <p className="resource-small">{zh ? "從資源搜尋帶入" : "From your resource search"}</p>
              {showSource(selectedSource)}
            </div>
          )}
          {practiceCase && (
            <p className="resource-muted mt-4">
              {task.id === "image"
                ? (zh ? "先找貼文聲稱的拍攝日期，再看有日期的原刊能回答什麼。" : "Find the date claimed in the post, then ask what a dated original publication can establish.")
                : (zh ? "先找到發布機構的原公告與更新，留意其他網頁引用的是哪一份。" : "Find the publisher's notice and update, then identify which version other pages cite.")}
              {" "}<a className="resource-text-link" href="#step-collection">{zh ? "查看案例資料" : "View case materials"}</a>
            </p>
          )}
          <details className="resource-workbench mt-4" open={practiceCase ? undefined : true}>
            <summary>{zh ? "實際查證可用的資源" : "Resources for real-world research"}</summary>
            <div className="resource-form-grid">
              <div>
                <h3 className="text-lg">{zh ? "優先來源" : "Start with"}</h3>
                <ul className="space-y-3 mt-2">
                  {task.primary.map(id => sources[id] && <li key={id}>{showSource(sources[id])}</li>)}
                </ul>
              </div>
              <div>
                <h3 className="text-lg">{zh ? "替代路徑" : "Alternative path"}</h3>
                {sources[task.fallback] && <div className="mt-2">{showSource(sources[task.fallback])}</div>}
              </div>
            </div>
            <Link className="resource-text-link mt-3" href={`/search?intent=${task.intent}&goal=${task.goal}`}>
              {zh ? "查看適用工具與條件" : "See tools and input requirements"}
            </Link>
          </details>
        </>
      ))}

      {stage(2, (
        <>
          {materials.length > 0 && (
            <div className="mt-4">
              <h3 className="text-lg mb-2">{zh ? "虛構練習資料" : "Fictional practice materials"}</h3>
              <MaterialCards materials={materials} recorded={note.evidence.map(entry => entry.id)} ready={notebook.ready} add={addEvidence} />
            </div>
          )}
          <div className="mt-5 space-y-3">
            {note.evidence.map((entry, index) => (
              <EvidenceFields key={entry.id} entry={entry} index={index} open={openEntry === entry.id}
                onChange={patch => editEvidence(entry.id, patch)} onRemove={() => removeEvidence(entry.id)} />
            ))}
            <button type="button" className="resource-secondary" disabled={!notebook.ready} onClick={() => addEvidence()}>
              {zh ? "新增自己的證據" : "Add your own evidence"}
            </button>
          </div>
          <details className="resource-workbench mt-4">
            <summary>{zh ? "查無結果時的下一步" : "If you find no results"}</summary>
            <p className="resource-muted">{task.no_result[locale]}</p>
          </details>
          <QueryWorkbench intent={task.intent} />
          <TaskSearchLog searches={note.searches} ready={notebook.ready} practice={Boolean(practiceCase)}
            onAdd={addSearch} onChange={editSearch} onRemove={removeSearch} />
        </>
      ))}

      {stage(3, (
        <>
          <div className="mt-4 space-y-3">
            {note.evidence.length > 0 ? note.evidence.map((entry, index) => (
              <VerifyEvidence key={entry.id} entry={entry} index={index} onChange={patch => editEvidence(entry.id, patch)} />
            )) : <a className="resource-text-link" href="#step-collection">{zh ? "先記錄要比對的資料" : "Record material to compare"}</a>}
          </div>
          <EvidenceTimeline evidence={note.evidence} />
        </>
      ))}

      {stage(4, (
        <>
          {claim ? (
            <div className="resource-feedback mt-4">
              <p className="resource-small">{zh ? "待查主張" : "Claim to test"}</p>
              <p>{claim}</p>
            </div>
          ) : (
            <a className="resource-text-link mt-4" href="#step-question">
              {zh ? "填寫待查主張以逐條判讀" : "Add a claim to assess evidence against"}
            </a>
          )}
          {note.evidence.length > 0 ? (
            <div className="mt-4 space-y-3">
              {note.evidence.map((entry, index) => (
                <AnalyseEvidence key={entry.id} entry={entry} index={index} claim={claim} cited={note.citations.includes(entry.id)}
                  onAssess={patch => assessEvidence(entry.id, patch)} onCite={checked => markCitation(entry.id, checked)} />
              ))}
              {note.evidence.some(entry => !canCite(entry)) && (
                <p className="resource-small">{zh ? "填寫標題、網址、查閱日期和觀察後即可引用。" : "A title, URL, access date and observation are needed to cite an entry."}</p>
              )}
            </div>
          ) : (
            <a className="resource-text-link mt-3" href="#step-collection">{zh ? "先記錄證據" : "Record evidence first"}</a>
          )}
          <div className="resource-form-grid mt-4">
            <label className="task-wide-field">
              {zh ? "目前的結論" : "Your current conclusion"}
              <textarea rows={3} value={note.conclusion} disabled={!notebook.ready}
                onChange={event => updateConclusion(event.target.value)} />
            </label>
            <label className="task-wide-field">
              {zh ? "待核實與下一步" : "Open questions and next steps"}
              <textarea rows={2} value={note.followup} disabled={!notebook.ready}
                onChange={event => {
                  const followup = event.target.value;
                  change(current => ({ ...current, followup }));
                }} />
            </label>
          </div>
          {reviewConclusion && (
            <div className="resource-feedback mt-4">
              <p>{zh ? "待查主張已更新，請核對結論和引用是否仍適用。" : "The claim changed. Check your conclusion and citations against it."}</p>
              <button type="button" className="resource-secondary mt-2" onClick={confirmConclusion}>
                {zh ? "已核對結論與引用" : "Confirm conclusion and citations"}
              </button>
            </div>
          )}
          {practiceCase && (
            <div className="mt-4">
              <button type="button" className="resource-secondary" aria-expanded={review}
                aria-controls="task-worked-example" onClick={() => setReview(value => !value)}>
                {zh ? "對照查證示範" : "Compare with a worked example"}
              </button>
              <p id="task-worked-example" className="resource-feedback mt-3" hidden={!review}>{practiceCase.review[locale]}</p>
            </div>
          )}
          {exercise && <ExerciseReview exercise={exercise} answer={progress.answer} ready={ready} setAnswer={setAnswer} />}
        </>
      ))}

      {stage(5, (
        <>
          <div className="resource-chips mt-4">
            <button type="button" className="resource-primary" disabled={!canExport} onClick={exportReport}>
              {zh ? "匯出 Markdown 報告" : "Download Markdown report"}
            </button>
            <button type="button" className="resource-secondary" disabled={!canExport} onClick={copyReport}>
              {zh ? "複製報告" : "Copy report"}
            </button>
          </div>
          <p className="resource-small mt-2" role="status">
            {reviewConclusion ? (
              <a className="resource-text-link" href="#step-analysis">
                {zh ? "匯出前，請先核對更新後的主張、結論和引用。" : "Review the revised claim, conclusion and citations before exporting."}
              </a>
            ) : reportStatus || (!canExport
              ? (zh ? "寫下結論並引用至少一條完整證據後，即可匯出。" : "Write a conclusion and cite at least one complete entry to export.")
              : (zh ? "報告會附上引用與原始網址，也會收錄已填的判讀、事件日期和勾選的完整查詢紀錄。" : "The report includes citations and source URLs, along with recorded assessments, event dates and complete searches selected for inclusion."))}
          </p>
          <Link className="resource-text-link mt-2" href="/learn#research-note">
            {zh ? "開啟通用查證筆記" : "Open the general research notebook"}
          </Link>
        </>
      ))}

      <nav className="resource-chips mt-8" aria-label={zh ? "繼續學習" : "Continue learning"}>
        {task.id === "image" && <Link className="resource-primary" href="/tasks?task=document">
          {zh ? "下一課・比對公告版本" : "Next lesson · Compare notice versions"}
        </Link>}
        <Link className="resource-text-link" href={`/search?intent=${task.intent}&goal=${task.goal}`}>
          {zh ? "查找相關公開來源" : "Find related public sources"}
        </Link>
        <Link className="resource-text-link" href="/learn">{zh ? "回到查證方法" : "Review the research method"}</Link>
        <Link className="resource-text-link" href={reading ? `/workflows/${reading}` : "/workflows"}>
          {zh ? "閱讀相關工作流" : "Read a related workflow"}
        </Link>
      </nav>
    </>
  );
}

export default function ResearchTasks({ sources }: { sources: Record<string, TaskSource> }) {
  const { locale } = useLocale();
  const zh = locale === "zh-TW";
  const router = useRouter();
  const [paramsString, setParamsString] = useState<string | null>(null);
  const handleSync = useCallback((next: string) => setParamsString(next), []);
  const params = useMemo(() => new URLSearchParams(paramsString ?? ""), [paramsString]);
  const task = tasks.find(item => item.id === params.get("task")) ?? tasks[0];
  const sourceId = params.get("resource");
  const selectedSource = sourceId && Object.hasOwn(sources, sourceId) ? sources[sourceId] : undefined;

  return (
    <main className="resource-learn mx-auto w-full max-w-4xl flex-1 px-5 py-10 sm:py-14">
      <Suspense fallback={null}><SearchParamsSync onSync={handleSync} /></Suspense>
      <h1 className="text-3xl sm:text-4xl">{zh ? "完成一次公開資訊查證" : "Complete a public-information investigation"}</h1>
      <p className="resource-muted mt-3">{zh ? "從一個問題出發，用六個步驟交出可複查的結論。" : "Start with a question and work through six steps to a conclusion others can check."}</p>
      {paramsString === null ? (
        <p className="resource-small mt-5" role="status">{zh ? "正在載入任務…" : "Loading the task…"}</p>
      ) : (
        <>
          <label className="resource-task-select mt-5">
            {zh ? "選擇查證任務" : "Choose a research task"}
            <select name="task" value={task.id} onChange={event => router.push(localizedHref(`/tasks?task=${event.target.value}`, locale), { scroll: false })}>
              {tasks.map(item => <option value={item.id} key={item.id}>{item.title[locale]}</option>)}
            </select>
          </label>
          <TaskWorkspace key={task.id} task={task} sources={sources} selectedSource={selectedSource} />
        </>
      )}
    </main>
  );
}
