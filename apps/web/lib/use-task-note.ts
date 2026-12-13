import { useEffect, useRef, useState } from "react";
import { readLocalDraft, writeLocalDraft } from "./local-draft";
import { emptyTaskNote, parseTaskNote, type TaskNote } from "./task-notes";

type Edit = (note: TaskNote) => TaskNote;
type NoteState = { note: TaskNote; persistence: "loading" | "ready" | "saving" | "saved" | "failed"; recovery: string[] };

export function useTaskNote(taskId: string) {
  const key = `osint-hub-task-note-v1-${taskId}`;
  const [state, setState] = useState<NoteState>({ note: emptyTaskNote, persistence: "loading", recovery: [] });
  const pending = useRef<Edit[]>([]);
  const ready = state.persistence !== "loading";

  useEffect(() => {
    function load() {
      try {
        const draft = readLocalDraft(key, emptyTaskNote, parseTaskNote);
        const note = pending.current.reduce((current, edit) => edit(current), draft.data);
        const hasPendingEdits = pending.current.length > 0;
        setState(current => ({
          note,
          recovery: draft.recovery,
          persistence: hasPendingEdits ? current.persistence : draft.loaded ? "saved" : "ready",
        }));
      } catch {
        setState(current => ({ ...current, persistence: "failed" }));
      }
    }
    function sync(event: StorageEvent) {
      if (event.key === key || event.key === `${key}:recovery` || event.key === null) load();
    }
    load();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [key]);

  function change(edit: Edit) {
    if (!ready) return;
    pending.current.push(edit);
    setState(current => ({ ...current, note: edit(current.note), persistence: "saving" }));

    function save() {
      if (!pending.current.length) return;
      try {
        const draft = readLocalDraft(key, emptyTaskNote, parseTaskNote);
        const note = pending.current.reduce((current, operation) => operation(current), draft.data);
        writeLocalDraft(key, note, draft);
        pending.current = [];
        setState({ note, persistence: "saved", recovery: draft.recovery });
      } catch {
        setState(current => ({ ...current, persistence: "failed" }));
      }
    }
    if (navigator.locks) void navigator.locks.request(key, save).catch(save);
    else save();
  }

  return { ...state, ready, change };
}
