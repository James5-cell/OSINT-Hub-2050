import LearnContent from "@/components/LearnContent";
import { staticPageMetadata } from "@/lib/seo";
export const metadata = staticPageMetadata("/learn");

export default function LearnPage() {
  return <LearnContent />;
}
