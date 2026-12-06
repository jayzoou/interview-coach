import { z } from 'zod';

const count = z.number().int().nonnegative().optional();
export const chatUsageSchema = z.object({
  inputTokens: count,
  outputTokens: count,
  totalTokens: count,
});

export function readUsage(value: unknown) {
  const parsed = chatUsageSchema.safeParse(value);
  if (!parsed.success || Object.values(parsed.data).every(count => count === undefined)) {
    return undefined;
  }
  return parsed.data;
}