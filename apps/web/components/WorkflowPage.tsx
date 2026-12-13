import { getWorkflowToolUrls } from "@/lib/workflow-catalog";
import { notFound } from "next/navigation";
import { WORKFLOWS, getWorkflowById } from "@/lib/workflows";
import { learningFoundations } from "@/lib/learning-guides";
import { learningMethods } from "@/lib/learning-methods";
import WorkflowDetailClient from "@/components/WorkflowDetailClient";
import JsonLd from "@/components/JsonLd";
import { SITE_NAME, buildPageMetadata, pageUrl } from "@/lib/seo";
import type { Locale } from "@/lib/i18n";

const workflowLessons: Partial<Record<string, string>> = {
  "username-investigation": "digital-footprint",
  "domain-reconnaissance": "website-history",
  "image-verification-geolocation": "find-media-source",
  "company-organization-research": "company-records",
  "social-media-verification": "check-claim",
  "public-records-research": "original-source",
};

export function workflowParams() {
  return WORKFLOWS.map((workflow) => ({ id: workflow.id }));
}

export function workflowMetadata(id: string, locale: Locale) {
  const workflow = getWorkflowById(id, locale);
  if (!workflow) notFound();
  return buildPageMetadata({ title: workflow.title, description: workflow.summary, path: `/workflows/${id}`, locale });
}

export default function WorkflowPage({ id, locale }: { id: string; locale: Locale }) {
  const wf = getWorkflowById(id, locale);
  if (!wf) notFound();
  const url = pageUrl(`/workflows/${id}`, locale);
  const lesson = [...learningFoundations, ...learningMethods].find(guide => guide.id === workflowLessons[id]);

  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": wf.title,
    "description": wf.summary,
    "url": url,
    "inLanguage": locale,
    "estimatedCost": {
      "@type": "MonetaryAmount",
      "currency": "USD",
      "value": "0"
    },
    "step": wf.steps.map((step) => ({
      "@type": "HowToStep",
      "position": step.step_number,
      "name": step.title,
      "itemListElement": [
        {
          "@type": "HowToDirection",
          "text": `${step.objective}. ${step.what_to_do}`
        }
      ]
    }))
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": SITE_NAME,
        "item": pageUrl("/", locale)
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": locale === "zh-TW" ? "查證工作流" : "Research workflows",
        "item": pageUrl("/workflows", locale)
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": wf.title,
        "item": url
      }
    ]
  };

  return (
    <>
      <JsonLd data={[howToSchema, breadcrumbSchema]} />
      <WorkflowDetailClient workflow={wf} toolUrls={getWorkflowToolUrls([wf])}
        lesson={lesson && { anchor: lesson.id, title: lesson.title[locale] }} />
    </>
  );
}
