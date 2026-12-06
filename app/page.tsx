import InterviewChat from '@/components/interview-chat';
import EvaluationPanel from '@/components/evaluation-panel';
import { practiceQuestion } from '@/lib/evaluation-rubric';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 p-4 sm:p-8">
      <header>
        <h1 className="text-2xl font-semibold">前端面试刷题助手</h1>
        <p className="mt-2 text-sm text-neutral-600">选一个方向，让面试官开始提问。</p>
      </header>
      <InterviewChat />
      <EvaluationPanel question={practiceQuestion} />
    </main>
  );
}