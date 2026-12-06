'use client';

import { useChat } from '@ai-sdk/react';
import type { UIMessage } from 'ai';
import { interviewTransport } from '@/lib/interview-transport';
import { useEffect, useRef, useState, type FormEvent } from 'react';

type Problem = 'stopped' | 'failed';
type Attempt = { outcome: Problem | 'complete' };

export default function InterviewChat() {
  const [draft, setDraft] = useState('');
  const [running, setRunning] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [notice, setNotice] = useState('');
  const activeRun = useRef<Attempt | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const follow = useRef(true);

  const { messages, status, sendMessage, stop, regenerate, setMessages, clearError } =
    useChat({
      transport: interviewTransport,
      // ① 记录本轮结局。默认按失败处理，收到完整纯文本结果后再标记完成。
      onFinish({ message, isAbort, isDisconnect, isError, finishReason }) {
        const attempt = activeRun.current;
        if (!attempt) return;
        if (isAbort) {
          attempt.outcome = 'stopped';
          return;
        }
        const hasText = message.parts.some(
          part => part.type === 'text' && part.text.trim().length > 0,
        );
        if (!isDisconnect && !isError && hasText &&
            (finishReason === 'stop' || finishReason === 'length')) {
          attempt.outcome = 'complete';
        }
      },
    });

  const sdkBusy = status === 'submitted' || status === 'streaming';
  const busy = running || sdkBusy;
  const overHistoryLimit = messages.length >= 21;
  const canSend = !busy && !problem && !overHistoryLimit && Boolean(draft.trim());

  useEffect(() => {
    const list = listRef.current;
    if (list && follow.current) list.scrollTop = list.scrollHeight;
  }, [messages]);

  // ② 同一个执行入口负责抢锁、观察结局和恢复旧答复。
  async function runChat(task: () => Promise<void>, saved: UIMessage[] | null = null) {
    if (activeRun.current) return;
    const attempt: Attempt = { outcome: 'failed' };
    activeRun.current = attempt;
    follow.current = true;
    setRunning(true);
    setProblem(null);
    setNotice('');

    try {
      await task();
    } catch {
      // 少数在 SDK 发请求前抛出的错误也走同一收尾。
      attempt.outcome = 'failed';
    } finally {
      if (attempt.outcome !== 'complete') {
        const stopped = attempt.outcome === 'stopped';
        if (saved) {
          setMessages(saved);
          clearError();
          setNotice(stopped ? '已停止重新生成，保留上次答复。' : '重新生成失败，保留上次答复。');
        } else {
          setProblem(attempt.outcome);
        }
      }
      activeRun.current = null;
      setRunning(false);
    }
  }

  // ③ 三个入口分别决定怎样发送、重跑或放弃本轮。
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend || activeRun.current) return;
    const text = draft.trim();
    setDraft('');
    void runChat(() => sendMessage({ text }));
  }

  function regenerateLast() {
    if (busy || activeRun.current || messages.length === 0) return;
    const last = messages.at(-1);
    const saved = !problem && last?.role === 'assistant' ? messages.slice() : null;
    void runChat(() => regenerate(), saved);
  }

  function discardLast() {
    if (busy || activeRun.current || !problem) return;
    const index = messages.findLastIndex(message => message.role === 'user');
    if (index >= 0) setMessages(messages.slice(0, index));
    clearError();
    setProblem(null);
    setNotice('已放弃本轮，可以发一个新问题。');
  }

  let statusLabel = '可以发送消息。';
  if (notice) statusLabel = notice;
  if (overHistoryLimit && !problem) statusLabel = '已达到本次练习的历史上限，请刷新页面开始新对话。';
  if (status === 'submitted' || (running && !sdkBusy)) statusLabel = '等待面试官回复…';
  if (status === 'streaming') statusLabel = '面试官正在回复…';
  if (problem === 'stopped') statusLabel = '已停止。可以重新生成或放弃本轮。';

  return (
    <section aria-label="面试对话" className="space-y-4">
      <ol
        ref={listRef}
        aria-label="聊天记录"
        className="h-[min(48vh,28rem)] space-y-3 overflow-y-auto rounded-lg border border-neutral-200 p-3"
        onScroll={event => {
          const list = event.currentTarget;
          follow.current = list.scrollHeight - list.clientHeight - list.scrollTop <= 32;
        }}
      >
        {messages.map(message => (
          <li key={message.id} className="rounded-lg bg-white p-3 text-sm">
            <strong>{message.role === 'user' ? '你' : '面试官'}</strong>
            <p className="whitespace-pre-wrap wrap-anywhere">
              {message.parts.map((part, index) =>
                part.type === 'text' ? <span key={index}>{part.text}</span> : null,
              )}
            </p>
          </li>
        ))}
      </ol>

      <p role="status" className="text-sm text-neutral-600">{statusLabel}</p>
      {problem === 'failed' && (
        <p role="alert" className="text-sm text-red-700">
          本轮没有完成。你可以重新生成或放弃这次尝试。
        </p>
      )}

      <form onSubmit={submit} className="space-y-2">
        <label htmlFor="answer" className="block text-sm font-medium">你的回答</label>
        <textarea
          id="answer"
          rows={3}
          maxLength={2000}
          value={draft}
          onChange={event => setDraft(event.target.value)}
          className="block w-full rounded-lg border border-neutral-300 bg-white p-2"
        />
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={!canSend}>发送</button>
          {busy && <button type="button" onClick={stop} disabled={!sdkBusy}>停止</button>}
          {messages.length > 0 && !busy && (
            <button type="button" onClick={regenerateLast}>重新生成</button>
          )}
          {problem && !busy && (
            <button type="button" onClick={discardLast}>放弃本轮</button>
          )}
        </div>
      </form>
    </section>
  );
}