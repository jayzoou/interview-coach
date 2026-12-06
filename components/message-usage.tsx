import { readUsage } from '@/lib/chat-usage';

export default function MessageUsage({ metadata }: { metadata: unknown }) {
  const usage = readUsage(metadata);
  if (!usage) return null;
  const fields = [
    ['输入', usage.inputTokens],
    ['输出', usage.outputTokens],
    ['总计', usage.totalTokens],
  ] as const;

  return (
    <p aria-label="本轮 Token 用量" className="mt-2 text-xs text-neutral-600">
      {fields.flatMap(([label, value]) => value === undefined ? [] : [label + ' ' + value]).join(' · ')}
      {' Token'}
    </p>
  );
}