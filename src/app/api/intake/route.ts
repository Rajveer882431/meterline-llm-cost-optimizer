import { NextResponse } from "next/server";
import { extractWorkload } from "@/lib/intake";
import { checkDailySpend, checkRateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = Number(process.env.LLM_RATE_LIMIT_PER_MINUTE ?? 5);
  const rate = checkRateLimit(`intake:${ip}`, limit);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  }

  const dailyCap = Number(process.env.LLM_DAILY_CAP_USD ?? 5);
  if (!checkDailySpend(dailyCap)) {
    return NextResponse.json({
      error: "The daily AI budget has been reached. Continue with the manual form.",
      fallback: true,
    }, { status: 503 });
  }

  const body = await request.json().catch(() => null) as { description?: unknown } | null;
  const description = body?.description;
  if (typeof description !== "string" || description.trim().length < 20 || description.length > 4000) {
    return NextResponse.json({ error: "Description must be between 20 and 4,000 characters." }, { status: 400 });
  }

  try {
    const result = await extractWorkload(description.trim());
    return NextResponse.json(result);
  } catch (error) {
    console.error("Intake extraction failed", error);
    return NextResponse.json({
      error: "AI extraction is temporarily unavailable. You can continue with the manual form.",
      fallback: true,
    }, { status: 503 });
  }
}
