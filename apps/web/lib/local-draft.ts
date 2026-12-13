type LocalDraft<T> = {
  data: T;
  loaded: boolean;
  recovery: string[];
  needsBackup: boolean;
};

function readRecovery(key: string) {
  const raw = localStorage.getItem(`${key}:recovery`);
  if (raw === null) return [];
  try {
    const values: unknown = JSON.parse(raw);
    if (Array.isArray(values) && values.every((value): value is string => typeof value === "string")) return values;
  } catch { /* Preserve an older recovery copy verbatim. */ }
  return [raw];
}

export function readLocalDraft<T>(key: string, fallback: T, parse: (raw: string) => T): LocalDraft<T> {
  const raw = localStorage.getItem(key);
  const recovery = readRecovery(key);
  if (raw === null) return { data: fallback, loaded: false, recovery, needsBackup: false };
  try {
    return { data: parse(raw), loaded: true, recovery, needsBackup: false };
  } catch {
    const needsBackup = !recovery.includes(raw);
    return { data: fallback, loaded: false, recovery: needsBackup ? [...recovery, raw] : recovery, needsBackup };
  }
}

export function writeLocalDraft<T>(key: string, data: T, previous: LocalDraft<T>) {
  if (previous.needsBackup) localStorage.setItem(`${key}:recovery`, JSON.stringify(previous.recovery));
  localStorage.setItem(key, JSON.stringify(data));
}
