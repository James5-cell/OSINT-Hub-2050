import { useEffect, useState } from "react";

type Progress = { steps: number[]; answer?: number };
type Snapshot = { key: string; progress: Progress; saved: boolean };

const empty: Progress = { steps: [] };

function readProgress(key: string, stepCount: number, choiceCount: number): Progress {
  const raw = localStorage.getItem(key);
  if (!raw) return empty;
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data?.steps)) return empty;
    const steps = data.steps.filter((step: unknown): step is number =>
      typeof step === "number" && Number.isInteger(step) && step >= 0 && step < stepCount);
    const answer = data.answer;
    return {
      steps: [...new Set<number>(steps)],
      answer: Number.isInteger(answer) && answer >= 0 && answer < choiceCount ? answer : undefined,
    };
  } catch {
    return empty;
  }
}

export function useTaskProgress(taskId: string, stepCount: number, choiceCount: number) {
  const key = `osint-hub-task-v1-${taskId}`;
  const [state, setState] = useState<Snapshot | null>(null);
  const ready = state?.key === key;
  const progress = ready ? state.progress : empty;

  useEffect(() => {
    function load() {
      try {
        setState({ key, progress: readProgress(key, stepCount, choiceCount), saved: true });
      } catch {
        setState({ key, progress: empty, saved: false });
      }
    }
    function sync(event: StorageEvent) {
      if (event.key === key || event.key === null) load();
    }
    load();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [key, stepCount, choiceCount]);

  function update(change: (current: Progress) => Progress) {
    if (!ready) return;
    let next = change(progress);
    try {
      if (state.saved) next = change(readProgress(key, stepCount, choiceCount));
      localStorage.setItem(key, JSON.stringify(next));
      setState({ key, progress: next, saved: true });
    } catch {
      setState({ key, progress: next, saved: false });
    }
  }

  return {
    progress, ready, saved: ready && state.saved,
    setStep(index: number, checked: boolean) {
      update(current => ({
        ...current,
        steps: checked ? [...new Set([...current.steps, index])] : current.steps.filter(step => step !== index),
      }));
    },
    setAnswer(answer: number) { update(current => ({ ...current, answer })); },
    reset() { update(() => empty); },
  };
}
