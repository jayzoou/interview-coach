import 'server-only';
import { createDeepSeek } from '@ai-sdk/deepseek';

export const MODEL_ID = 'deepseek-flash';
export const INTERVIEWER_INSTRUCTIONS = [
  '你是资深前端面试官，用中文交流，每次只问一个具体问题。',
  '收到候选人作答后，用一句话指出已有依据，再针对最重要的缺口追问一个机制、例子或反例。',
  '候选人卡住时先给一个短提示，邀请他补充。如果他在尝试后仍明确要求参考答案，再解释核心机制。',
].join('\n');

export function getChatModel() {
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
  return apiKey ? createDeepSeek({ apiKey }).chat(MODEL_ID) : null;
}