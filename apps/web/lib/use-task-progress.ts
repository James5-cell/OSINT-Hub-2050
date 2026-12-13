import { useEffect, useState } from "react";

type Progress = { steps: number[]; answer?: number };
type Snapshot = { key: string; progress: Progress; saved: boolean };

const empty: Progress = { steps: [] };
const legacyStages = [[0], [1, 2], [3, 4], [5]];

function readProgress(key: string, legacyKey: string, stepCount: number, choiceCount: number): Progress {
  const current = localStorage.getItem(key);
  const raw = current ?? localStorage.getItem(legacyKey);
  if (!raw) return empty;
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data?.steps)) return empty;
    const storedSteps = data.steps.filter((step: unknown): step is number =>
      typeof step === "number" && Number.isInteger(step) && step >= 0 && step < stepCount);
    const steps = current === null
      ? storedSteps.flatMap((step: number) => legacyStages[step] ?? [])
      : storedSteps;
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
  const key = `osint-hub-task-v2-${taskId}`;
  const legacyKey = `osint-hub-task-v1-${taskId}`;
  const [state, setState] = useState<Snapshot | null>(null);
  const ready = state?.key === key;
  const progress = ready ? state.progress : empty;

  useEffect(() => {
    function load() {
      try {
        setState({ key, progress: readProgress(key, legacyKey, stepCount, choiceCount), saved: true });
      } catch {
        setState({ key, progress: empty, saved: false });
      }
    }
    function sync(event: StorageEvent) {
      if (event.key === key || event.key === legacyKey || event.key === null) load();
    }
    load();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [key, legacyKey, stepCount, choiceCount]);

  function update(change: (current: Progress) => Progress) {
    if (!ready) return;
    let next = change(progress);
    try {
      if (state.saved) next = change(readProgress(key, legacyKey, stepCount, choiceCount));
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
