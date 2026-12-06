'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { evaluationResponseSchema, type Evaluation } from '@/lib/evaluation-contract';

type Question = { id: string; title: string };
type Report = { answer: string; evaluation: Evaluation };

function FeedbackList({ label, items, empty }: { label: string; items: string[]; empty: string }) {
  return (
    <section>
      <h4 className="font-medium">{label}</h4>
      {items.length === 0 ? <p>{empty}</p> : (
        <ul className="list-disc space-y-1 pl-5">
          {items.map((item, index) => <li key={index}>{item}</li>)}
        </ul>
      )}
    </section>
  );
}

export default function EvaluationPanel({ question }: { question: Question }) {
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState<Report | null>(null);
  const active = useRef<AbortController | null>(null);

  useEffect(() => () => {
    active.current?.abort();
    active.current = null;
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const answer = draft.trim();
    if (!answer || active.current) return;

    const controller = new AbortController();
    active.current = controller;
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: question.id, answer }),
        signal: controller.signal,
      });
      if (!response.ok) {
        setError(response.status === 504 ? '评分超时，请重试。' : '本次评分失败，请重试。');
        return;
      }
      const parsed = evaluationResponseSchema.safeParse(await response.json());
      if (!parsed.success) {
        setError('评分结果格式有误，请重试。');
        return;
      }
      setReport({ answer, evaluation: parsed.data.evaluation });
    } catch {
      if (!controller.signal.aborted) setError('未能取得评分，请检查连接后重试。');
    } finally {
      if (active.current === controller) {
        active.current = null;
        setPending(false);
      }
    }
  }

  const showingPrevious = report && (pending || Boolean(error) || report.answer !== draft.trim());
  return (
    <section aria-labelledby="evaluation-title" className="space-y-4 rounded-lg border border-neutral-200 p-4">
      <h2 id="evaluation-title" className="text-lg font-semibold">答题评分</h2>
      <p>{question.title}</p>
      <form onSubmit={submit} className="space-y-2">
        <label htmlFor="evaluation-answer" className="block text-sm font-medium">练习作答</label>
        <textarea
          id="evaluation-answer"
          value={draft}
          onChange={event => setDraft(event.target.value)}
          rows={4}
          maxLength={2000}
          disabled={pending}
          className="w-full rounded border border-neutral-300 p-2"
        />
        <button type="submit" disabled={pending || !draft.trim()}>提交评分</button>
      </form>
      {pending && <p role="status">正在评分…</p>}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {report && (
        <section aria-label={showingPrevious ? '上一次评分' : '本次评分'} className="space-y-3 rounded border p-3">
          <h3 className="font-semibold">{showingPrevious ? '上一次评分' : '本次评分'}</h3>
          <p className="text-2xl font-semibold">{report.evaluation.score} / 100</p>
          <progress aria-label="面试得分" value={report.evaluation.score} max={100} className="w-full" />
          <FeedbackList label="答得好的地方" items={report.evaluation.strengths} empty="暂无可记录的亮点。" />
          <FeedbackList label="还可以补充" items={report.evaluation.gaps} empty="当前作答没有明显缺口。" />
          <div>
            <h4 className="font-medium">下一道追问</h4>
            <p>{report.evaluation.followUp}</p>
          </div>
        </section>
      )}
    </section>
  );
}