import { NextResponse } from "next/server";
import { getReport } from "@/lib/database";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  try {
    const report = await getReport(id);
    if (!report) return NextResponse.json({ error: "Report not found" }, { status: 404 });
    return NextResponse.json({ id: report.id, report: report.report });
  } catch (error) {
    console.error("Report lookup failed", error);
    return NextResponse.json({ error: "Could not load report" }, { status: 500 });
  }
}
