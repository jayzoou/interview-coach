import 'server-only';

export function isDeepSeekKeyConfigured(): boolean {
  return Boolean(process.env.DEEPSEEK_API_KEY?.trim());
}