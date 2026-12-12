"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  CROSS_DOMAIN_LIST,
  GA_COGNITIVE_LAYER,
  GA_PROJECT_ID,
  GA_PROJECT_NAME,
  GA_ROLLUP_ID,
  UMAMI_SCRIPT_URL,
  UMAMI_WEBSITE_ID,
  analyticsEnabled,
} from "@/lib/config/analytics";
import { protectSearchLocation } from "@/lib/search-query";

interface UmamiPayload {
  url: string;
  referrer: string;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    umami?: { track: (customize: (payload: UmamiPayload) => UmamiPayload) => void };
  }
}

const gaScriptId = "postsoma-ga4-gtag";
const umamiScriptId = "postsoma-umami-script";

function isLocalHostname(hostname: string) {
  return ["localhost", "127.0.0.1", "0.0.0.0", "[::1]"].includes(hostname) || hostname.endsWith(".local");
}

function isValidGaId(id: string) {
  return /^G-[A-Z0-9]+$/i.test(id) && !id.startsWith("G-XXXXXXXX");
}

function pageFields() {
  const url = protectSearchLocation();
  const referrer = document.referrer ? new URL(document.referrer) : null;
  return {
    page_path: url.pathname,
    page_location: url.origin + url.pathname,
    page_referrer: referrer && ["http:", "https:"].includes(referrer.protocol)
      ? referrer.origin + (referrer.origin === url.origin ? referrer.pathname : "/")
      : "",
  };
}

export default function PostSomaAnalytics() {
  const pathname = usePathname();
  const lastGaPath = useRef("");
  const lastUmamiPath = useRef("");

  useEffect(() => {
    if (!analyticsEnabled || isLocalHostname(window.location.hostname)) return;

    // External SDKs must only see the protected URL, including on first load.
    const page = pageFields();
    const gaIds = [...new Set([GA_ROLLUP_ID, GA_PROJECT_ID].filter(isValidGaId))];
    if (gaIds.length > 0 && !document.getElementById(gaScriptId)) {
      window.dataLayer ??= [];
      window.gtag ??= function gtag() {
        // The Google tag consumes its own arguments-array format.
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer?.push(arguments);
      };
      window.gtag("set", "linker", { domains: CROSS_DOMAIN_LIST });
      window.gtag("js", new Date());
      window.gtag("set", {
        ...page,
        project_name: GA_PROJECT_NAME,
        cognitive_layer: GA_COGNITIVE_LAYER,
      });
      for (const id of gaIds) window.gtag("config", id, { send_page_view: false });

      // The linker reads the landing URL before the client ID is available.
      const incomingLinker = new URLSearchParams(window.location.search).get("_gl");
      if (incomingLinker !== null) {
        window.gtag("get", gaIds[0], "client_id", (clientId: unknown) => {
          const url = new URL(window.location.href);
          if (!clientId || url.searchParams.get("_gl") !== incomingLinker) return;
          url.searchParams.delete("_gl");
          window.history.replaceState(null, "", url);
        });
      }

      const script = document.createElement("script");
      script.id = gaScriptId;
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaIds[0])}`;
      document.head.appendChild(script);
    }

    if (lastGaPath.current !== page.page_path && window.gtag) {
      lastGaPath.current = page.page_path;
      window.gtag("set", page);
      window.gtag("event", "page_view", { ...page, page_title: document.title });
    }

    if (!UMAMI_WEBSITE_ID || !UMAMI_SCRIPT_URL) return;
    function trackUmami() {
      if (!window.umami) return;
      const current = pageFields();
      if (lastUmamiPath.current === current.page_path) return;
      lastUmamiPath.current = current.page_path;
      window.umami.track((payload) => ({
        ...payload,
        url: current.page_path,
        referrer: current.page_referrer,
      }));
    }

    let script = document.getElementById(umamiScriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = umamiScriptId;
      script.defer = true;
      script.src = UMAMI_SCRIPT_URL;
      script.dataset.websiteId = UMAMI_WEBSITE_ID;
      script.dataset.autoTrack = "false";
      script.dataset.excludeSearch = "true";
      script.dataset.excludeHash = "true";
      document.head.appendChild(script);
    }
    script.addEventListener("load", trackUmami);
    trackUmami();
    return () => script.removeEventListener("load", trackUmami);
  }, [pathname]);

  return null;
}
