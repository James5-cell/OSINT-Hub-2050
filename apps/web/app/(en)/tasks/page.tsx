import ResearchTasks, { type TaskSource } from "@/components/ResearchTasks";
import database from "@/data/generated/resource-database.json";
import { staticPageMetadata } from "@/lib/seo";
export const metadata = staticPageMetadata("/tasks");

export default function TasksPage() {
  const sources: Record<string, TaskSource> = Object.fromEntries(database.resources.map(resource => [resource.id, {
    name: resource.name,
    url: resource.url,
    regions: resource.capability?.regions.length ? resource.capability.regions : resource.guide?.regions ?? [],
    output: resource.capability?.output,
  }]));
  return <ResearchTasks sources={sources} />;
}
