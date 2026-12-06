import 'server-only';

function invalid(status: 400 | 413 | 415, error: string) {
  return { ok: false as const, status, error };
}

export async function readLimitedJson(request: Request, maxBytes: number) {
  const mime = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (mime !== 'application/json') return invalid(415, 'expected_application_json');
  if (Number(request.headers.get('content-length')) > maxBytes) {
    return invalid(413, 'request_too_large');
  }
  if (!request.body) return invalid(400, 'invalid_json');

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel().catch(() => {});
        return invalid(413, 'request_too_large');
      }
      chunks.push(value);
    }
  } catch {
    return invalid(400, 'invalid_request_body');
  } finally {
    reader.releaseLock();
  }

  try {
    const utf8 = new TextDecoder('utf-8', { fatal: true });
    const value: unknown = JSON.parse(utf8.decode(Buffer.concat(chunks, bytes)));
    return { ok: true as const, value };
  } catch {
    return invalid(400, 'invalid_json');
  }
}