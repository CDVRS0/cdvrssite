import { auditSecurity } from "../../lib/security-audit";
import { createHash } from "node:crypto";
import { Resend } from "resend";
import { enquiryTypes, type EnquiryType } from "../../data/enquiries";
import { readLimitedBody } from "../../lib/request-body";
import { rateLimit } from "../../lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 15;
const configured = () => Boolean(process.env.RESEND_API_KEY && process.env.RESEND_API_KEY !== "[SENSITIVE]");
const response = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
export async function GET() { return response({ enabled: configured() }); }

async function handlePOST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return response({ error: "Please submit this form from the website." }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return response({ error: "Invalid request." }, 415);
  const limited = rateLimit(request, "enquiry-attempt", 20, 600_000);
  if (limited) return limited;
  let raw: string;
  try { raw = await readLimitedBody(request); } catch (error) {
    return response({ error: error instanceof RangeError ? "Your enquiry is too long." : "Invalid request." }, error instanceof RangeError ? 413 : 400);
  }
  let input: Record<string, unknown>;
  try { input = JSON.parse(raw); } catch { return response({ error: "Invalid request." }, 400); }
  if (!input || typeof input !== "object" || Array.isArray(input)) return response({ error: "Invalid request." }, 400);
  const read = (key: string) => typeof input[key] === "string" ? (input[key] as string).trim() : "";
  const type = read("type");
  const name = read("name"), email = read("email"), subject = read("subject"), message = read("message");
  if (read("website") || typeof input.startedAt !== "number" || !Number.isFinite(input.startedAt) || Date.now() - input.startedAt < 3000 || Date.now() - input.startedAt > 86400000) return response({ error: "Please take a moment, then try again." }, 400);
  if (!Object.hasOwn(enquiryTypes, type) || !name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || /[\r\n]/.test(name + email + subject) || subject.length > 150 || message.length < 5 || message.length > 4000) return response({ error: "Check your name, email and message, then try again." }, 400);
  if (!configured()) return response({ error: "Website sending is temporarily unavailable. Please use the direct email link below." }, 503);
  const deliveryLimit = rateLimit(request, "enquiry-delivery", 5, 600_000);
  if (deliveryLimit) return deliveryLimit;
  const destination = enquiryTypes[type as EnquiryType];
  const content = { type, name, email, subject, message };
  const idempotencyKey = createHash("sha256").update(JSON.stringify(content)).digest("hex");
  try {
    const { data, error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.RESEND_FROM_EMAIL || "CDVRSWRLD <website@cdvrswrld.com>",
      to: destination.email,
      replyTo: email,
      subject: `[${destination.label}] ${subject || "Website enquiry"}`,
      text: `Enquiry: ${destination.label}\nName: ${name}\nReply email: ${email}\n\n${message}`,
    }, { idempotencyKey });
    if (error || !data?.id) {
      console.error("Enquiry email rejected", { name: error?.name, status: error?.statusCode });
      return response({ error: "Your message could not be sent. Your details are still here—please try again or use the direct email link." }, 502);
    }
    return response({ success: true, reference: data.id });
  } catch {
    return response({ error: "We couldn’t confirm sending. Please try again with the same details or use the direct email link." }, 502);
  }
}

export async function POST(request: Request) {
  try {
    const response = await handlePOST(request);
    if (response.status >= 400) await auditSecurity(response.status === 429 ? "rate_limited" : response.status >= 500 ? "delivery_failed" : "request_rejected", "/api/enquiries", response.status);
    else await auditSecurity("enquiry_accepted", "/api/enquiries", response.status);
    return response;
  } catch {
    await auditSecurity("handler_error", "/api/enquiries", 500);
    return Response.json({ error: "The request could not be completed. Please try again." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
