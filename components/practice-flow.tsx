'use client';

import { useState } from 'react';
import EvaluationPanel from '@/components/evaluation-panel';
import type { PracticeQuestion } from '@/lib/evaluation-rubric';

const labels = { react: 'React', performance: '性能', engineering: '工程化' };
type Topic = keyof typeof labels;

export default function PracticeFlow({ questions }: { questions: PracticeQuestion[] }) {
  const [topic, setTopic] = useState<Topic>('react');
  const [cursor, setCursor] = useState(0);
  const group = questions.filter(question => question.topic === topic);
  const index = group.length ? cursor % group.length : 0;
  const current = group[index];

  return (
    <section aria-label="标签练习" className="space-y-3">
      <label>
        题目标签
        <select
          value={topic}
          onChange={event => {
            const value = event.currentTarget.value;
            if (value === 'react' || value === 'performance' || value === 'engineering') {
              setTopic(value);
              setCursor(0);
            }
          }}
          className="ml-2 min-h-11 rounded border px-2 py-1"
        >
          {Object.entries(labels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      {current ? (
        <>
          <p className="text-sm">第 {index + 1} / {group.length} 题 · {current.id}</p>
          <EvaluationPanel key={topic + ':' + cursor} question={current} />
          <button type="button" className="min-h-11" onClick={() => setCursor(value => value + 1)}>
            {index + 1 < group.length ? '下一题' : '再练一轮'}
          </button>
        </>
      ) : <p>这个标签下暂时没有可评分的题。</p>}
    </section>
  );
}