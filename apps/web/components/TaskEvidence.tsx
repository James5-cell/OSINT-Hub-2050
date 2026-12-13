"use client";

import { useEffect, useId, useRef } from "react";
import { useLocale } from "@/lib/locale-context";
import {
  assessmentForClaim,
  canCite,
  eventDateKinds,
  eventDateLabel,
  evidenceRelations,
  evidenceStances,
  evidenceTimeline,
  sourceUrl,
  type EvidenceAssessment,
  type TaskEvidence,
} from "@/lib/task-notes";

type EvidenceFieldsProps = {
  entry: TaskEvidence;
  index: number;
  open: boolean;
  onChange: (patch: Partial<TaskEvidence>) => void;
  onRemove: () => void;
};

export function EvidenceFields({ entry, index, open, onChange, onRemove }: EvidenceFieldsProps) {
  const { locale } = useLocale();
  const zh = locale === "zh-TW";
  const invalidUrl = Boolean(entry.url.trim() && !sourceUrl(entry.url));
  const urlError = useId();
  const title = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open) title.current?.focus();
  }, [open]);
  return (
    <details className="task-evidence" open={open || undefined}>
      <summary>{index + 1}. {entry.title || (zh ? "未命名的證據" : "Untitled evidence")}</summary>
      <div className="resource-form-grid mt-3">
        <label>
          {zh ? "資料標題或發布者" : "Title or publisher"}
          <input ref={title} name="evidence-title" autoComplete="off" value={entry.title} onChange={event => onChange({ title: event.target.value })} />
        </label>
        <label>
          {zh ? "原始資料網址" : "Source URL"}
          <input name="source-url" type="url" value={entry.url} aria-invalid={invalidUrl || undefined}
            aria-describedby={invalidUrl ? urlError : undefined} autoComplete="off" spellCheck={false}
            onChange={event => onChange({ url: event.target.value })} />
          {invalidUrl && <span className="resource-small" id={urlError}>{zh ? "請填入 HTTP 或 HTTPS 網址。" : "Enter an HTTP or HTTPS URL."}</span>}
        </label>
        <label>
          {zh ? "發布日期（如有）" : "Publication date, if listed"}
          <input type="date" value={entry.published} onChange={event => onChange({ published: event.target.value })} />
        </label>
        <label>
          {zh ? "查閱日期" : "Access date"}
          <input type="date" value={entry.accessed} onChange={event => onChange({ accessed: event.target.value })} />
        </label>
        <label>
          {zh ? "資料所述事件日期（如有）" : "Event date in the source, if listed"}
          <input type="date" value={entry.eventDate} onChange={event => onChange({ eventDate: event.target.value })} />
        </label>
        <label>
          {zh ? "事件日期的性質" : "What the event date describes"}
          <select value={entry.eventKind} onChange={event => onChange({ eventKind: event.target.value as TaskEvidence["eventKind"] })}>
            <option value="">{zh ? "未分類" : "Unspecified"}</option>
            {Object.entries(eventDateKinds).map(([value, label]) => (
              <option key={value} value={value}>{label[locale]}</option>
            ))}
          </select>
        </label>
        <label className="task-wide-field">
          {zh ? "原文或可觀察的事實" : "Quoted text or observable facts"}
          <textarea rows={3} value={entry.observation}
            onChange={event => onChange({ observation: event.target.value })} />
        </label>
      </div>
      <button type="button" className="resource-text-link mt-3" onClick={onRemove}>
        {zh ? "移除這條證據" : "Remove this entry"}
      </button>
    </details>
  );
}

