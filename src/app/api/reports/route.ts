import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { calculateReport } from "@/lib/cost-engine";
import { ensureSchema, saveReport } from "@/lib/database";
import { workloadListSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = workloadListSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid workload", issues: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const report = calculateReport(parsed.data);
    const id = randomUUID();
    await ensureSchema();
    await saveReport(id, parsed.data, report);
    return NextResponse.json({ id, report });
  } catch (error) {
    console.error("Report creation failed", error);
    return NextResponse.json({ error: "Could not save report. Please try again." }, { status: 500 });
  }
}
