import { auditSecurity } from "../../lib/security-audit";
// Server-side advertising events. Only the two explicitly supported No Pressure events.
import { NextRequest, NextResponse } from "next/server";
import { readLimitedBody } from "../../lib/request-body";
import { rateLimit } from "../../lib/rate-limit";

export const maxDuration = 15;

const HOSTS = new Set(["www.cdvrswrld.com", "cdvrswrld.com"]);
const ID = /^[a-zA-Z0-9_.-]{1,512}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
async function handlePOST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const hostname = request.nextUrl.hostname;
  if (!HOSTS.has(hostname) || origin !== "https://" + hostname ||
      request.cookies.get("cdvrs-marketing-consent-v2")?.value !== "accepted") {
    return NextResponse.json({ ok: false }, { status: 403 });
  }
  const limited = rateLimit(request, "tiktok", 30, 60_000);
  if (limited) return limited;
  const token = process.env.TIKTOK_ACCESS_TOKEN;
  const pixel = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID;
  if (!token || !pixel) return NextResponse.json({ ok: false }, { status: 503 });
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return NextResponse.json({ ok: false }, { status: 415 });
  }
  let body: { event?: unknown; event_id?: unknown; ttclid?: unknown };
  try {
    const raw = await readLimitedBody(request, 2000);
    body = JSON.parse(raw);
  } catch (error) { return NextResponse.json({ ok: false }, { status: error instanceof RangeError ? 413 : 400 }); }
  if (!body || (body.event !== "Lead" && body.event !== "ViewContent") ||
      typeof body.event_id !== "string" || !UUID.test(body.event_id)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  // Use only consenting TikTok click/cookie identifiers; no submission answers,
  // email, phone, IP, user agent, or external account IDs.
  const user: Record<string, string> = {};
  const ttp = request.cookies.get("_ttp")?.value;
  if (ttp && ID.test(ttp)) user.ttp = ttp;
  if (typeof body.ttclid === "string" && ID.test(body.ttclid) && body.ttclid.startsWith("E.C.P.")) user.ttclid = body.ttclid;
  if (!Object.keys(user).length) return NextResponse.json({ ok: true, skipped: true });
  try {
    const response = await fetch("https://business-api.tiktok.com/open_api/v1.3/event/track/", {
      method: "POST",
      headers: { "Access-Token": token, "Content-Type": "application/json" },
      body: JSON.stringify({
        event_source: "web",
        event_source_id: pixel,
        data: [{
          event: body.event, event_id: body.event_id,
          event_time: Math.floor(Date.now() / 1000),
          user, page: { url: "https://www.cdvrswrld.com/no-pressure" },
        }],
      }),
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok || result.code !== 0) return NextResponse.json({ ok: false }, { status: 502 });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ ok: false }, { status: 502 }); }
}

export async function POST(request: NextRequest) {
  try {
    const response = await handlePOST(request);
    if (response.status >= 400) await auditSecurity(response.status === 429 ? "rate_limited" : response.status >= 500 ? "delivery_failed" : "request_rejected", "/api/tiktok-events", response.status);

    return response;
  } catch {
    await auditSecurity("handler_error", "/api/tiktok-events", 500);
    return Response.json({ error: "The request could not be completed. Please try again." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
