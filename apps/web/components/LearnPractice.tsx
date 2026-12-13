"use client";

import { useState } from "react";
import Link from "@/components/LocalizedLink";
import type { StepReferences } from "@/lib/learning-references";
import { useLocale } from "@/lib/locale-context";
import { searchStartHref, searchStarts } from "@/lib/search-starts";
import LearningReferences from "./LearningReferences";

type LocalizedText = {
  zh: string;
  en: string;
};

type PracticeMaterial = {
  source: LocalizedText;
  text: LocalizedText;
  href?: string;
};

type PracticeCase = {
  id: "company" | "person" | "image" | "news";
  guide: string;
  title: LocalizedText;
  question: LocalizedText;
  materials: PracticeMaterial[];
  choices: LocalizedText[];
  correct: number;
  correctFeedback: LocalizedText;
  incorrectFeedback: LocalizedText;
  evidence: readonly [number, ...number[]];
  references: StepReferences;
};

const cases: PracticeCase[] = [
  {
    id: "company",
    guide: "company-records",
    title: { zh: "公司登記", en: "Company records" },
    question: {
      zh: "僅憑這兩份材料，哪項結論可以確認？",
      en: "Which conclusion can be confirmed from these two materials?",
    },
    materials: [
      {
        source: { zh: "虛構登記摘要", en: "Fictional registry extract" },
        text: {
          zh: "Example Studio Ltd，登記編號 000-EXAMPLE，狀態為 active，記錄日期 2024-10-31。",
          en: "Example Studio Ltd, company number 000-EXAMPLE, status active, as recorded on 31 October 2024.",
        },
      },
      {
        source: { zh: "虛構網站首頁", en: "Fictional website homepage" },
        text: {
          zh: "example-studio.example 自稱「Example Studio」，頁面未列出公司編號或法律主體名稱。",
          en: "example-studio.example calls itself “Example Studio” but lists neither a company number nor a legal entity name.",
        },
      },
    ],
    choices: [
      {
        zh: "記錄能確認 Example Studio Ltd 在 2024-10-31 登記為 active。",
        en: "The record confirms that Example Studio Ltd was registered as active on 31 October 2024.",
      },
      {
        zh: "這個網站由 Example Studio Ltd 營運。",
        en: "The website is operated by Example Studio Ltd.",
      },
      {
        zh: "Example Studio Ltd 已連續經營十年。",
        en: "Example Studio Ltd has operated continuously for ten years.",
      },
    ],
    correct: 0,
    correctFeedback: {
      zh: "材料 A 列出名稱、編號及當日的登記狀態。要查網站歸屬，可找有法定名稱或登記編號的網站條款，再和材料 A 核對。",
      en: "Material A lists the name, number and status on that date. To check who runs the site, look for terms that name the legal entity or company number and compare them with Material A.",
    },
    incorrectFeedback: {
      zh: "回到材料 A 核對狀態和記錄日期。材料 B 提供的是品牌名。若要查經營多久，再找涵蓋那段期間的紀錄。",
      en: "Check the status and record date in Material A. Material B provides the brand name. To check how long the business has operated, look for records covering that period.",
    },
    evidence: [0],
    references: ["companiesHouse", "ukCompanyDisclosures"],
  },
  {
    id: "person",
    guide: "digital-footprint",
    title: { zh: "同名人物", en: "Matching names" },
    question: {
      zh: "這些公開材料足以把兩個檔案確認為同一人嗎？",
      en: "Do these public materials establish that the two profiles are the same person?",
    },
    materials: [
      {
        source: { zh: "虛構大學成員頁", en: "Fictional university directory" },
        text: {
          zh: "2022 年成員頁列出 Sample Researcher，職位為 Research Assistant，所屬 Example University。",
          en: "A 2022 directory lists Sample Researcher as a Research Assistant at Example University.",
        },
      },
      {
        source: { zh: "虛構會議手冊", en: "Fictional conference programme" },
        text: {
          zh: "2024 年會議手冊列出同名 Sample Researcher，所屬 Example Policy Institute；兩份材料沒有穩定識別碼或轉任公告。",
          en: "A 2024 conference programme lists Sample Researcher at Example Policy Institute. The materials provide no stable identifier or announcement linking the affiliations.",
        },
      },
    ],
    choices: [
      {
        zh: "姓名相同，因此可以確認是同一人。",
        en: "The names match, so they are confirmed as the same person.",
      },
      {
        zh: "同名提供查找線索，兩段經歷的關聯還要另找紀錄核對。",
        en: "The shared name is a lead. A separate record would help connect the two affiliations.",
      },
      {
        zh: "所屬機構不同，因此可以確認不是同一人。",
        en: "The employers differ, so they are confirmed as different people.",
      },
    ],
    correct: 1,
    correctFeedback: {
      zh: "材料 A 和 B 各自記載一段有日期的任職。下一步是找明確連接兩段經歷的公開履歷、轉任公告或識別碼。",
      en: "Materials A and B each record a dated affiliation. Next, look for a public biography, appointment announcement or identifier that explicitly connects the two.",
    },
    incorrectFeedback: {
      zh: "比對兩份材料的姓名、機構與年份。職務可能隨時間改變。若兩份機構資料都連到同一個 ORCID iD，可用它作為另一項身分線索。",
      en: "Compare names, affiliations and years in both materials. Roles can change over time. If both institutional sources link to the same ORCID iD, use that as an additional identity clue.",
    },
    evidence: [0, 1],
    references: ["degarmoExperts", "orcid"],
  },
  {
    id: "image",
    guide: "find-media-source",
    title: { zh: "圖片日期", en: "Image dates" },
    question: {
      zh: "哪項判斷與圖片目錄記錄和後續貼文的關係相符？",
      en: "Which judgment fits the relationship between the image catalogue record and the later post?",
    },
    materials: [
      {
        source: { zh: "NASA Image and Video Library", en: "NASA Image and Video Library" },
        text: {
          zh: "圖片編號 as11-40-5874。目錄描述標明這是 1969-07-20 Apollo 11 登月艙外活動照片，由 Neil Armstrong 拍攝，畫面中為 Edwin Aldrin。",
          en: "Image ID as11-40-5874. The catalogue description identifies a 20 July 1969 Apollo 11 extravehicular activity photograph taken by Neil Armstrong, showing Edwin Aldrin.",
        },
        href: "https://images.nasa.gov/details/as11-40-5874",
      },
      {
        source: { zh: "虛構 2025 年貼文", en: "Fictional 2025 post" },
        text: {
          zh: "一個名為 Example Event Review 的帳號發布同一張圖，聲稱它拍攝於「本週的月球模擬任務」。",
          en: "An account called Example Event Review publishes the same image and says it was captured during “this week’s lunar analogue mission”.",
        },
      },
    ],
    choices: [
      {
        zh: "2025 年貼文較新，因此可以確認圖片拍攝於該次模擬任務。",
        en: "The newer 2025 post confirms that the image was captured during that analogue mission.",
      },
      {
        zh: "NASA 目錄可以確認發布 2025 年貼文的人是誰。",
        en: "The NASA catalogue identifies who published the 2025 post.",
      },
      {
        zh: "NASA 目錄標明同一張照片拍攝於 1969 年，這與 2025 年貼文的拍攝日期說法衝突。",
        en: "The NASA catalogue dates the same photograph to 1969, which conflicts with the capture date claimed in the 2025 post.",
      },
    ],
    correct: 2,
    correctFeedback: {
      zh: "材料 A 的圖說把這張照片放在 1969 年的 Apollo 11 任務。材料 B 用的是同一張照片，卻把它說成 2025 年新拍的畫面。這是要核對的日期衝突。",
      en: "The caption in Material A places the photograph on the Apollo 11 mission in 1969. Material B shows the same photograph and describes it as newly taken in 2025. That is the date conflict to check.",
    },
    incorrectFeedback: {
      zh: "先對上畫面和圖片編號。照片的事件日期看材料 A 的圖說，後續貼文的發布時間看材料 B。",
      en: "First match the picture and image ID. Read the image’s event date in Material A’s caption and the later post date in Material B.",
    },
    evidence: [0, 1],
    references: ["nasaPhotoFields", "degarmoImages"],
  },
  {
    id: "news",
    guide: "check-claim",
    title: { zh: "新聞與轉載", en: "News and copies" },
    question: {
      zh: "面對公告與轉載標題的衝突，哪項結論有材料支持？",
      en: "When a notice and copied headlines conflict, which conclusion is supported?",
    },
    materials: [
      {
        source: { zh: "虛構市政公告", en: "Fictional municipal notice" },
        text: {
          zh: "Example City Public Library 於 2025-03-12 公告：Central Branch 因電氣維修於 3 月 15 日至 22 日暫停開放，復開需通過檢查。",
          en: "Example City Public Library announced on 12 March 2025 that Central Branch would close for electrical repairs from 15 to 22 March, subject to an inspection before reopening.",
        },
      },
      {
        source: { zh: "三個虛構新聞頁面", en: "Three fictional news pages" },
        text: {
          zh: "三個頁面都引用這份公告，卻以「圖書館將永久關閉」為標題，均未提供新的原始文件。",
          en: "Three pages cite the same notice under the headline “library to close permanently” and provide no additional primary document.",
        },
      },
    ],
    choices: [
      {
        zh: "三個新聞頁面算三份獨立證據，因此永久關閉更可信。",
        en: "The three news pages are three independent sources, so permanent closure is better supported.",
      },
      {
        zh: "公告記載的是暫停開放的計畫及復開條件。要查後續是否復開，可找有日期的更新公告。",
        en: "The notice records a planned temporary closure and a condition for reopening. Check a dated update for what happened next.",
      },
      {
        zh: "公告寫明 3 月 22 日，因此可以確認圖書館此後沒有復開。",
        en: "Because the notice ends on 22 March, it confirms the library did not reopen after that date.",
      },
    ],
    correct: 1,
    correctFeedback: {
      zh: "材料 B 的三個頁面都引用材料 A。這份公告記錄的是 3 月 15 日至 22 日的暫停開放計畫，復開須先通過檢查。",
      en: "All three pages in Material B cite Material A. The notice records a planned closure from 15 to 22 March, with reopening subject to inspection.",
    },
    incorrectFeedback: {
      zh: "把三個轉載追溯到同一份公告。查計畫看公告原文，要查實際復開日期，再找後續發布的紀錄。",
      en: "Trace the three copies to their shared notice. Use the notice for the plan and look for a later record to check the actual reopening date.",
    },
    evidence: [0, 1],
    references: ["degarmoSources", "hassanProcess"],
  },
];

