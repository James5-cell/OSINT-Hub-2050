import type { Locale } from "./i18n";

export const evidenceRelations = {
  unknown: { en: "To be verified", "zh-TW": "待核實" },
  original: { en: "Original source", "zh-TW": "原始來源" },
  copy: { en: "Repost or citation", "zh-TW": "轉載或引用" },
  independent: { en: "Independent evidence", "zh-TW": "獨立證據" },
} as const;

export type EvidenceRelation = keyof typeof evidenceRelations;

export const evidenceStances = {
  supports: { en: "Supports the claim", "zh-TW": "支持主張" },
  conflicts: { en: "Conflicts with the claim", "zh-TW": "與主張衝突" },
  context: { en: "Provides context", "zh-TW": "提供背景" },
} as const;

export const eventDateKinds = {
  scheduled: { en: "Scheduled event date", "zh-TW": "預定事件日期" },
  occurred: { en: "Reported date of occurrence", "zh-TW": "記載的實際發生日期" },
  claimed: { en: "Claimed event date", "zh-TW": "聲稱的事件日期" },
} as const;

export const searchOutcomes = {
  found: { en: "Found relevant material", "zh-TW": "找到相關資料" },
  none: { en: "No results", "zh-TW": "查無結果" },
  irrelevant: { en: "Results were unrelated", "zh-TW": "結果與問題無關" },
} as const;

export type EvidenceAssessment = {
  claim: string;
  stance: keyof typeof evidenceStances | "";
  reason: string;
};

export type TaskEvidence = {
  id: string;
  title: string;
  url: string;
  published: string;
  accessed: string;
  eventDate: string;
  eventKind: keyof typeof eventDateKinds | "";
  observation: string;
  relation: EvidenceRelation;
  context: string;
  assessment?: EvidenceAssessment;
};

export type TaskSearch = {
  id: string;
  source: string;
  query: string;
  searched: string;
  outcome: keyof typeof searchOutcomes | "";
  detail: string;
  includeInReport: boolean;
};

export type TaskNote = {
  question: string;
  claim: string;
  evidence: TaskEvidence[];
  citations: string[];
  searches: TaskSearch[];
  conclusion: string;
  conclusionClaim: string;
  followup: string;
};

export const emptyTaskNote: TaskNote = {
  question: "", claim: "", evidence: [], citations: [], searches: [], conclusion: "", conclusionClaim: "", followup: "",
};

