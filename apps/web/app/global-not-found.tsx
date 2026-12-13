import "./globals.css";
import SiteDocument from "@/components/SiteDocument";
import NotFoundContent from "@/components/NotFoundContent";

export const metadata = { title: "Page not found — OSINT Hub", robots: { index: false, follow: false } };

export default function GlobalNotFound() {
  return <SiteDocument locale="en" localizeFallback><NotFoundContent fallback /></SiteDocument>;
}
