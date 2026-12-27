import { createHash } from "node:crypto";

// Bounded process-local backstop. Edge/distributed quotas must be configured
// separately: cold starts and separate function instances do not share counters.
const buckets = new Map<string, { count: number; until: number }>();
export function rateLimit(request: Request, scope: string, max: number, windowMs: number) {
  const now = Date.now();
  for (const [key, item] of buckets) if (item.until <= now) buckets.delete(key);
  const header = process.env.VERCEL ? "x-vercel-forwarded-for" : "x-forwarded-for";
  const ip = request.headers.get(header)?.split(",")[0].trim() || "unknown";
  const key = createHash("sha256").update(`${scope}:${ip}`).digest("hex");
  const bucket = buckets.get(key) || { count: 0, until: now + windowMs };
  if (bucket.count >= max || (!buckets.has(key) && buckets.size >= 2000)) {
    return Response.json({ error: "Too many requests. Please try again later." }, {
      status: 429,
      headers: { "Cache-Control": "no-store", "Retry-After": String(Math.max(1, Math.ceil((bucket.until - now) / 1000))) },
    });
  }
  buckets.set(key, { ...bucket, count: bucket.count + 1 });
  return null;
}
