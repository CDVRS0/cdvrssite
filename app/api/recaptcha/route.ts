// Retired: no current form calls this route. Standalone verification never
// protected enquiry delivery and exposed an unnecessary Google API call.
export async function POST() {
  return Response.json({ success: false, error: "This endpoint has been retired." }, {
    status: 410,
    headers: { "Cache-Control": "no-store" },
  });
}
