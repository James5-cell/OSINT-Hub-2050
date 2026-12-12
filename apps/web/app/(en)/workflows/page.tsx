import { getWorkflowSummaries } from "@/lib/workflow-catalog";
import WorkflowsPageContent from "@/components/WorkflowsPageContent";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("/workflows", "en");

export default function WorkflowsPage() {
  return <WorkflowsPageContent workflows={getWorkflowSummaries("en")} />;
}
