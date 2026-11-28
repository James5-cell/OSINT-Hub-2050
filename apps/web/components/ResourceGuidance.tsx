import Link from "next/link";
import { useLocale } from "@/lib/locale-context";
import { resourceDatabase } from "@/lib/resource-search";
import type { ResourceMatch } from "@/lib/resource-search/types";

export default function ResourceGuidance({ item }: { item: ResourceMatch }) {
  const { resource: r, role } = item;
  const { locale } = useLocale();
  const zh = locale === "zh-TW";
  const extraInputs: Record<string, string> = zh
    ? { preparation: "研究環境", question: "查證問題", query: "搜尋語句", file_hash: "檔案雜湊",
        aircraft: "航空器或航班識別碼", vessel: "船舶名稱或識別碼", radio_signal: "頻率或訊號線索" }
    : { preparation: "Research environment", question: "Research question", query: "Search query",
        file_hash: "File hash", aircraft: "Aircraft or flight identifier", vessel: "Vessel name or identifier",
        radio_signal: "Frequency or signal clue" };
  const inputs = r.capability?.accepted_inputs.map(id =>
    resourceDatabase.intents.find(intent => intent.id === id)?.label[locale] ?? extraInputs[id] ?? id
  ).join(" · ");
  let firstStep = r.guide?.start[locale];
  if (!firstStep && r.capability) {
    if (role === "analysis") {
      firstStep = zh ? "先整理已有線索與出處，再按工具支援的格式匯入或查詢。關係圖中的連線仍需證據支持。"
        : "Organise existing clues and their sources before importing or querying supported inputs. Graph connections still need evidence.";
    } else if (role === "support") {
      firstStep = zh ? "先閱讀來源說明，依實際任務選擇需要的準備。"
        : "Read the source instructions and choose preparation appropriate to your task.";
    } else {
      firstStep = zh ? "先查看來源的涵蓋範圍與存取條件，再使用上方支援的輸入查詢，手動核對一筆結果。"
        : "Check source coverage and access requirements, then use a supported input above and inspect one result manually.";
    }
  }
  return (
    <section>
      {r.capability ? (
        <dl className="resource-capabilities">
          <div><dt>{zh ? "所需輸入" : "Required input"}</dt><dd>{inputs}</dd></div>
          <div><dt>{zh ? "預期結果" : "Expected output"}</dt><dd>{r.capability.output[locale]}</dd></div>
        </dl>
      ) : (
        <p className="resource-small">
          {zh ? "輸入與輸出條件待整理，使用前請查看來源說明。"
            : "Input and output conditions need classification; consult the source documentation."}
        </p>
      )}
      {firstStep && (
        <div className="resource-start">
          <strong>{zh ? "第一步" : "First step"}</strong><p>{firstStep}</p>
        </div>
      )}
      {(r.guide || r.capability) && (
        <details className="resource-limitations mt-4">
          <summary>
            {zh
              ? "這個來源有什麼局限？"
              : "What are the limitations?"}
          </summary>
          <p className="resource-muted mt-2">
            {r.guide?.limitations[locale] ?? (zh ? "候選資料需要回到原始來源核實。沒有匹配不能證明不存在。" : "Verify candidate records against original sources. No match does not prove absence.")}
          </p>
          {r.capability?.coverage_note && <p className="resource-small mt-3">{r.capability.coverage_note[locale]}</p>}
          <p className="resource-small mt-3">{zh ? "下一步：保存網址與查閱時間，記錄支持的事實及尚未確定的部分。" : "Next: save the URL and access time, record supported facts and unresolved questions."} <Link className="resource-text-link" href="/learn#research-note">{zh ? "使用查證記錄" : "Use the research note"}</Link></p>
          {r.guide?.source_url && <p className="resource-small mt-3"><a href={r.guide.source_url} target="_blank" rel="noopener noreferrer">{zh ? "來源說明" : "Source documentation"}</a> · {zh ? "說明核對日期" : "Documentation checked"}: {r.guide.source_checked_at}</p>}
        </details>
      )}
    </section>
  );
}
