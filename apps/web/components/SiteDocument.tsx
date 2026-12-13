import SiteHeader from "@/components/SiteHeader";
import OsintMascot from "@/components/mascot/Mascot";
import SiteFooter from "@/components/SiteFooter";
import { LocaleProvider } from "@/lib/locale-context";
import { ThemeProvider } from "@/lib/theme-context";
import { THEME_INIT_SCRIPT } from "@/lib/theme-init";
import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE_URL, pageUrl, siteDescription } from "@/lib/seo";
import type { Locale } from "@/lib/i18n";
import JsonLd from "@/components/JsonLd";
import PostSomaAnalytics from "@/components/analytics/PostSomaAnalytics";

const FALLBACK_LANGUAGE_SCRIPT = `if (location.pathname.split('/')[1] === 'zh-tw') document.documentElement.lang = 'zh-TW';`;

export default function SiteDocument({ locale, children, localizeFallback }: {
  locale: Locale;
  children: React.ReactNode;
  localizeFallback?: boolean;
}) {
  const schema = [
    {
      "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE_URL}/#website`,
      url: pageUrl("/", locale), name: SITE_NAME, description: siteDescription(locale),
      inLanguage: ["en", "zh-TW"],
      potentialAction: {
        "@type": "SearchAction", target: `${pageUrl("/search", locale)}?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org", "@type": "Organization", "@id": `${SITE_URL}/#organization`,
      url: SITE_URL, name: SITE_NAME, logo: `${SITE_URL}/icon-512x512.png`,
      sameAs: ["https://github.com/James5-cell/OSINT-Hub-2050", "https://postsoma-2050.website"],
    },
    {
      "@context": "https://schema.org", "@type": "SoftwareApplication", "@id": `${SITE_URL}/#app`,
      url: pageUrl("/", locale), name: SITE_NAME, description: siteDescription(locale),
      applicationCategory: "UtilitiesApplication", operatingSystem: "Web", inLanguage: ["en", "zh-TW"],
      isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": `${SITE_URL}/#organization` }, screenshot: DEFAULT_OG_IMAGE_URL,
    },
  ];

  return (
    <html lang={locale} suppressHydrationWarning>
      {/* eslint-disable-next-line @next/next/no-head-element -- Shared root document head for the pre-paint theme and text alternates. */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        {localizeFallback && <script dangerouslySetInnerHTML={{ __html: FALLBACK_LANGUAGE_SCRIPT }} />}
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs.txt" />
        <link rel="alternate" type="text/plain" href="/llms-full.txt" title="LLMs Full Reference" />
        <link rel="sitemap" type="application/xml" href="/sitemap.xml" />
        <JsonLd data={schema} />
      </head>
      <body className="flex flex-col min-h-screen">
        <ThemeProvider>
          <LocaleProvider locale={locale} localizeFallback={localizeFallback}>
            <SiteHeader />
            <div id="main-content" tabIndex={-1} className="flex flex-col flex-1">{children}</div>
            <SiteFooter />
            <OsintMascot />
            <PostSomaAnalytics />
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
