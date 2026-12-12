import AboutContent from "@/components/AboutContent";
import { staticPageMetadata } from "@/lib/seo";
export const metadata = staticPageMetadata("/about");

export default function AboutPage() {
  return <AboutContent />;
}
