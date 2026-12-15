import { neon } from "@neondatabase/serverless";
import type { CostReport, WorkloadLine } from "./types";

export interface StoredReport {
  id: string;
  workload: WorkloadLine[];
  report: CostReport;
  created_at: string;
}

export function database() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  return neon(process.env.DATABASE_URL);
}

export async function ensureSchema() {
  const sql = database();
  await sql`
    CREATE TABLE IF NOT EXISTS reports (
      id UUID PRIMARY KEY,
      workload JSONB NOT NULL,
      report JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS leads (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      report_id UUID NOT NULL REFERENCES reports(id),
      email TEXT NOT NULL,
      company TEXT,
      role TEXT,
      spend_band TEXT,
      consent BOOLEAN NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
}

export async function saveReport(id: string, workload: WorkloadLine[], report: CostReport) {
  const sql = database();
  await sql`INSERT INTO reports (id, workload, report) VALUES (${id}, ${JSON.stringify(workload)}, ${JSON.stringify(report)})`;
}

export async function getReport(id: string): Promise<StoredReport | null> {
  const sql = database();
  const rows = await sql`SELECT id, workload, report, created_at FROM reports WHERE id = ${id} LIMIT 1`;
  return (rows[0] as StoredReport | undefined) ?? null;
}

export async function saveLead(input: {
  reportId: string;
  email: string;
  company?: string;
  role?: string;
  spendBand?: string;
}) {
  const sql = database();
  await sql`
    INSERT INTO leads (report_id, email, company, role, spend_band, consent)
    VALUES (${input.reportId}, ${input.email}, ${input.company ?? null}, ${input.role ?? null}, ${input.spendBand ?? null}, true)
  `;
}
