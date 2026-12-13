import type { LocalText } from "./resource-search/types";

export type PracticeMaterial = {
  id: string;
  title: LocalText;
  publisher: LocalText;
  published: string;
  excerpt: LocalText;
  photo?: "original" | "crop";
};

type PracticeCase = {
  question: LocalText;
  claim: LocalText;
  materials: PracticeMaterial[];
  review: LocalText;
};

export const practicePhoto = {
  src: "/practice/river-cleanup.webp",
  alt: {
    en: "Volunteers at a riverbank with a pale green footbridge and an orange bucket.",
    "zh-TW": "河岸上的志工、淺綠色人行橋與橘色水桶。",
  },
};

const originalNotice: PracticeMaterial = {
  id: "library-notice",
  title: { en: "East Branch reopening announcement", "zh-TW": "東館重開公告" },
  publisher: { en: "Riverbend Public Library", "zh-TW": "河灣公立圖書館" },
  published: "2024-04-03",
  excerpt: {
    en: "The East Branch plans to reopen to the public on April 20 after refurbishment.",
    "zh-TW": "東館整修後，原訂於 4 月 20 日重新開放。",
  },
};

export const practiceCases: Readonly<Partial<Record<string, PracticeCase>>> = {
  image: {
    question: {
      en: "Was the photo public before the date claimed in the July 12, 2025 post?",
      "zh-TW": "這張照片是否早於 2025 年 7 月 12 日貼文聲稱的日期公開？",
    },
    claim: {
      en: "This photo was taken during the river cleanup on July 12, 2025.",
      "zh-TW": "這張照片攝於 2025 年 7 月 12 日的河岸清理活動。",
    },
    materials: [
      {
        id: "cleanup-post",
        title: { en: "Photo from today's cleanup", "zh-TW": "今天河岸清理的照片" },
        publisher: { en: "Greenbank Today", "zh-TW": "今日青灣" },
        published: "2025-07-12",
        excerpt: {
          en: "The attached photo was taken at today's riverside cleanup, July 12, 2025.",
          "zh-TW": "附圖攝於今天（2025 年 7 月 12 日）的河岸清理活動。",
        },
        photo: "crop",
      },
      {
        id: "cleanup-report",
        title: { en: "Volunteers clean the riverbank", "zh-TW": "志工清理青灣河岸" },
        publisher: { en: "Greenbank Gazette", "zh-TW": "青灣地方報" },
        published: "2019-04-13",
        excerpt: {
          en: "Volunteers gathered by the green footbridge for a community riverbank cleanup.",
          "zh-TW": "社區志工在綠色人行橋旁集合，清理河岸。",
        },
        photo: "original",
      },
    ],
    review: {
      en: "Compare the bridge, bucket and positions of the volunteers in both images. Once you match the crop to the original, the report establishes that the image was public by April 13, 2019. That finding addresses the photo date claimed in the post. Cite both pieces of evidence.",
      "zh-TW": "比對兩張圖裡的橋、水桶和志工位置。確認裁切圖與原圖相符後，原刊支持照片最晚於 2019 年 4 月 13 日已公開。這回答了貼文對照片日期的說法，記得附上兩份資料。",
    },
  },
  document: {
    question: {
      en: "As of April 16, 2024, when was the East Branch scheduled to reopen?",
      "zh-TW": "截至 2024 年 4 月 16 日，圖書館東館預定何時重開？",
    },
    claim: {
      en: "As of April 16, 2024, the East Branch was still scheduled to reopen on April 20.",
      "zh-TW": "截至 2024 年 4 月 16 日，圖書館東館仍預定於 4 月 20 日重開。",
    },
    materials: [
      {
        id: "library-news",
        title: { en: "East Branch returns this month", "zh-TW": "東館本月重新開放" },
        publisher: { en: "Riverbend Voice", "zh-TW": "河灣民報" },
        published: "2024-04-05",
        excerpt: {
          en: "The library's April 3 notice lists April 20 as the planned reopening date.",
          "zh-TW": "根據圖書館 4 月 3 日公告，東館預計在 4 月 20 日重開。",
        },
      },
      {
        id: "library-bulletin",
        title: { en: "East Branch calendar entry", "zh-TW": "東館開館行事曆" },
        publisher: { en: "Riverbend Community Bulletin", "zh-TW": "河灣社區通訊" },
        published: "2024-04-09",
        excerpt: {
          en: "Our calendar entry for April 20 comes from the library's April 3 announcement.",
          "zh-TW": "行事曆上的 4 月 20 日開館資訊引自圖書館 4 月 3 日公告。",
        },
      },
      originalNotice,
      {
        id: "library-weekly",
        title: { en: "East Branch opening preview", "zh-TW": "東館開放預告" },
        publisher: { en: "Riverbend Weekly", "zh-TW": "河灣週報" },
        published: "2024-04-11",
        excerpt: {
          en: "April 20 is the date published in the April 3 notice from Riverbend Public Library.",
          "zh-TW": "4 月 20 日是河灣公立圖書館在 4 月 3 日公告的日期。",
        },
      },
      {
        id: "library-correction",
        title: { en: "East Branch reopening date update", "zh-TW": "東館重開日期更新" },
        publisher: { en: "Riverbend Public Library", "zh-TW": "河灣公立圖書館" },
        published: "2024-04-16",
        excerpt: {
          en: "The East Branch reopening originally announced for April 20 is now scheduled for April 27.",
          "zh-TW": "東館原訂 4 月 20 日重開，現改為 4 月 27 日。",
        },
      },
    ],
    review: {
      en: "The April 3 notice and the three reposts that cite it explain where the April 20 date came from. For the claim that April 20 was still scheduled, the April 16 update is conflicting evidence because the library revised the planned date to April 27. Cite both library notices. To check when the branch actually opened, look for a record of the reopening itself. You can log a search for that record in the case materials as “No results.”",
      "zh-TW": "4 月 3 日原公告和引用它的三篇轉載，交代了 4 月 20 日這個日期的來由。針對「仍預定於 4 月 20 日重開」的主張，4 月 16 日更正是相衝突的證據，因為圖書館把預定日期改為 4 月 27 日。把兩版官方公告都列為引用。若要查實際重開日，可以在案例資料裡找開館紀錄，並把這次查詢記為「查無結果」。",
    },
  },
};