export function sourceUrl(value: string) {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") &&
      !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function canCite(entry: TaskEvidence) {
  return Boolean(entry.title.trim() && sourceUrl(entry.url) && entry.accessed && entry.observation.trim());
}

export function assessmentForClaim(entry: TaskEvidence, claim: string) {
  return entry.assessment?.claim === claim ? entry.assessment : undefined;
}

export function needsConclusionReview(note: TaskNote) {
  return Boolean(note.conclusion.trim() && note.conclusionClaim !== note.claim.trim());
}

export function eventDateLabel(kind: TaskEvidence["eventKind"], locale: Locale) {
  if (kind) return eventDateKinds[kind][locale];
  return locale === "zh-TW" ? "資料所述事件日期" : "Event date in the source";
}

export function canReportSearch(search: TaskSearch): search is TaskSearch & { outcome: keyof typeof searchOutcomes } {
  return Boolean(search.source.trim() && search.query.trim() && search.searched && search.outcome);
}

export function parseTaskNote(raw: string | null): TaskNote {
  if (raw === null) return emptyTaskNote;
  const value = JSON.parse(raw);
  if (!value || !Array.isArray(value.evidence) || !Array.isArray(value.citations)) {
    throw new Error("Invalid task note");
  }
  const text = (input: unknown) => typeof input === "string" ? input : "";
  const evidence: TaskEvidence[] = value.evidence.flatMap((entry: Partial<TaskEvidence> | null) => {
    if (typeof entry?.id !== "string") return [];
    const assessment = entry.assessment;
    const claim = text(assessment?.claim).trim();
    const stance = assessment?.stance;
    return [{
      id: entry.id,
      title: text(entry.title),
      url: text(entry.url),
      published: text(entry.published),
      accessed: text(entry.accessed),
      eventDate: text(entry.eventDate),
      eventKind: entry.eventKind && Object.hasOwn(eventDateKinds, entry.eventKind) ? entry.eventKind : "",
      observation: text(entry.observation),
      relation: entry.relation && Object.hasOwn(evidenceRelations, entry.relation) ? entry.relation : "unknown",
      context: text(entry.context),
      assessment: claim ? {
        claim,
        stance: stance && Object.hasOwn(evidenceStances, stance) ? stance : "",
        reason: text(assessment?.reason),
      } : undefined,
    }];
  });
  const searches: TaskSearch[] = Array.isArray(value.searches)
    ? value.searches.flatMap((entry: Partial<TaskSearch> | null) => {
      if (typeof entry?.id !== "string") return [];
      return [{
        id: entry.id,
        source: text(entry.source),
        query: text(entry.query),
        searched: text(entry.searched),
        outcome: entry.outcome && Object.hasOwn(searchOutcomes, entry.outcome) ? entry.outcome : "",
        detail: text(entry.detail),
        includeInReport: entry.includeInReport === true,
      }];
    })
    : [];
  return {
    question: text(value.question),
    claim: text(value.claim),
    evidence,
    citations: value.citations.filter((id: unknown) => evidence.some(entry => entry.id === id)),
    searches,
    conclusion: text(value.conclusion),
    conclusionClaim: text(value.conclusionClaim ?? value.claim).trim(),
    followup: text(value.followup),
  };
}

function localDate() {
  const date = new Date();
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function createTaskEvidence(): Omit<TaskEvidence, "id"> {
  return { title: "", url: "", published: "", accessed: localDate(), eventDate: "", eventKind: "",
    observation: "", relation: "unknown", context: "" };
}

export function createTaskSearch(): Omit<TaskSearch, "id"> {
  return { source: "", query: "", searched: localDate(), outcome: "", detail: "", includeInReport: false };
}

function citableEvidence(evidence: TaskEvidence[]) {
  return evidence.flatMap((entry, index) => canCite(entry) ? [{ entry, number: index + 1 }] : []);
}

export function evidenceTimeline(evidence: TaskEvidence[]) {
  const entries = citableEvidence(evidence);
  if (!entries.some(({ entry }) => entry.published || entry.eventDate)) return [];
  return entries.sort((left, right) => {
    const a = left.entry.published;
    const b = right.entry.published;
    if (!a || !b) return Number(Boolean(b)) - Number(Boolean(a));
    return a.localeCompare(b);
  });
}

export function formatTaskReport(note: TaskNote, question: string, locale: Locale, practice: boolean) {
  if (needsConclusionReview(note)) throw new Error("Review the conclusion and citations against the current claim before exporting");
  const zh = locale === "zh-TW";
  const claim = note.claim.trim();
  const entries = citableEvidence(note.evidence);
  const citations = entries.flatMap(({ entry, number }) => note.citations.includes(entry.id)
    ? [`- [${number}] ${entry.title.trim()}`]
    : []);
  const records = entries.map(({ entry, number }) => {
    const assessment = assessmentForClaim(entry, claim);
    return [
      `### [${number}] ${entry.title.trim()}`,
      `- ${zh ? "來源" : "Source"} <${sourceUrl(entry.url)}>`,
      `- ${zh ? "發布日期" : "Published"} ${entry.published || (zh ? "未標示" : "Not listed")}`,
      `- ${zh ? "查閱日期" : "Accessed"} ${entry.accessed}`,
      `- ${zh ? "來源關係" : "Source relationship"} ${evidenceRelations[entry.relation][locale]}`,
      ...(assessment?.stance ? [`- ${zh ? "對主張的判讀" : "Assessment of the claim"} ${evidenceStances[assessment.stance][locale]}`] : []),
      "",
      entry.observation.trim(),
      ...(assessment?.stance && assessment.reason.trim() ? ["", `**${zh ? "判斷理由" : "Reasoning"}** ${assessment.reason.trim()}`] : []),
      ...(entry.context.trim() ? ["", entry.context.trim()] : []),
    ].join("\n");
  });
  const timeline = evidenceTimeline(note.evidence).map(({ entry, number }) => [
    `- [${number}] ${entry.title.trim()}`,
    `${zh ? "發布" : "Published"} ${entry.published || (zh ? "未標示" : "Not listed")}`,
    ...(entry.eventDate ? [`${eventDateLabel(entry.eventKind, locale)} ${entry.eventDate}`] : []),
    `${zh ? "查閱" : "Accessed"} ${entry.accessed}`,
  ].join(" · "));
  const searches = note.searches.filter(search => search.includeInReport).filter(canReportSearch).map(search => [
    `### ${search.searched} · ${search.source.trim()}`,
    `- ${zh ? "查詢" : "Query"} ${search.query.trim()}`,
    `- ${zh ? "結果" : "Outcome"} ${searchOutcomes[search.outcome][locale]}`,
    ...(search.detail.trim() ? ["", search.detail.trim()] : []),
  ].join("\n"));

  return [
    `# ${zh ? "查證報告" : "Research report"}`,
    ...(practice ? [zh ? "本報告含虛構練習資料。" : "This report includes fictional practice materials."] : []),
    `## ${zh ? "問題" : "Question"}\n\n${question}`,
    ...(claim ? [`## ${zh ? "待查主張" : "Claim tested"}\n\n${claim}`] : []),
    `## ${zh ? "結論" : "Conclusion"}\n\n${note.conclusion.trim()}`,
    `## ${zh ? "結論依據" : "Evidence cited"}\n\n${citations.join("\n")}`,
    `## ${zh ? "證據記錄" : "Evidence record"}\n\n${records.join("\n\n")}`,
    ...(timeline.length ? [`## ${zh ? "證據時間線" : "Evidence timeline"}\n\n${timeline.join("\n")}`] : []),
    ...(searches.length ? [`## ${zh ? "查詢紀錄" : "Search log"}\n\n${searches.join("\n\n")}`] : []),
    ...(note.followup.trim() ? [`## ${zh ? "待核實與下一步" : "Open questions and next steps"}\n\n${note.followup.trim()}`] : []),
  ].join("\n\n") + "\n";
}
