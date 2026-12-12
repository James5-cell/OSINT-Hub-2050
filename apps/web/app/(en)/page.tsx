import HomeClient from "@/components/HomeClient";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("/");

export default function HomePage() {
  return <HomeClient />;
}
