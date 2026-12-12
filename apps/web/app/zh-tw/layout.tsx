import SiteDocument from "@/components/SiteDocument";
import { siteMetadata } from "@/lib/seo";
import "../globals.css";

export const metadata = siteMetadata("zh-TW");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteDocument locale="zh-TW">{children}</SiteDocument>;
}
