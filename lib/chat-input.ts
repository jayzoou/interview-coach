import 'server-only';
import { z } from 'zod';
import { readLimitedJson } from '@/lib/read-limited-json';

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
  const received = await readLimitedJson(request, MAX_BYTES);
  if (!received.ok) return received;
  const parsed = bodySchema.safeParse(received.value);
  if (!parsed.success || parsed.data.messages.at(-1)?.role !== 'user') {
    return invalid(400, 'invalid_messages');
  }
  const { messages, thinking, useQuestionBank } = parsed.data;
  if (thinking && useQuestionBank) {
    return invalid(400, 'incompatible_modes');
  }
  return { ok: true as const, messages, thinking, useQuestionBank };
}