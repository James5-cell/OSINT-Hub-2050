"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { downloadText } from "@/lib/download-text";
import { readLocalDraft, writeLocalDraft } from "@/lib/local-draft";
import { useLocale } from "@/lib/locale-context";

const key="osint-evidence-note-v1";

const fields = [
  ["question", "查證問題", "Question"],
  ["source", "來源網址（每行一個）", "Source URLs (one per line)"],
  ["accessed", "查閱日期與時間", "Access date and time"],
  ["observation", "原文或觀察到的事實", "Quoted passage or observation"],
  ["limits", "限制、衝突與未知", "Limits, conflicts and unknowns"],
  ["conclusion", "目前結論及其證據", "Current conclusion and supporting evidence"],
  ["next", "下一步", "Next step"],
] as const;

type Field = (typeof fields)[number][0];
type Note = Record<Field, string>;
type FieldRecord = { value: string; alternate?: string };
type Draft = { note: Note; alternates: Partial<Note>; recovery: Record<string, string[]> };
const empty: Note = { question: "", source: "", accessed: "", observation: "", limits: "", conclusion: "", next: "" };

const fieldKey = (field: Field) => `${key}:field:${field}`;

function readLegacy() {
  const raw = localStorage.getItem(key);
  if (raw === null) return { data: null, unreadable: null };
  try {
    const data = JSON.parse(raw);
    if (data === null || typeof data !== "object" || Array.isArray(data)) throw new Error();
    return { data: data as Partial<Note>, unreadable: null };
  } catch {
    return { data: null, unreadable: raw };
  }
}

function readField(field: Field, legacy: Partial<Note> | null) {
  const value = legacy?.[field];
  const fallback: FieldRecord = { value: typeof value === "string" ? value : "" };
  return readLocalDraft(fieldKey(field), fallback, (raw) => {
    const saved = JSON.parse(raw) as Partial<FieldRecord> | null;
    if (typeof saved?.value !== "string") throw new Error("Invalid research note field");
    return { value: saved.value, alternate: typeof saved.alternate === "string" ? saved.alternate : undefined };
  });
}

function readDraft(): Draft {
  const { data, unreadable } = readLegacy();
  const note = { ...empty };
  const alternates: Partial<Note> = {};
  const recovery: Draft["recovery"] = unreadable === null ? {} : { legacy: [unreadable] };
  for (const [field] of fields) {
    const result = readField(field, data);
    note[field] = result.data.value;
    if (result.data.alternate !== undefined) alternates[field] = result.data.alternate;
    if (result.recovery.length) recovery[field] = result.recovery;
  }
  return { note, alternates, recovery };
}

