import ResourceFinder from "@/components/ResourceFinder";
import { staticPageMetadata } from "@/lib/seo";
import { findResources } from "@/lib/resource-search";
export const metadata = staticPageMetadata("/directory");

export default function DirectoryPage() {
  const { results } = findResources("");
  return <ResourceFinder initial={{ items: results.slice(0, 12), count: results.length }} />;
}
