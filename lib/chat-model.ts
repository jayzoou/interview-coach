import 'server-only';
import { createDeepSeek } from '@ai-sdk/deepseek';

export const MODEL_ID = 'deepseek-flash';
export const INTERVIEWER_INSTRUCTIONS =
  '你是资深前端面试官。用中文交流，每次只问一个问题。针对候选人的回答给出简短反馈，再追问一个具体细节。';

export function getChatModel() {
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
  return apiKey ? createDeepSeek({ apiKey }).chat(MODEL_ID) : null;
}