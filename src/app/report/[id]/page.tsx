import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReportView from "@/components/report-view";
import { getReport } from "@/lib/database";

export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> },
): Promise<Metadata> {
  const { id } = await params;
  try {
    const stored = await getReport(id);
    if (!stored) return {};
    const savings = stored.report.monthlySavings;
    return {
      title: `Save $${Math.round(savings).toLocaleString()}/month on LLM costs`,
      description: "A shareable Meterline LLM cost optimization report.",
      openGraph: {
        title: `Save $${Math.round(savings).toLocaleString()}/month`,
        description: "See the model, caching, batch and routing opportunities.",
        images: [{ url: `/report/${id}/opengraph-image` }],
      },
      twitter: {
        card: "summary_large_image",
        title: `Save $${Math.round(savings).toLocaleString()}/month`,
        images: [`/report/${id}/opengraph-image`],
      },
    };
  } catch {
    return {};
  }
}

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let stored;
  try {
    stored = await getReport(id);
  } catch {
    notFound();
  }
  if (!stored) notFound();
  return <ReportView reportId={id} report={stored.report} />;
}
