import ResourceFinder from "@/components/ResourceFinder";
import { buildPageMetadata } from "@/lib/seo";
export const metadata = buildPageMetadata({
  title: "Resource directory",
  path: "/directory",
  description:
    "Browse public-source research tools and websites, with access, difficulty and usage guidance.",
});
export default function DirectoryPage() {
  return <ResourceFinder directory />;
}
