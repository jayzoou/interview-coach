'use client';

const prompts = [
  '用 React 列表的 key 考我一道题，先只提问。',
  '模拟一次首屏性能排查面试，先问我第一个问题。',
  '问我一道前端发布和回滚的场景题。',
];

export function ChatGettingStarted({ onPick, disabled }: {
  onPick: (prompt: string) => void;
  disabled: boolean;
}) {
  return (
    <div aria-label="示例问题" className="space-y-2">
      <p className="text-sm font-medium">试着发一个面试问题</p>
      {prompts.map(prompt => (
        <button key={prompt} type="button" disabled={disabled} onClick={() => onPick(prompt)}
          className="block min-h-11 w-full rounded border px-3 py-2 text-left text-sm">
          {prompt}
        </button>
      ))}
    </div>
  );
}

export function WaitingSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-2 rounded-md bg-neutral-50 p-3 motion-safe:animate-pulse">
      <div className="h-3 w-2/3 rounded bg-neutral-200" />
      <div className="h-3 w-1/2 rounded bg-neutral-200" />
    </div>
  );
}