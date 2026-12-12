"use client";
import { Suspense, useCallback, useMemo, useState } from "react";
import Link from "@/components/LocalizedLink";
import { useRouter } from "next/navigation";
import { localizedHref } from "@/lib/routes";
import { useLocale } from "@/lib/locale-context";
import rawTasks from "@/data/search/tasks.json";
import { useTaskProgress } from "@/lib/use-task-progress";
import EvidenceNotebook from "./EvidenceNotebook";
import QueryWorkbench from "./QueryWorkbench";
import SearchParamsSync from "./SearchParamsSync";
import type {LocalText} from "@/lib/resource-search/types";
type Task={id:string;title:LocalText;intent:string;goal:string;primary:string[];fallback:string;inputs:LocalText;steps:{title:LocalText;text:LocalText}[];no_result:LocalText;exercise?:{title:LocalText;evidence:LocalText[];choices:LocalText[];correct:number;feedback:LocalText}};
const tasks=rawTasks as Task[];
type TaskSource = { name: string; url: string; regions: string[] };

export default function ResearchTasks({ sources }: { sources: Record<string, TaskSource> }) {
 const {locale}=useLocale();const zh=locale==="zh-TW";const router=useRouter();
 const [paramsString,setParamsString]=useState("");
 const handleSync=useCallback((next:string)=>setParamsString(next),[]);
 const params=useMemo(()=>new URLSearchParams(paramsString),[paramsString]);
 const task=tasks.find(t=>t.id===params.get("task"))??tasks[0];
 const exercise = task.exercise;
 const { progress, ready, saved, setStep, setAnswer, reset } = useTaskProgress(task.id, task.steps.length, exercise?.choices.length ?? 0);
 const answer = progress.answer;
 const regionLabels: Record<string, string> = zh
   ? { global: "跨地區", uk: "英國", us: "美國", cn: "中國大陸", tw: "台灣", hk: "香港" }
   : { global: "Global", uk: "UK", us: "US", cn: "Mainland China", tw: "Taiwan", hk: "Hong Kong" };
 function source(id: string) {
   const item = sources[id];
   if (!item) return null;
   const coverage = item.regions.map(region => regionLabels[region]).filter(Boolean).join(" / ");
   return (
     <li key={id}>
       <a className="resource-text-link" href={item.url} target="_blank" rel="noopener noreferrer">{item.name} ↗</a>
       <span className="resource-small"> · {coverage || (zh ? "請核對來源涵蓋範圍" : "Check source coverage")}</span>
     </li>
   );
 }
 const completed = task.steps.filter((_, index) => progress.steps.includes(index)).length;
 return <main className="resource-learn mx-auto w-full max-w-4xl flex-1 px-5 py-10">
  <Suspense fallback={null}><SearchParamsSync onSync={handleSync}/></Suspense>
  <h1 className="text-3xl sm:text-4xl">{zh?"跟著完成一次查證":"Work through a research task"}</h1><p className="resource-muted mt-4">{zh?"選一個日常問題，依步驟選來源、整理證據並留下記錄。練習使用虛構資料。":"Choose a question, find sources, evaluate evidence and keep a record. Exercises use fictional materials."}</p>
  <label className="resource-task-select mt-6">{zh?"你想解決什麼問題？":"What would you like to check?"}<select value={task.id} onChange={e=>router.push(localizedHref(`/tasks?task=${e.target.value}`, locale), { scroll: false })}>{tasks.map(t=><option key={t.id} value={t.id}>{t.title[locale]}</option>)}</select></label>
  <section className="resource-example mt-6"><h2 className="text-2xl">{task.title[locale]}</h2><p className="resource-muted mt-3"><strong>{zh?"先準備：":"Have ready: "}</strong>{task.inputs[locale]}</p><div className="resource-form-grid mt-5"><div><h3 className="text-lg">{zh?"優先來源":"Start with"}</h3><ul className="space-y-3 mt-3">{task.primary.map(source)}</ul></div><div><h3 className="text-lg">{zh?"替代路徑":"Alternative path"}</h3><ul className="mt-3">{source(task.fallback)}</ul><p className="resource-small mt-3">{zh?"來源沒有涵蓋或查不到時，換查詢方式或找原始資料；替代來源不保證提供相同記錄。":"If coverage is missing, try another query or an original source. An alternative may not contain equivalent records."}</p></div></div><Link className="resource-secondary mt-5" href={`/search?intent=${task.intent}&goal=${task.goal}&q=${encodeURIComponent(task.title[locale])}`}>{zh?"查看適用工具與條件":"See tools and input requirements"}</Link></section>
  <section className="mt-8"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl">{zh?"四步完成任務":"Four steps to work through"}</h2><span className="resource-small" role="status">
    {completed}/{task.steps.length} {zh ? "步驟已完成" : "steps completed"}
    {ready && (saved ? (zh ? " · 進度儲存在此瀏覽器" : " · Saved in this browser") :
      (zh ? " · 本次進度僅保留在此頁" : " · Progress is available on this page only"))}
  </span></div>
  {(completed > 0 || answer !== undefined) && (
    <button type="button" className="resource-text-link mt-2" onClick={reset}>
      {zh ? "重新開始此任務" : "Restart this task"}
    </button>
  )}<ol className="space-y-4 mt-5">{task.steps.map((step,i)=><li className="resource-example" key={`${task.id}-${i}`}><label className="flex items-center gap-3 min-h-11"><input className="shrink-0" type="checkbox" disabled={!ready} checked={progress.steps.includes(i)} onChange={e => setStep(i, e.target.checked)}/><strong>{i+1}. {step.title[locale]}</strong></label><p className="resource-muted mt-3">{step.text[locale]}</p></li>)}</ol></section>
  <details className="resource-workbench mt-5"><summary>{zh?"查無結果，下一步怎麼做？":"No results — what next?"}</summary><p className="resource-muted mt-3">{task.no_result[locale]}</p><p className="resource-small mt-3">{zh?"一次改一個條件並記錄查過的來源。仍然沒有資料時，結論應是「目前未找到」，而不是「不存在」。":"Change one condition at a time and record sources checked. If nothing is found, conclude ‘not found so far’, rather than ‘does not exist’."}</p></details>
  <QueryWorkbench key={task.id} intent={task.intent}/>
  {exercise&&<section className="resource-example mt-8"><p className="resource-eyebrow">{exercise.evidence.length > 1 ? (zh ? "動手比較證據" : "Compare the evidence") : (zh ? "判讀材料" : "Interpret the evidence")}</p><h2 className="text-xl">{exercise.title[locale]}</h2><ol className="space-y-3 mt-4">{exercise.evidence.map((e,i)=><li className="resource-feedback" key={i}><strong>{zh?"材料":"Evidence"} {String.fromCharCode(65+i)}</strong><p>{e[locale]}</p></li>)}</ol><h3 className="text-lg mt-5">{zh?"哪個結論有證據支持？":"Which conclusion is supported?"}</h3><div className="space-y-3 mt-3">{exercise.choices.map((choice,i)=><button key={i} className="resource-choice" aria-pressed={answer===i} disabled={!ready} onClick={() => setAnswer(i)}>{choice[locale]}</button>)}</div>{answer!==undefined&&<div role="status" className="resource-feedback mt-4"><strong>{answer===exercise.correct?(zh?"判斷正確":"Correct"):(zh?"這個結論超出了證據":"This goes beyond the evidence")}</strong><p>{exercise.feedback[locale]}</p><p className="mt-3"><strong>{zh?"有範圍的結論範例：":"Example of a bounded conclusion: "}</strong>{exercise.choices[exercise.correct][locale]}</p></div>}</section>}
  <EvidenceNotebook suggestedQuestion={task.title[locale]}/>
  <div className="resource-chips mt-8"><Link className="resource-text-link" href="/learn">{zh?"回到查證基礎":"Verification basics"}</Link><Link className="resource-text-link" href="/workflows">{zh?"閱讀進階流程":"Detailed workflows"}</Link></div>
 </main>;
}
