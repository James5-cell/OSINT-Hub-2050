const regions = new Set(["global", "us", "uk", "cn", "tw", "hk"]);
const targetTypes = new Set([
  "person", "organization", "domain", "ip", "email", "username", "phone", "image",
  "document", "geolocation", "cryptocurrency", "network", "social-media", "vehicle", "other",
]);
const kinds = new Set(["search", "database", "platform", "software", "directory", "method"]);
const stages = new Set(["discover", "collect", "verify", "analyze", "prepare"]);
const taskStages = [
  { en: "Define the question", "zh-TW": "限定問題" },
  { en: "Identify the sources", "zh-TW": "識別來源" },
  { en: "Collect material", "zh-TW": "收集資料" },
  { en: "Organise and verify", "zh-TW": "整理與核實" },
  { en: "Analyse the evidence", "zh-TW": "分析證據" },
  { en: "Present a bounded conclusion", "zh-TW": "交付結論" },
];
const present = value => typeof value === "string" && value.trim().length > 0;

function requireText(value, field) {
  if (!present(value)) throw new Error(`Missing ${field}`);
}

function bilingual(value, field) {
  for (const locale of ["en", "zh-TW"]) requireText(value?.[locale], `${field}/${locale}`);
}

function uniqueStrings(values, field, required = false) {
  if (!Array.isArray(values) || values.some(value => !present(value)) ||
      new Set(values).size !== values.length || (required && values.length === 0)) {
    throw new Error(`Invalid/duplicate ${field}`);
  }
}

function refs(values, allowed, field, required = false) {
  uniqueStrings(values, field, required);
  for (const value of values) {
    if (!allowed.has(value)) throw new Error(`Unknown ${field}: ${value}`);
  }
}

function byId(records, idField, label) {
  const ids = records.map(row => row[idField]);
  uniqueStrings(ids, `${label} ID`);
  return new Map(records.map(row => [row[idField], row]));
}

function url(value, allowed, field) {
  if (!URL.canParse(value) || !allowed.includes(new URL(value).protocol)) {
    throw new Error(`Invalid URL: ${field}`);
  }
}

function isEligible(tool) {
  return tool.is_active !== false && !tool.is_dead_link &&
    tool.review?.status !== "rejected" && tool.curation_status !== "rejected";
}

export function validateLocalData({ tools, intents, goals, guides, capabilities, tasks }) {
  const toolMap = byId(tools, "id", "tool");
  const intentMap = byId(intents, "id", "intent");
  const goalMap = byId(goals, "id", "goal");
  const guideMap = byId(guides, "tool_id", "guide");
  const capabilityMap = byId(capabilities, "tool_id", "capability");
  byId(tasks, "id", "task");
  const inputs = new Set([...intentMap.keys(), "preparation", "question", "query", "file_hash", "aircraft", "vessel", "radio_signal"]);
  const eligible = new Set(tools.filter(isEligible).map(tool => tool.id));

  for (const tool of tools) {
    requireText(tool.name, `${tool.id}/name`);
    url(tool.url, ["http:", "https:"], tool.id);
    if (tool.ethical_flag) requireText(tool.ethics_note, `${tool.id}/ethics_note`);
  }
  for (const row of [...intents, ...goals]) {
    bilingual(row.label, `${row.id}/label`);
    // Editorial labels and aliases can intentionally point to the same word.
    if (!Array.isArray(row.aliases) || !row.aliases.length || row.aliases.some(alias => !present(alias))) {
      throw new Error(`Invalid aliases: ${row.id}`);
    }
  }
  for (const intent of intents) {
    refs(intent.targets, targetTypes, "intent targets");
    refs(intent.goals, goalMap, "goal", true);
    bilingual(intent.hint, `${intent.id}/hint`);
    bilingual(intent.lesson, `${intent.id}/lesson`);
  }
  for (const capability of capabilities) {
    const id = capability.tool_id;
    if (!toolMap.has(id)) throw new Error(`Unknown capability tool: ${id}`);
    refs(capability.accepted_inputs, inputs, "input", true);
    refs(capability.intents, intentMap, "capability intent");
    refs(capability.goals, goalMap, "capability goal");
    refs(capability.regions, regions, "capability region");
    bilingual(capability.output, `${id}/output`);
    if (capability.coverage_note) bilingual(capability.coverage_note, `${id}/coverage_note`);
    if (!kinds.has(capability.kind) || !stages.has(capability.stage) || capability.verification !== "editorial") {
      throw new Error(`Invalid capability kind, stage or verification: ${id}`);
    }
  }
  for (const id of eligible) {
    if (!capabilityMap.has(id)) throw new Error(`Missing capability: ${id}`);
  }
  for (const guide of guides) {
    const id = guide.tool_id;
    if (!toolMap.has(id)) throw new Error(`Unknown guide tool: ${id}`);
    refs(guide.intents, intentMap, "guide intent");
    refs(guide.goals, goalMap, "guide goal");
    refs(guide.regions, regions, "guide region", true);
    for (const field of ["reason", "start", "limitations"]) bilingual(guide[field], `${id}/${field}`);
    if (guide.source_status !== undefined && guide.source_status !== "documented") {
      throw new Error(`Invalid source status: ${id}`);
    }
    if (guide.source_checked_at !== undefined || guide.source_status === "documented") {
      const iso = guide.source_checked_at;
      const date = new Date(iso);
      if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso) ||
          Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== iso) {
        throw new Error(`Invalid source date: ${id}`);
      }
    }
    if (guide.source_url !== undefined || guide.source_status === "documented") {
      url(guide.source_url, ["https:"], `${id}/source_url`);
    }
  }
  for (const task of tasks) {
    if (!intentMap.get(task.intent)?.goals.includes(task.goal)) throw new Error(`Invalid task goal: ${task.id}`);
    uniqueStrings(task.primary, `${task.id}/primary`, true);
    if (task.primary.includes(task.fallback)) throw new Error(`Missing alternative path: ${task.id}`);
    for (const id of [...task.primary, task.fallback]) {
      if (!eligible.has(id)) throw new Error(`Ineligible task source: ${task.id}/${id}`);
      if (!guideMap.has(id)) throw new Error(`Missing usage guide for task source: ${task.id}/${id}`);
    }
    for (const field of ["title", "inputs", "no_result"]) bilingual(task[field], `${task.id}/${field}`);
    if (!Array.isArray(task.steps) || task.steps.length !== taskStages.length) {
      throw new Error(`Invalid steps: ${task.id}`);
    }
    for (const [index, step] of task.steps.entries()) {
      bilingual(step.title, `${task.id}/step title`);
      bilingual(step.text, `${task.id}/step text`);
      for (const locale of ["en", "zh-TW"]) {
        if (step.title[locale] !== taskStages[index][locale]) {
          throw new Error(`Invalid step title/order: ${task.id}/${index + 1}/${locale}`);
        }
      }
    }
    const exercise = task.exercise;
    if (!exercise) continue;
    bilingual(exercise.title, `${task.id}/exercise title`);
    bilingual(exercise.feedback, `${task.id}/feedback`);
    if (!Array.isArray(exercise.evidence) || !exercise.evidence.length ||
        !Array.isArray(exercise.choices) || exercise.choices.length < 2 || !Number.isInteger(exercise.correct) ||
        exercise.correct < 0 || exercise.correct >= exercise.choices.length) {
      throw new Error(`Invalid exercise answer: ${task.id}`);
    }
    for (const value of [...exercise.evidence, ...exercise.choices]) bilingual(value, `${task.id}/exercise`);
  }
  return { eligible, guideMap, capabilityMap };
}
