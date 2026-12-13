"use client";

import { useLocale } from "@/lib/locale-context";
import { canReportSearch, searchOutcomes, type TaskSearch } from "@/lib/task-notes";

type TaskSearchLogProps = {
  searches: TaskSearch[];
  ready: boolean;
  practice: boolean;
  onAdd: () => void;
  onChange: (id: string, patch: Partial<TaskSearch>) => void;
  onRemove: (id: string) => void;
};

export default function TaskSearchLog({ searches, ready, practice, onAdd, onChange, onRemove }: TaskSearchLogProps) {
  const { locale } = useLocale();
  const zh = locale === "zh-TW";
  return (
    <details className="resource-workbench mt-5">
      <summary>{zh ? "查詢紀錄" : "Search log"}{searches.length > 0 && ` (${searches.length})`}</summary>
      <p className="resource-muted mt-2">
        {practice
          ? (zh ? "練習時可把「案例資料」填為來源，記下你在這組資料裡查過的詞和結果。" : "For the exercise, enter “Case materials” as the source and record the terms you checked and what you found.")
          : (zh ? "查完後記下用過的來源、查詢詞和結果。查無結果也可以保留。" : "Record the source, query and outcome after each relevant search. Include attempts that returned no results.")}
      </p>
      {searches.length > 0 && <ol className="mt-3 space-y-3">
        {searches.map((search, index) => (
          <li key={search.id}>
            <fieldset className="task-evidence min-w-0">
              <legend className="px-1 font-medium">{zh ? `查詢 ${index + 1}` : `Search ${index + 1}`}</legend>
              <div className="resource-form-grid">
                <label>
                  {zh ? "查詢來源" : "Search source"}
                  <input value={search.source} onChange={event => onChange(search.id, { source: event.target.value })} />
                </label>
                <label>
                  {zh ? "查詢日期" : "Search date"}
                  <input type="date" value={search.searched} onChange={event => onChange(search.id, { searched: event.target.value })} />
                </label>
                <label>
                  {zh ? "使用的查詢詞" : "Query used"}
                  <input value={search.query} onChange={event => onChange(search.id, { query: event.target.value })} />
                </label>
                <label>
                  {zh ? "查詢結果" : "Search outcome"}
                  <select value={search.outcome} onChange={event => onChange(search.id, { outcome: event.target.value as TaskSearch["outcome"] })}>
                    <option value="">{zh ? "選擇結果" : "Select an outcome"}</option>
                    {Object.entries(searchOutcomes).map(([value, label]) => (
                      <option key={value} value={value}>{label[locale]}</option>
                    ))}
                  </select>
                </label>
                <label className="task-wide-field">
                  {zh ? "結果摘要（選填）" : "Outcome notes (optional)"}
                  <textarea rows={2} value={search.detail} onChange={event => onChange(search.id, { detail: event.target.value })} />
                </label>
              </div>
              <div className="resource-chips">
                <label className="task-check">
                  <input type="checkbox" disabled={!search.includeInReport && !canReportSearch(search)} checked={search.includeInReport}
                    onChange={event => onChange(search.id, { includeInReport: event.target.checked })} />
                  {zh ? "納入報告" : "Include in report"}
                </label>
                <button type="button" className="resource-text-link" onClick={() => onRemove(search.id)}>
                  {zh ? "移除這筆查詢" : "Remove this search"}
                </button>
              </div>
              {search.includeInReport && !canReportSearch(search) && (
                <p className="resource-small" role="status">
                  {zh ? "補齊來源、日期、查詢詞和結果後，這筆紀錄就會隨報告匯出。" : "Complete the source, date, query and outcome to include this search in the report."}
                </p>
              )}
            </fieldset>
          </li>
        ))}
      </ol>}
      <button type="button" className="resource-secondary mt-3" disabled={!ready} onClick={onAdd}>
        {zh ? "新增查詢紀錄" : "Add a search record"}
      </button>
    </details>
  );
}
