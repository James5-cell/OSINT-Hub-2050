import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { validateLocalData } from "./lib/validate-local-data.mjs";
import { normalize } from "../apps/web/lib/resource-search/core.mjs";
const root = new URL("../apps/web/", import.meta.url);
const read = async (path) =>
  JSON.parse(await readFile(new URL(path, root), "utf8"));
const [tools, intents, goals, guides, capabilities, tasks] = await Promise.all(
  [
    "data/tools.json",
    "data/search/intents.json",
    "data/search/goals.json",
    "data/search/guides.json",
    "data/search/capabilities.json",
    "data/search/tasks.json",
  ].map(read),
);
const { eligible, guideMap, capabilityMap } = validateLocalData({ tools, intents, goals, guides, capabilities, tasks });
const resources = tools
  .filter(tool => eligible.has(tool.id))
  .map((t) => ({
    ...t,
    ...(capabilityMap.has(t.id) ? { capability: capabilityMap.get(t.id) } : {}),
    ...(guideMap.has(t.id) ? { guide: guideMap.get(t.id) } : {}),
  }));
const entries = Object.fromEntries(
  resources.map((t) => [
    t.id,
    {
      name: normalize(t.name),
      text: normalize(
        [
          t.name,
          t.id,
          t.description_en,
          t.description_zh_tw,
          t.raw_description,
          ...(t.tags ?? []),
          ...(t.capability?.accepted_inputs ?? []),
          t.capability?.output.en,
          t.capability?.output["zh-TW"],
          ...(t.target_types ?? []),
          ...(t.use_cases ?? []),
          ...(t.use_cases_zh_tw ?? []),
        ]
          .filter(Boolean)
          .join(" "),
      ),
    },
  ]),
);
const maintenanceReport = {
  counts: { resources: resources.length, guides: guides.length, tasks: tasks.length, documentedSources: guides.filter(g => g.source_status === "documented").length },
  needsUsageGuide: resources.filter(r => !r.guide).map(r => r.id),
  unknownRegionCoverage: resources.filter(r => !r.capability.regions.length && !r.guide?.regions.length).map(r => r.id),
  awaitingReview: resources.filter(r => r.review?.status !== "manually_reviewed" && r.guide?.source_status !== "documented").map(r => r.id),
  note: "Local metadata validation only. Documentation checks are not live availability or complete coverage audits.",
};
await mkdir(new URL("data/generated/", root), { recursive: true });
for (const [name, value] of [
  ["maintenance-report", maintenanceReport],
  ["resource-database", { version: 2, resources, intents, goals }],
  ["search-index", { version: 2, entries }],
]) {
  const target = new URL(`data/generated/${name}.json`, root);
  await writeFile(target, JSON.stringify(value, null, 2) + "\n");
  console.log(`Generated ${fileURLToPath(target)}`);
}
// Keep public reference text aligned with the current catalogue, instead of
// maintaining another historical list of tools and claims.
const safeText = value => String(value ?? "").replace(/\r?\n/g, " ");
const feed = [
  "# OSINT Hub — Current resource reference",
  "Generated from the local curated resource database. Recommendations are external sources and methods, not findings about a subject.",
  "Use /learn for verification basics, /tasks for practical exercises and /workflows for detailed bilingual methods.",
  ...resources.map(r => [
    `### ${safeText(r.name)}`,
    `URL: ${r.url}`,
    `Inputs: ${r.capability.accepted_inputs.join(", ")}`,
    `Coverage: ${r.capability.regions.join(", ") || "Unknown"}`,
    safeText(r.capability.output.en),
    safeText(r.guide?.limitations.en ?? "Check original source requirements; candidate matches need corroboration."),
    `Review: ${r.review?.status === "manually_reviewed" ? "Manually reviewed" : "Pending human review"}`,
    r.guide?.source_status === "documented"
      ? `Source documentation checked ${r.guide.source_checked_at}: ${r.guide.source_url}`
      : "Source documentation: No check recorded",
    r.ethical_flag ? `Usage caution: ${safeText(r.ethics_note)}` : null,
  ].filter(Boolean).join("\n")),
].join("\n\n") + "\n";
await writeFile(new URL("public/llms-full.txt", root), feed);
console.log(
  `${resources.length} searchable resources; ${guides.length} guides; ${intents.length} intents.`,
);
