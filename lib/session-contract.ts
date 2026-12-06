import { z } from 'zod';

export const sessionIdSchema = z.uuid();
export const MAX_MESSAGES = 20;

export const sessionCommitSchema = z.object({
  sessionId: sessionIdSchema,
  revision: z.number().int().positive(),
});