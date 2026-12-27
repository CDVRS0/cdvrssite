import { neon } from "@neondatabase/serverless";

type SecurityEvent = "request_rejected" | "handler_error" | "rate_limited" | "delivery_failed" | "enquiry_accepted";
// The database role can execute only this validated, append-only function.
// No form content, email, IP address, access token or provider payload is logged.
export async function auditSecurity(event: SecurityEvent, scope: string, status: number) {
  const connection = process.env.SECURITY_LOG_DATABASE_URL;
  if (!connection) return;
  try {
    const sql = neon(connection, { fetchOptions: { signal: AbortSignal.timeout(1500) } });
    await sql`SELECT security_audit.record_site_event(${event}, ${scope}, ${status}::integer)::text AS recorded`;
  } catch {
    console.error("Security audit storage unavailable", { event, scope, status });
  }
}
