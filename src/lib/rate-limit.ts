type Counter = { count: number; resetAt: number };

const counters = new Map<string, Counter>();
let dailySpend = { date: "", usd: 0 };

export function checkRateLimit(key: string, limit: number, windowMs = 60_000) {
  const now = Date.now();
  const current = counters.get(key);
  if (!current || current.resetAt <= now) {
    counters.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }
  if (current.count >= limit) return { allowed: false, remaining: 0 };
  current.count += 1;
  return { allowed: true, remaining: limit - current.count };
}

export function clientIp(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? request.headers.get("x-real-ip")
    ?? "unknown";
}

export function checkDailySpend(capUsd: number, estimatedCallUsd = 0.01) {
  const date = new Date().toISOString().slice(0, 10);
  if (dailySpend.date !== date) dailySpend = { date, usd: 0 };
  if (dailySpend.usd + estimatedCallUsd > capUsd) return false;
  dailySpend.usd += estimatedCallUsd;
  return true;
}
