export type AnswerEntry = { id: number; text: string };

export default function MessageList({ entries }: { entries: AnswerEntry[] }) {
  if (entries.length === 0) {
    return (
      <p className="rounded-lg border border-neutral-200 bg-white p-4 text-sm text-neutral-600">
        还没有提交的回答。
      </p>
    );
  }

  return (
    <ol aria-label="已提交的回答" className="space-y-2">
      {entries.map((entry) => (
        <li key={entry.id} className="rounded-lg border border-neutral-200 bg-white p-4">
          <p className="whitespace-pre-wrap break-words text-sm">{entry.text}</p>
        </li>
      ))}
    </ol>
  );
}