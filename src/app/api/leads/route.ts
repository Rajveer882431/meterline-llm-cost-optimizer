import { NextResponse } from "next/server";
import { Resend } from "resend";
import { ensureSchema, saveLead } from "@/lib/database";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { leadSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!checkRateLimit(`lead:${ip}`, 3).allowed) {
    return NextResponse.json({ error: "Too many submissions. Try again later." }, { status: 429 });
  }

  const parsed = leadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid lead information" }, { status: 400 });
  }

  try {
    await ensureSchema();
    await saveLead({
      reportId: parsed.data.reportId,
      email: parsed.data.email,
      company: parsed.data.company,
      role: parsed.data.role,
      spendBand: parsed.data.spendBand,
    });

    if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const url = `${process.env.APP_URL ?? "http://localhost:3000"}/report/${parsed.data.reportId}`;
      await resend.emails.send({
        from: process.env.EMAIL_FROM,
        to: parsed.data.email,
        subject: "Your LLM cost optimization report",
        html: `<p>Your report is ready.</p><p><a href="${url}">View your savings report</a></p>`,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Lead capture failed", error);
    return NextResponse.json({ error: "Could not save your request." }, { status: 500 });
  }
}
