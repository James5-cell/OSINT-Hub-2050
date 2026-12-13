import type { LocalText } from "./resource-search/types";

export type LearningReference = { label: LocalText; href?: string };

const bookTitles = {
  hassan: "Hassan & Hijazi, Open Source Intelligence Methods and Tools",
  botwright: "Rob Botwright, OSINT 101 Handbook",
  degarmo: "Alexandre DeGarmo, The OSINT Codebook",
};

function bookReference(book: keyof typeof bookTitles, en: string, zh: string): LearningReference {
  return { label: { en: `${bookTitles[book]} · ${en}`, "zh-TW": `${bookTitles[book]} · ${zh}` } };
}

export const learningReferences = {
  hassanBasics: bookReference("hassan", "ch. 1, printed pp. 2–5", "第 1 章，書內第 2–5 頁"),
  hassanDatabases: bookReference("hassan", "ch. 3, printed pp. 96–100", "第 3 章，書內第 96–100 頁"),
  hassanSearch: bookReference("hassan", "ch. 4, printed p. 129", "第 4 章，書內第 129 頁"),
  hassanArchive: bookReference("hassan", "ch. 4, printed pp. 158–159", "第 4 章，書內第 158–159 頁"),
  hassanRecords: bookReference("hassan", "ch. 6, printed pp. 261–264", "第 6 章，書內第 261–264 頁"),
  hassanMaps: bookReference("hassan", "ch. 7, printed pp. 285–289", "第 7 章，書內第 285–289 頁"),
  hassanProcess: bookReference("hassan", "ch. 9, printed p. 343", "第 9 章，書內第 343 頁"),
  botwrightFootprints: bookReference("botwright", "book 3, ch. 1, PDF pp. 226–231", "第 3 冊第 1 章，PDF 第 226–231 頁"),
  botwrightNotes: bookReference("botwright", "book 3, ch. 2, PDF pp. 232–235", "第 3 冊第 2 章，PDF 第 232–235 頁"),
  botwrightFiles: bookReference("botwright", "book 3, ch. 5, PDF pp. 252–255", "第 3 冊第 5 章，PDF 第 252–255 頁"),
  degarmoExperts: bookReference("degarmo", "§6.5, PDF pp. 119–122", "第 6.5 節，PDF 第 119–122 頁"),
  degarmoImages: bookReference("degarmo", "§7.2, PDF pp. 129–131", "第 7.2 節，PDF 第 129–131 頁"),
  degarmoVideo: bookReference("degarmo", "§§7.3 and 7.5, PDF pp. 132–135 and 140–143", "第 7.3、7.5 節，PDF 第 132–135、140–143 頁"),
  degarmoTimestamps: bookReference("degarmo", "§9.3, PDF pp. 174–177", "第 9.3 節，PDF 第 174–177 頁"),
  degarmoQueries: bookReference("degarmo", "§10.3, PDF pp. 194–196", "第 10.3 節，PDF 第 194–196 頁"),
  degarmoSources: bookReference("degarmo", "§10.5, PDF pp. 200–202", "第 10.5 節，PDF 第 200–202 頁"),
  degarmoCompanies: bookReference("degarmo", "§§14.1–14.3, PDF pp. 262–272", "第 14.1–14.3 節，PDF 第 262–272 頁"),
  googleSearch: {
    label: { en: "Google Search Help · Refine searches", "zh-TW": "Google 搜尋說明 · 調整搜尋條件" },
    href: "https://support.google.com/websearch/answer/2466433",
  },
  googleOperators: {
    label: { en: "Google Search Central · Search operators", "zh-TW": "Google 搜尋中心 · 搜尋運算子" },
    href: "https://developers.google.com/search/docs/monitor-debug/search-operators",
  },
  googleSite: {
    label: { en: "Google Search Central · What site: covers", "zh-TW": "Google 搜尋中心 · site: 的涵蓋範圍" },
    href: "https://developers.google.com/search/docs/monitor-debug/search-operators/all-search-site",
  },
  googleLens: {
    label: { en: "Google Lens · Search with an image on desktop", "zh-TW": "Google Lens · 在電腦上以圖搜尋" },
    href: "https://support.google.com/websearch/answer/1325808?co=GENIE.Platform%3DDesktop&hl=en",
  },
  wayback: {
    label: { en: "Internet Archive · Using the Wayback Machine", "zh-TW": "Internet Archive · Wayback Machine 使用說明" },
    href: "https://help.archive.org/help/using-the-wayback-machine/",
  },
  nasaArchive1999: {
    label: { en: "Wayback Machine · NASA home page, 9 November 1999", "zh-TW": "Wayback Machine · NASA 首頁，1999 年 11 月 9 日存檔" },
    href: "https://web.archive.org/web/19991109105105/http://www.nasa.gov:80/",
  },
  nasaArchive2001: {
    label: { en: "Wayback Machine · NASA home page, 7 January 2001", "zh-TW": "Wayback Machine · NASA 首頁，2001 年 1 月 7 日存檔" },
    href: "https://web.archive.org/web/20010107172600/http://www.nasa.gov:80/",
  },
  locReportIndex: {
    label: { en: "Library of Congress · Annual reports index", "zh-TW": "美國國會圖書館 · 年報索引" },
    href: "https://www.loc.gov/about/reports-and-budgets/annual-reports/",
  },
  locReport: {
    label: { en: "Library of Congress · FY2021 annual report, cover", "zh-TW": "美國國會圖書館 · 2021 財政年度年報封面" },
    href: "https://www.loc.gov/static/portals/about/reports-and-budgets/documents/annual-reports/fy2021.pdf#page=1",
  },
  locHistory: {
    label: { en: "Library of Congress · Timeline for the building opening", "zh-TW": "美國國會圖書館 · 新館舍開放的年表條目" },
    href: "https://www.loc.gov/about/history-of-the-library/timeline/",
  },
  locFounding: {
    label: { en: "Library of Congress · History and background, establishment", "zh-TW": "美國國會圖書館 · 館史與成立日期" },
    href: "https://www.loc.gov/about/history-of-the-library/",
  },
  locDirections: {
    label: { en: "Library of Congress · Building addresses and campus map", "zh-TW": "美國國會圖書館 · 館舍地址與園區地圖" },
    href: "https://www.loc.gov/visit/directions/",
  },
  streetView: {
    label: { en: "Google Maps Help · View older Street View imagery", "zh-TW": "Google 地圖說明 · 查看較早的街景影像" },
    href: "https://support.google.com/maps/answer/3093484?co=GENIE.Platform%3DDesktop&hl=en",
  },
  nasaPhoto: {
    label: { en: "NASA image catalogue · AS11-40-5874", "zh-TW": "NASA 影像目錄 · AS11-40-5874" },
    href: "https://images.nasa.gov/details/as11-40-5874",
  },
  nasaPhotoFields: {
    label: { en: "NASA catalogue data · Description and date_created", "zh-TW": "NASA 目錄資料 · 圖說與 date_created 欄位" },
    href: "https://images-api.nasa.gov/search?nasa_id=AS11-40-5874",
  },
  nasaVideo: {
    label: { en: "NASA video catalogue · Artemis I Slow Motion Liftoff", "zh-TW": "NASA 影片目錄 · Artemis I 慢動作發射影片" },
    href: "https://images.nasa.gov/details/KSC-20221116--MH-FMX-01-0001-Artemis_1_slowmo_liftoff-3314595",
  },
  nasaLaunch: {
    label: { en: "NASA · Artemis I announcement of 16 November 2022", "zh-TW": "NASA · 2022 年 11 月 16 日 Artemis I 發射公告" },
    href: "https://www.nasa.gov/news-release/liftoff-nasas-artemis-i-mega-rocket-launches-orion-to-moon/",
  },
  adobeProperties: {
    label: { en: "Adobe Acrobat Help · PDF document properties", "zh-TW": "Adobe Acrobat 說明 · PDF 文件內容" },
    href: "https://helpx.adobe.com/acrobat/desktop/edit-documents/edit-pdf-properties/pdf-properties.html",
  },
  companiesHouse: {
    label: { en: "GOV.UK · Search the UK company register", "zh-TW": "GOV.UK · 查詢英國公司登記" },
    href: "https://www.gov.uk/get-information-about-a-company",
  },
  ukCompanyDisclosures: {
    label: { en: "GOV.UK · Details required on UK limited company websites", "zh-TW": "GOV.UK · 英國有限公司網站應列資料" },
    href: "https://www.gov.uk/running-a-limited-company/signs-stationery-and-promotional-material",
  },
  museumCompany: {
    label: { en: "Companies House · Company record 01079888", "zh-TW": "Companies House · 公司登記 01079888" },
    href: "https://find-and-update.company-information.service.gov.uk/company/01079888",
  },
  museumFilings: {
    label: { en: "Companies House · Filing history for 01079888", "zh-TW": "Companies House · 公司 01079888 的申報紀錄" },
    href: "https://find-and-update.company-information.service.gov.uk/company/01079888/filing-history",
  },
  museum2024Accounts: {
    label: { en: "Companies House · 2024 group accounts, cover", "zh-TW": "Companies House · 2024 集團帳目封面" },
    href: "https://find-and-update.company-information.service.gov.uk/company/01079888/filing-history/MzQyOTMzNTkwNGFkaXF6a2N4/document?format=pdf&download=0#page=1",
  },
  onsBusinesses: {
    label: { en: "UK Office for National Statistics · Business counts and data editions", "zh-TW": "英國國家統計局 · 企業家數資料與各年版本" },
    href: "https://www.ons.gov.uk/businessindustryandtrade/business/activitysizeandlocation/datasets/ukbusinessactivitysizeandlocation",
  },
  onsBusinessMethods: {
    label: { en: "UK Office for National Statistics · Business-count measures and coverage", "zh-TW": "英國國家統計局 · 企業家數的定義與涵蓋範圍" },
    href: "https://www.ons.gov.uk/businessindustryandtrade/business/activitysizeandlocation/methodologies/ukbusinessactivitysizeandlocationqmi",
  },
  crossref: {
    label: { en: "Crossref · Search publication metadata", "zh-TW": "Crossref · 查詢出版資料" },
    href: "https://search.crossref.org/",
  },
  crossrefMetadata: {
    label: { en: "Crossref · What publication metadata contains", "zh-TW": "Crossref · 出版資料所含欄位" },
    href: "https://www.crossref.org/services/metadata-retrieval/",
  },
  orcid: {
    label: { en: "ORCID · Persistent researcher identifiers", "zh-TW": "ORCID · 研究人員的持久識別碼" },
    href: "https://info.orcid.org/what-is-orcid/",
  },
} satisfies Record<string, LearningReference>;

export type LearningReferenceId = keyof typeof learningReferences;
export type StepReferences = readonly [LearningReferenceId, ...LearningReferenceId[]];
