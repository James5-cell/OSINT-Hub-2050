import SiteDocument from "@/components/SiteDocument";
import { siteMetadata } from "@/lib/seo";
import "../globals.css";

export const metadata = siteMetadata("en");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteDocument locale="en">{children}</SiteDocument>;
}
