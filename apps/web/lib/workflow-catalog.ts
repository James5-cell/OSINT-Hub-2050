import rawDatabase from "@/data/generated/resource-database.json";
import type { Locale } from "./i18n";
import { getWorkflows, type WorkflowDef } from "./workflows";

const urls = new Map(rawDatabase.resources.map(tool => [tool.name.toLowerCase(), tool.url]));

export function getWorkflowSummaries(locale: Locale) {
  return getWorkflows(locale).map(workflow => ({
    id: workflow.id,
    title: workflow.title,
    subtitle: workflow.subtitle,
    summary: workflow.summary,
    difficulty: workflow.difficulty,
    estimated_time: workflow.estimated_time,
    risk_level: workflow.risk_level,
    stepCount: workflow.steps.length,
    badges: workflow.ethical_checkpoint.badges,
    tools: workflow.recommended_tools.slice(0, 4).map(name => ({
      name,
      indexed: urls.has(name.toLowerCase()),
    })),
    toolCount: workflow.recommended_tools.length,
  }));
}

export type WorkflowSummary = ReturnType<typeof getWorkflowSummaries>[number];

export function getWorkflowToolUrls(workflows: WorkflowDef[]): Record<string, string> {
  const names = workflows.flatMap(workflow => [
    ...workflow.related_tools,
    ...workflow.steps.flatMap(step => step.tools),
  ]);
  const links: Record<string, string> = {};
  for (const name of names) {
    const url = urls.get(name.toLowerCase());
    if (url) links[name] = url;
  }
  return links;
}
