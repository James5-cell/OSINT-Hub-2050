import WorkflowPage, { workflowMetadata, workflowParams } from "@/components/WorkflowPage";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return workflowParams(); }

export async function generateMetadata({ params }: Props) {
  return workflowMetadata((await params).id, "en");
}

export default async function Page({ params }: Props) {
  return <WorkflowPage id={(await params).id} locale="en" />;
}
