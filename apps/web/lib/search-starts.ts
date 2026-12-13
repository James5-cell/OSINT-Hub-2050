export const searchStarts = [
  {
    intent: "person",
    goal: "professional",
    label: { en: "Find a person", "zh-TW": "查人" },
    title: { en: "Find public professional information", "zh-TW": "查公開職業資料" },
    input: { en: "Name and employer or role", "zh-TW": "姓名，可加上機構或職稱" },
    start: {
      en: "Search the name with an organisation, role or public event. Start with the organisation’s staff page, programme or author biography.",
      "zh-TW": "用姓名加上已知機構、職稱或公開活動搜尋。先看機構自己發布的人員頁、議程或作者簡介。",
    },
    check: {
      en: "Compare the name, role and date on the source page. For a current role, look for an up-to-date staff page or appointment notice.",
      "zh-TW": "在來源頁核對姓名、職稱與日期。查現職時，再看現行人員頁或近期任免公告。",
    },
    references: ["googleSearch", "degarmoExperts"],
    concept: {
      id: "digital-footprint",
      label: { en: "See a public-role example", "zh-TW": "看姓名與機構的查找示範" },
    },
  },
  {
    intent: "company",
    goal: "registration",
    label: { en: "Find a company", "zh-TW": "查公司" },
    title: { en: "Look up a company registration", "zh-TW": "查公司登記" },
    input: { en: "Company name or registration number", "zh-TW": "公司名稱或登記編號" },
    start: {
      en: "Use the register where the company is registered. Enter the legal name or registration number. If you have a brand name, look for the legal name in the company’s own disclosures or website terms.",
      "zh-TW": "到登記地的公司登記庫輸入法定名稱或登記編號。手上只有品牌名時，先從公司的公開揭露資料或網站條款找法定名稱。",
    },
    check: {
      en: "Match the full legal name and number, then read the status on that record. Use the filing history for documents covering a particular period.",
      "zh-TW": "先核對完整的法定名稱與編號，再讀同一筆紀錄的登記狀態。要查特定期間的文件，再進申報紀錄。",
    },
    references: ["companiesHouse", "ukCompanyDisclosures"],
    concept: {
      id: "company-records",
      label: { en: "See a company register example", "zh-TW": "看公司登記與申報示範" },
    },
  },
] as const;

export function searchStartHref({ intent, goal }: (typeof searchStarts)[number]) {
  return `/search?intent=${intent}&goal=${goal}`;
}

const learningAnchors: Record<string, string> = {
  "document:metadata": "file-metadata",
  person: "digital-footprint",
  username: "digital-footprint",
  company: "company-records",
  document: "find-documents",
  image: "find-media-source",
  video: "find-media-source",
  location: "public-map",
  news: "check-claim",
  academic: "search-sources",
};

export function searchLearningAnchor(intent: string, goal: string | null) {
  if (intent === "website") return !goal || goal === "history" ? "website-history" : undefined;
  return learningAnchors[`${intent}:${goal}`] ?? learningAnchors[intent];
}
