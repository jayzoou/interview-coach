import { isDeepSeekKeyConfigured } from '@/lib/server-env';

const headers = { 'Cache-Control': 'no-store' };

function failure(status: number, error: string) {
  return Response.json({ ok: false, error }, { status, headers });
}

export function GET() {
  return Response.json({
    ok: true,
    service: 'interview-coach',
    keyConfigured: isDeepSeekKeyConfigured(),
    now: new Date().toISOString(),
  }, { headers });
}

export async function POST(request: Request) {
  const mime = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (mime !== 'application/json') return failure(415, '请发送 application/json。');

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return failure(400, '请求体不是有效的 JSON。');
  }

  if (typeof body !== 'object' || body === null || !('answer' in body) ||
      typeof body.answer !== 'string') {
    return failure(400, 'answer 必须是字符串。');
  }
  const answer = body.answer.trim();
  if (!answer || answer.length > 2000) return failure(400, '请输入长度为 1 至 2000 的回答。');
  return Response.json({ ok: true, echo: { answer }, receivedAt: new Date().toISOString() }, { headers });
}