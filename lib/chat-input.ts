import 'server-only';
import { z } from 'zod';

const MAX_BYTES = 64 * 1024;

const textPart = z.object({
  type: z.literal('text'),
  text: z.string().trim().min(1).max(8000),
});

const bodySchema = z.object({
  thinking: z.boolean().optional().default(false),
  useQuestionBank: z.boolean().optional().default(false),
  messages: z.array(z.object({
    id: z.string().min(1).max(128),
    role: z.enum(['user', 'assistant']),
    parts: z.array(textPart).min(1).max(8),
  })).min(1).max(21),
});

function invalid(status: 400 | 413 | 415, error: string) {
  return { ok: false as const, status, error };
}

export async function readChatInput(request: Request) {
  // ① 检查类型，并限制实际收到的 UTF-8 字节数。
  const mime = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (mime !== 'application/json') return invalid(415, 'expected_application_json');
  if (Number(request.headers.get('content-length')) > MAX_BYTES) {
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
      if (bytes > MAX_BYTES) {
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

  // ② 先解码完整 JSON 请求体，浏览器的 SSE 响应在另一处处理。
  let body: unknown;
  try {
    body = JSON.parse(new TextDecoder('utf-8', { fatal: true })
      .decode(Buffer.concat(chunks, bytes)));
  } catch {
    return invalid(400, 'invalid_json');
  }

  // ③ 字段解析成功后才能作为 UI 消息传下去。
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success || parsed.data.messages.at(-1)?.role !== 'user') {
    return invalid(400, 'invalid_messages');
  }
  const { messages, thinking, useQuestionBank } = parsed.data;
  if (thinking && useQuestionBank) {
    return invalid(400, 'incompatible_modes');
  }
  return { ok: true as const, messages, thinking, useQuestionBank };
}