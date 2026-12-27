// Count bytes as they arrive, including chunked bodies without Content-Length.
export async function readLimitedBody(request: Request, maxBytes = 12000): Promise<string> {
  const length = request.headers.get("content-length");
  if (length && Number(length) > maxBytes) throw new RangeError("Body too large");
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        throw new RangeError("Body too large");
      }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return Buffer.concat(chunks).toString("utf8");
}
