import ResearchTasks from "@/components/ResearchTasks";
import database from "@/data/generated/resource-database.json";
import tasks from "@/data/search/tasks.json";
import { buildPageMetadata } from "@/lib/seo";
export const metadata=buildPageMetadata({title:"Practical research tasks",path:"/tasks",description:"Work through everyday public-information questions with sources, fallback paths, evidence exercises and a research note."});

export default function TasksPage() {
  const ids = new Set(tasks.flatMap(task => [...task.primary, task.fallback]));
  const sources = Object.fromEntries(database.resources
    .filter(resource => ids.has(resource.id))
    .map(resource => [resource.id, {
      name: resource.name,
      url: resource.url,
      regions: resource.guide?.regions ?? [],
    }]));
  return <ResearchTasks sources={sources} />;
}