export default function EvidenceNotebook() {
  const { locale } = useLocale();
  const zh = locale === "zh-TW";
  const [note, setNote] = useState(empty);
  const [alternates, setAlternates] = useState<Partial<Note>>({});
  const [recovery, setRecovery] = useState<Draft["recovery"]>({});
  const [ready, setReady] = useState(false);
  const [storageFailed, setStorageFailed] = useState(false);
  const [status, setStatus] = useState("");
  const current = useRef(empty);
  const writing = useRef(new Map<Field, number>());
  const unsaved = useRef(new Set<Field>());
  const revision = useRef(0);

  const sync = useCallback(() => {
    try {
      const draft = readDraft();
      for (const [field] of fields) {
        if (writing.current.has(field) || unsaved.current.has(field)) {
          draft.note[field] = current.current[field];
        }
      }
      current.current = draft.note;
      setNote(draft.note);
      setAlternates(draft.alternates);
      setRecovery(draft.recovery);
      setStorageFailed(unsaved.current.size > 0);
    } catch {
      setStorageFailed(true);
    }
  }, []);

  useEffect(() => {
    sync();
    setReady(true);
    function onStorage(event: StorageEvent) {
      if (event.key === null || event.key === key || event.key.startsWith(`${key}:field:`)) sync();
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [sync]);

  function edit(field: Field, value: string, swap = false) {
    const expected = current.current[field];
    const id = ++revision.current;
    writing.current.set(field, id);
    current.current = { ...current.current, [field]: value };
    setNote(current.current);

    function save() {
      const draft = readField(field, readLegacy().data);
      const stored = draft.data;
      const differs = stored.value !== expected && stored.value !== value;
      // Independent fields never replace one another. Keep an alternate when a
      // different tab has saved the same field since it was displayed here.
      const alternate = swap || differs ? stored.value : stored.alternate;
      writeLocalDraft(fieldKey(field), { value, alternate }, draft);
    }

    async function persist() {
      try {
        if (navigator.locks) await navigator.locks.request(fieldKey(field), save);
        else save();
        unsaved.current.delete(field);
      } catch {
        unsaved.current.add(field);
      } finally {
        if (writing.current.get(field) === id) writing.current.delete(field);
        sync();
      }
    }
    void persist();
  }

  const content = `# ${zh ? "查證記錄" : "OSINT research note"}\n\n` + fields
    .map(([id, chinese, english]) => `## ${zh ? chinese : english}\n${note[id] || "—"}`).join("\n\n");

  return (
    <section className="resource-example mt-8" id="research-note" data-learning-group>
      <h2 className="text-2xl">{zh ? "留下一份可以複查的記錄" : "Keep a note others can check"}</h2>
      <p className="resource-muted mt-3">
        {zh ? "草稿儲存在這個瀏覽器。可匯出 Markdown，保留來源、觀察與未知。" : "Drafts save in this browser. Export Markdown to keep sources, observations and unknowns together."}
      </p>
      {Object.keys(recovery).length > 0 && (
        <div className="resource-feedback mt-4">
          <p role="status">{zh ? "部分草稿欄位需要復原。可下載原始資料並繼續編輯。" : "Some draft fields need recovery. Download the original data and continue editing."}</p>
          <button className="resource-text-link" onClick={() =>
            downloadText(JSON.stringify(recovery, null, 2), "osint-research-note-recovery.json", "application/json;charset=utf-8")}>
            {zh ? "下載復原資料" : "Download recovery data"}
          </button>
        </div>
      )}
      <details data-learning-detail className="mt-4">
        <summary>{zh ? "打開查證記錄" : "Open research note"}</summary>
        <div className="resource-form-grid mt-4">
          {fields.map(([id, chinese, english]) => (
            <div key={id}>
              <label htmlFor={`note-${id}`}>{zh ? chinese : english}</label>
              <textarea id={`note-${id}`} name={id} autoComplete="off" rows={id === "conclusion" || id === "observation" ? 4 : 2}
                value={note[id]} disabled={!ready} onChange={(event) => edit(id, event.target.value)} />
              {alternates[id] !== undefined && alternates[id] !== note[id] && (
                <details className="resource-note-alternate">
                  <summary>{zh ? "查看另一個分頁的版本" : "View the version from another tab"}</summary>
                  <p className="resource-muted">{alternates[id] || "—"}</p>
                  <button className="resource-text-link" onClick={() => edit(id, alternates[id] ?? "", true)}>
                    {zh ? "使用這個版本" : "Use this version"}
                  </button>
                </details>
              )}
            </div>
          ))}
        </div>
        <div className="resource-chips mt-4">
          <button className="resource-primary" onClick={() => {
            downloadText(content, "osint-research-note.md", "text/markdown;charset=utf-8");
            setStatus(zh ? "已匯出 Markdown 記錄" : "Markdown note exported");
          }}>{zh ? "匯出記錄" : "Export note"}</button>
          <button className="resource-secondary" onClick={async () => {
            try {
              await navigator.clipboard.writeText(content);
              setStatus(zh ? "已複製記錄" : "Note copied");
            } catch {
              setStatus(zh ? "複製失敗，請使用匯出" : "Copy failed. Export the note instead.");
            }
          }}>{zh ? "複製記錄" : "Copy note"}</button>
        </div>
      </details>
      <p role="status" className="resource-small mt-3">
        {storageFailed ? (zh ? "本機儲存無法使用，請匯出記錄以保留本次編輯。" : "Local storage is unavailable. Export the note to keep your changes.") : status}
      </p>
    </section>
  );
}
