import type { LocalText } from "./resource-search/types";
import type { StepReferences } from "./learning-references";

export type LearningStep = {
  title: LocalText;
  action: LocalText;
  check: LocalText;
  references: StepReferences;
  query?: string;
};

export type LearningGuide = {
  id: string;
  title: LocalText;
  summary: LocalText;
  references: StepReferences;
  steps: readonly [LearningStep, ...LearningStep[]];
  links?: readonly { label: LocalText; href: string }[];
};

export const searchExamples = {
  publicRole: 'site:nasa.gov "Bill Nelson" "Artemis I" 2022',
  report: 'site:loc.gov "Annual Report of the Librarian of Congress" 2021 filetype:pdf',
  timeline: 'site:loc.gov "Library of Congress" timeline 1897',
} as const;

export const learningFoundations: readonly LearningGuide[] = [
  {
    id: "search-terms",
    title: { en: "Search terms and shared names", "zh-TW": "怎麼改搜尋詞" },
    summary: {
      en: "Start with the name or words you have. Change the search when you need to tell matches apart, narrow the results or find a different version of the name.",
      "zh-TW": "從手上的名稱或原句開始。遇到同名、結果太多或太少時，改一項條件，再看結果有什麼變化。",
    },
    references: ["hassanSearch", "degarmoQueries"],
    steps: [
      {
        title: { en: "When names match", "zh-TW": "遇到同名" },
        action: {
          en: "Add a detail you already know, such as the person’s organisation or the company’s place of registration. Search a full name in quotation marks when you know the exact wording.",
          "zh-TW": "加上已知的辨識線索，例如人物所屬機構或公司的登記地。知道完整名稱時，可以用雙引號搜尋這個詞組。",
        },
        check: {
          en: "Open the relevant result and compare the organisation, role or registration number on the page.",
          "zh-TW": "打開相關結果，在原頁核對機構、職稱或公司登記編號。",
        },
        references: ["googleSearch", "degarmoQueries"],
      },
      {
        title: { en: "When results are too broad", "zh-TW": "結果太多" },
        action: {
          en: "Add a report type or year. When you know the publisher’s domain, use site: to focus Google on that site. Add filetype:pdf if you specifically want a PDF.",
          "zh-TW": "加上文件種類或年度。知道發布機構的網域時，用 site: 將 Google 搜尋限定在該網站。想找 PDF 時可加上 filetype:pdf。",
        },
        check: {
          en: "For the example here, open the publisher’s result and check the title and year on the cover.",
          "zh-TW": "用這個例子搜尋時，打開發布機構的結果，核對封面上的文件名稱與年度。",
        },
        query: searchExamples.report,
        references: ["googleOperators", "locReport"],
      },
      {
        title: { en: "When results are too sparse", "zh-TW": "結果太少" },
        action: {
          en: "Try a known abbreviation, alternative spelling or the original-language name. Remove one restriction or open the publisher’s own index.",
          "zh-TW": "試用已知的簡稱、另一種拼法或原文名稱。也可以拿掉一個限制，或直接打開發布機構的目錄。",
        },
        check: {
          en: "Compare which records each search brings up. The Library of Congress annual reports index lets you browse by year even if a search engine does not return the PDF.",
          "zh-TW": "對照不同查詢找到的紀錄。搜尋引擎沒有顯示 PDF 時，可以從美國國會圖書館的年報索引依年度查找。",
        },
        references: ["degarmoQueries", "googleSite", "locReportIndex"],
      },
    ],
  },
  {
    id: "digital-footprint",
    title: { en: "Digital footprints and where to look", "zh-TW": "數位足跡與查找入口" },
    summary: {
      en: "A digital footprint consists of traces a person or organisation leaves through online activity. For OSINT, look at public traces you can check, such as bylines, institutional profiles and event programmes.",
      "zh-TW": "數位足跡是人或組織在線上活動留下的紀錄。做 OSINT 時，可以從能公開核對的線索開始，例如署名文章、機構人員頁或活動議程。",
    },
    references: ["botwrightFootprints"],
    steps: [
      {
        title: { en: "Name and organisation", "zh-TW": "手上有姓名與機構" },
        action: {
          en: "Search the name together with a known organisation or event. Look for a staff page, event announcement or author biography published by the organisation.",
          "zh-TW": "把姓名和已知的機構或活動一起搜尋。優先打開該機構發布的人員頁、活動公告或作者簡介。",
        },
        query: searchExamples.publicRole,
        check: {
          en: "Compare the name, affiliation and date. NASA’s Artemis I announcement identifies Bill Nelson as its administrator on 16 November 2022. For a current role, look for an up-to-date staff page or appointment notice.",
          "zh-TW": "比對姓名、所屬機構與資料日期。NASA 的 Artemis I 公告列 Bill Nelson 為 2022 年 11 月 16 日當時的局長。要查現職，再找現行人員頁或近期任免公告。",
        },
        references: ["googleSearch", "nasaLaunch", "degarmoExperts"],
      },
      {
        title: { en: "Public username or byline", "zh-TW": "手上有公開帳號或署名" },
        action: {
          en: "Use the exact spelling to find the public profile or author page. Look for a link between that record and an official page you already know.",
          "zh-TW": "保留帳號或署名的原拼法，找公開個人頁或作者頁，再看它與已知的機構原頁是否有連結。",
        },
        check: {
          en: "Treat a matching name as a lead. An official page that explicitly links to the profile gives you evidence of the link as published at that time.",
          "zh-TW": "把相同的名稱當作線索。若機構原頁明確連到該公開個人頁，就能核對機構當時建立的關聯。",
        },
        references: ["botwrightFootprints", "degarmoSources"],
      },
      {
        title: { en: "Brand, company name or number", "zh-TW": "手上有品牌名、公司名或編號" },
        action: {
          en: "For a brand, find the legal name in a company notice or its website terms. For a known legal name or number, go to the register for the company’s jurisdiction.",
          "zh-TW": "只有品牌名時，先從公司的正式公告或網站條款找法律名稱。已有法定名稱或編號時，到公司登記地的資料庫查找。",
        },
        check: {
          en: "Compare the exact company name and number in the register so that similar brands or names stay distinct.",
          "zh-TW": "核對登記頁的完整名稱與編號，區分使用相似品牌或名稱的公司。",
        },
        references: ["ukCompanyDisclosures", "companiesHouse", "museumCompany"],
      },
    ],
  },
  {
    id: "search-sources",
    title: { en: "Choose a source for the question", "zh-TW": "依問題選查詢來源" },
    summary: {
      en: "A search engine builds a searchable index of the pages it collects. A register, catalogue or publisher’s index lets you search the records held by that source.",
      "zh-TW": "搜尋引擎把它收錄的網頁整理成可搜尋的索引。要找登記紀錄、館藏或報告，也可以直接查持有這些資料的機構。",
    },
    references: ["hassanDatabases", "googleSite"],
    steps: [
      {
        title: { en: "Company registration", "zh-TW": "查公司登記" },
        action: {
          en: "Find the register for the jurisdiction where the company was registered. Search with the legal name or registration number.",
          "zh-TW": "選擇公司登記地的官方登記庫，輸入法定名稱或登記編號。",
        },
        check: {
          en: "Match the name and number, then read the current registry status shown on that record.",
          "zh-TW": "先核對公司名稱與編號，再讀取該筆紀錄顯示的登記狀態。",
        },
        references: ["companiesHouse", "museumCompany"],
      },
      {
        title: { en: "An announcement or report", "zh-TW": "查公告或報告" },
        action: {
          en: "Go to the issuing organisation’s notice or report index. Search or browse by title, year or document number if available.",
          "zh-TW": "到發布機構的公告或報告索引，用標題、年度或文件編號查找。有年度清單時也可直接瀏覽。",
        },
        check: {
          en: "Open the original document. Check the issuer and the date or period stated in that document.",
          "zh-TW": "打開原件，核對發文機構，以及文件正文指的是哪一天或哪個期間。",
        },
        references: ["hassanDatabases", "locReportIndex", "locReport"],
      },
      {
        title: { en: "A published study", "zh-TW": "查已出版的研究" },
        action: {
          en: "Use the paper’s title or DOI in a bibliographic search such as Crossref. Use the returned DOI or publisher link to reach the paper.",
          "zh-TW": "用論文題名或 DOI 到 Crossref 等出版資料搜尋查找，再從結果的 DOI 或出版者連結打開文章。",
        },
        check: {
          en: "Compare title, authors and year first. Then check the methods and results in the paper when you need to assess the claim.",
          "zh-TW": "先核對題名、作者和年度。要評估報導轉述的結論，再讀論文中的研究方法和結果。",
        },
        references: ["crossref", "crossrefMetadata", "degarmoSources"],
      },
    ],
  },
  {
    id: "original-source",
    title: { en: "Read the original record and its dates", "zh-TW": "原始來源與結果判讀" },
    summary: {
      en: "Ask what the source actually records. A notice can tell you what an organisation announced, a register can show a company entry, and a dated report can show what period its figures cover.",
      "zh-TW": "先看這份來源實際記錄了什麼。公告記錄機構發布的內容，登記庫顯示登記紀錄，報告則會說明數字涵蓋的期間。",
    },
    references: ["hassanBasics", "degarmoSources"],
    steps: [
      {
        title: { en: "Follow the wording back to the publisher", "zh-TW": "回到發布者的原文" },
        action: {
          en: "Open the notice, report or interview cited by the result. Read the sentence in context and note which date refers to the event or reporting period.",
          "zh-TW": "打開搜尋結果引用的公告、報告或訪談。讀原句前後的文字，確認日期指的是事件、發布或報告期間。",
        },
        check: {
          en: "The Library of Congress history page gives the founding year. Its timeline gives the date the new building opened. Read what happened next to each date.",
          "zh-TW": "美國國會圖書館的館史說明成立年份，年表記載新館舍的開放日期。讀每個日期旁的文字，確認它描述的是哪件事。",
        },
        references: ["locFounding", "locHistory", "degarmoSources"],
      },
      {
        title: { en: "Check whether results share a source", "zh-TW": "找出多筆結果是否同源" },
        action: {
          en: "Follow the links or named citations in each article. Group results that point to the same original before looking for another record based on its own evidence.",
          "zh-TW": "沿各篇文章的連結或引文追到原件。把引自同一份原文的結果放在一起，再找有自己原始依據的紀錄。",
        },
        check: {
          en: "For three articles citing the same notice, check the notice once. Use a later update or a separate record of the event to answer any remaining question.",
          "zh-TW": "三篇文章都引用同一份公告時，先核對這一份原件。剩下的問題可以再找更新公告或另一份事件原始紀錄。",
        },
        references: ["degarmoSources", "hassanProcess"],
      },
    ],
  },
];