export function VerifyEvidence({ entry, index, onChange }: Omit<EvidenceFieldsProps, "open" | "onRemove">) {
  const { locale } = useLocale();
  const zh = locale === "zh-TW";
  return (
    <div className="task-evidence">
      <h3 className="font-medium">{index + 1}. {entry.title || (zh ? "未命名的證據" : "Untitled evidence")}</h3>
      <div className="resource-form-grid mt-3">
        <label>
          {zh ? "來源關係" : "Source relationship"}
          <select value={entry.relation}
            onChange={event => onChange({ relation: event.target.value as TaskEvidence["relation"] })}>
            {Object.entries(evidenceRelations).map(([value, label]) => (
              <option key={value} value={value}>{label[locale]}</option>
            ))}
          </select>
        </label>
        <label>
          {zh ? "比對後的發現或限制" : "Comparison findings or limits"}
          <textarea rows={2} value={entry.context} onChange={event => onChange({ context: event.target.value })} />
        </label>
      </div>
    </div>
  );
}

type AnalysisEvidenceProps = {
  entry: TaskEvidence;
  index: number;
  claim: string;
  cited: boolean;
  onAssess: (patch: Partial<Pick<EvidenceAssessment, "stance" | "reason">>) => void;
  onCite: (checked: boolean) => void;
};

export function AnalyseEvidence({ entry, index, claim, cited, onAssess, onCite }: AnalysisEvidenceProps) {
  const { locale } = useLocale();
  const zh = locale === "zh-TW";
  const assessment = assessmentForClaim(entry, claim);
  const citable = canCite(entry);
  const title = entry.title || (zh ? "未命名的證據" : "Untitled evidence");

  return (
    <fieldset className="task-evidence min-w-0">
      <legend className="px-1 font-medium">{index + 1}. {title}</legend>
      {claim && (
        <div className="resource-form-grid">
          {entry.assessment && !assessment && <p className="task-wide-field resource-small">
            {zh ? "主張已更新，請依目前的主張重新判讀。" : "The claim changed. Review this evidence against the current claim."}
          </p>}
          <label>
            {zh ? "這份資料與主張的關係" : "How this evidence relates to the claim"}
            <select value={assessment?.stance ?? ""} onChange={event => onAssess({ stance: event.target.value as EvidenceAssessment["stance"] })}>
              <option value="">{zh ? "尚未判讀" : "Not assessed yet"}</option>
              {Object.entries(evidenceStances).map(([value, label]) => (
                <option key={value} value={value}>{label[locale]}</option>
              ))}
            </select>
          </label>
          <label>
            {zh ? "判斷理由" : "Reasoning"}
            <textarea rows={2} value={assessment?.reason ?? ""} onChange={event => onAssess({ reason: event.target.value })} />
          </label>
        </div>
      )}
      <label className="task-check">
        <input type="checkbox" disabled={!citable} checked={citable && cited} onChange={event => onCite(event.target.checked)} />
        {zh ? "在結論中引用" : "Cite in the conclusion"}
      </label>
    </fieldset>
  );
}

export function EvidenceTimeline({ evidence }: { evidence: TaskEvidence[] }) {
  const { locale } = useLocale();
  const zh = locale === "zh-TW";
  const timeline = evidenceTimeline(evidence);
  if (!timeline.length) return null;

  return (
    <section className="mt-5" aria-labelledby="evidence-timeline-title">
      <h3 id="evidence-timeline-title" className="font-medium">{zh ? "證據時間線" : "Evidence timeline"}</h3>
      <p className="resource-small mt-1">{zh ? "依發布日期排列。" : "Ordered by publication date."}</p>
      <ol className="mt-2 space-y-2">
        {timeline.map(({ entry, number }) => (
          <li className="task-evidence" key={entry.id}>
            <p>{number}. {entry.title}</p>
            <dl className="flex flex-wrap gap-x-5 gap-y-1 resource-small">
              <div>
                <dt>{zh ? "發布日期" : "Publication date"}</dt>
                <dd>{entry.published ? <time dateTime={entry.published}>{entry.published}</time> : (zh ? "未標示" : "Not listed")}</dd>
              </div>
              {entry.eventDate && <div>
                <dt>{eventDateLabel(entry.eventKind, locale)}</dt>
                <dd><time dateTime={entry.eventDate}>{entry.eventDate}</time></dd>
              </div>}
              <div>
                <dt>{zh ? "查閱日期" : "Access date"}</dt>
                <dd><time dateTime={entry.accessed}>{entry.accessed}</time></dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>
    </section>
  );
}
