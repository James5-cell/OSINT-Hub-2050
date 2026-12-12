export const GA_ROLLUP_ID =
  process.env.NEXT_PUBLIC_GA_ROLLUP_ID || "G-NZ2V582QTN";

export const GA_PROJECT_ID =
  process.env.NEXT_PUBLIC_GA_PROJECT_ID ||
  process.env.NEXT_PUBLIC_GA_ID ||
  "G-EGTETEHBWV";

export const GA_PROJECT_NAME =
  process.env.NEXT_PUBLIC_GA_PROJECT_NAME || "osint_navigator";

export const GA_COGNITIVE_LAYER =
  process.env.NEXT_PUBLIC_GA_COGNITIVE_LAYER || "Signal";

export const UMAMI_WEBSITE_ID =
  process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID ||
  "01035b15-0c1a-42a0-8732-dd97bcea1c80";

export const UMAMI_SCRIPT_URL =
  process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL ||
  "https://pulse.postsoma-2050.website/pulse.js";

export const analyticsEnabled = process.env.NODE_ENV === "production" &&
  process.env.NEXT_PUBLIC_ANALYTICS_ENABLED !== "false";

export const CROSS_DOMAIN_LIST = [
  "postsoma-2050.website",
  "postsoma-2050.com",
  "www.205011.xyz",
  "205011.xyz",
  "www.205022.xyz",
  "205022.xyz",
  "www.205033.xyz",
  "205033.xyz",
  "www.205044.xyz",
  "205044.xyz",
  "www.205055.xyz",
  "205055.xyz",
  "www.205077.xyz",
  "205077.xyz",
  "quantbrews.win",
  "recipelab.cc",
  "www.readselah.org",
  "readselah.org",
  "prayselah.org",
  "postsomabooks.qzz.io",
];
