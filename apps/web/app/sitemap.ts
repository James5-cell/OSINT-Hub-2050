import type { MetadataRoute } from "next";
import { LOCALES } from "@/lib/i18n";
import { languageUrls, pageUrl } from "@/lib/seo";
import { staticPaths } from "@/lib/routes";
import { WORKFLOWS } from "@/lib/workflows";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...staticPaths, ...WORKFLOWS.map(({ id }) => `/workflows/${id}`)];
  return paths.flatMap((path) => LOCALES.map(locale => ({
    url: pageUrl(path, locale),
    alternates: { languages: languageUrls(path) },
  })));
}