const materialId = (example: PracticeCase, index: number) => `practice-${example.id}-material-${index + 1}`;
const materialLabel = (index: number, zh: boolean) => `${zh ? "材料" : "Material"} ${String.fromCharCode(65 + index)}`;

export default function LearnPractice() {
  const { locale } = useLocale();
  const zh = locale === "zh-TW";
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const localize = (text: LocalizedText) => (zh ? text.zh : text.en);

  return (
    <section className="mt-5">
      <h3 className="text-xl">
        {zh ? "練習證據判讀" : "Practise evaluating evidence"}
      </h3>
      <p className="resource-muted mt-3">
        {zh
          ? "讀過材料及日期後，選出有證據支持的結論。"
          : "Read each source and its date, then choose the conclusion the evidence supports."}
      </p>

      <div className="resource-lesson-grid mt-5">
        {cases.map((example) => {
          const title = localize(example.title);
          const selected = answers[example.id];
          const answered = selected !== undefined;
          const correct = selected === example.correct;
          const questionId = `practice-question-${example.id}`;
          const feedbackTitle = correct
            ? (zh ? "這項結論與材料相符" : "This conclusion fits the materials")
            : (zh ? "回到材料核對" : "Check the materials again");
          const feedback = localize(correct ? example.correctFeedback : example.incorrectFeedback);
          const searchStart = searchStarts.find(start => start.intent === example.id);
          const searchHref = searchStart ? searchStartHref(searchStart) : `/search?intent=${example.id}`;

          return (
            <article key={example.id}>
              <p className="resource-eyebrow">{title}</p>
              <h4 className="text-lg mt-2" id={questionId}>
                {localize(example.question)}
              </h4>

              <ol className="space-y-3 mt-4" aria-label={zh ? "練習材料" : "Practice materials"}>
                {example.materials.map((material, index) => (
                  <li className="resource-feedback" id={materialId(example, index)} key={materialId(example, index)}>
                    <p className="resource-eyebrow">
                      {materialLabel(index, zh)}
                      {" · "}
                      {localize(material.source)}
                    </p>
                    <p>{localize(material.text)}</p>
                    {material.href && (
                      <a
                        className="resource-text-link mt-2"
                        href={material.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {zh ? "開啟原始記錄 ↗" : "Open the original record ↗"}
                      </a>
                    )}
                  </li>
                ))}
              </ol>

              <div
                className="space-y-3 mt-4"
                role="group"
                aria-labelledby={questionId}
              >
                {example.choices.map((choice, index) => (
                  <button
                    type="button"
                    className="resource-choice"
                    key={`${example.id}-choice-${index}`}
                    aria-pressed={selected === index}
                    onClick={() =>
                      setAnswers((previous) => ({
                        ...previous,
                        [example.id]: index,
                      }))
                    }
                  >
                    {localize(choice)}
                  </button>
                ))}
              </div>

              <p role="status" className="sr-only">{answered ? `${feedbackTitle}. ${feedback}` : ""}</p>
              {answered && (
                <div className="resource-feedback mt-4">
                  <div>
                    <strong>{feedbackTitle}</strong>
                    <p>{feedback}</p>
                    {!correct && (
                      <p>
                        <strong>{zh ? "有依據的結論" : "Supported conclusion"}</strong>
                        {" "}{localize(example.choices[example.correct])}
                      </p>
                    )}
                  </div>
                  <div className="learning-references">
                    <span>{zh ? "結論所據材料" : "Evidence for the supported conclusion"}</span>
                    <ul>
                      {example.evidence.map(index => (
                        <li key={index}><a href={`#${materialId(example, index)}`}>{materialLabel(index, zh)}</a></li>
                      ))}
                    </ul>
                  </div>
                  <LearningReferences sources={example.references} />
                  <div className="resource-chips mt-3">
                    <Link
                      className="resource-text-link"
                      aria-label={`${zh ? "找這類資源" : "Find resources"} · ${title}`}
                      href={searchHref}
                    >
                      {zh ? "找這類資源" : "Find resources"}
                    </Link>
                    <a
                      className="resource-text-link"
                      aria-label={`${zh ? "看查找示範" : "See the search example"} · ${title}`}
                      href={`#${example.guide}`}
                    >
                      {zh ? "看查找示範" : "See the search example"}
                    </a>
                    <Link
                      className="resource-text-link"
                      aria-label={`${zh ? "完成完整任務" : "Work through the full task"} · ${title}`}
                      href={`/tasks?task=${example.id}`}
                    >
                      {zh ? "完成完整任務" : "Work through the task"}
                    </Link>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
