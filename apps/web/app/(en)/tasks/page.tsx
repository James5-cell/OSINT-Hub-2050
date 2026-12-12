import ResearchTasks from "@/components/ResearchTasks";
import database from "@/data/generated/resource-database.json";
import tasks from "@/data/search/tasks.json";
import { staticPageMetadata } from "@/lib/seo";
export const metadata = staticPageMetadata("/tasks");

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
