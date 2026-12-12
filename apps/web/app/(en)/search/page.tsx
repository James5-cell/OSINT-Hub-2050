import ResourceFinder from "@/components/ResourceFinder";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("/search");

export default function SearchPage() {
  return <ResourceFinder />;
}
