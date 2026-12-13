import { ExternalLink } from "lucide-react";
import { useLocale } from "@/lib/locale-context";
import {
  learningReferences,
  type LearningReference,
  type StepReferences,
} from "@/lib/learning-references";
import type { LocalText } from "@/lib/resource-search/types";

export default function LearningReferences({ sources }: { sources: StepReferences }) {
  const { locale } = useLocale();

  return (
    <div className="learning-references">
      <span>{locale === "zh-TW" ? "依據" : "References"}</span>
      <ul aria-label={locale === "zh-TW" ? "參考依據" : "References"}>
        {sources.map((id) => {
          const reference: LearningReference = learningReferences[id];
          return (
            <li key={id} data-learning-reference={id}>
              {reference.href ? (
                <a href={reference.href} target="_blank" rel="noopener noreferrer">
                  <span>{reference.label[locale]}<span className="sr-only">{locale === "zh-TW" ? "（在新分頁開啟）" : " (opens in a new tab)"}</span></span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              ) : (
                <cite className="not-italic">{reference.label[locale]}</cite>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function LearningFeedback({ check, sources }: { check: LocalText; sources: StepReferences }) {
  const { locale } = useLocale();

  return (
    <div className="learning-feedback">
      <strong>{locale === "zh-TW" ? "核對重點" : "What to check"}</strong>
      <p>{check[locale]}</p>
      <LearningReferences sources={sources} />
    </div>
  );
}
