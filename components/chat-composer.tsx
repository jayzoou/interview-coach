'use client';

import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import MessageList, { type AnswerEntry } from './message-list';

type Mode = 'check' | 'send';
type PingReply = {
  ok?: boolean;
  error?: string;
  echo?: { answer?: string };
  keyConfigured?: boolean;
};

export default function ChatComposer() {
  const [input, setInput] = useState('');
  const [entries, setEntries] = useState<AnswerEntry[]>([]);
  const [status, setStatus] = useState('尚未自检。');
  const [pending, setPending] = useState<Mode | null>(null);
  const locked = useRef(false);
  const nextId = useRef(0);

  async function requestPing(mode: Mode) {
    const answer = input.trim();
    if (locked.current || (mode === 'send' && !answer)) return;
    locked.current = true;
    setPending(mode);
    setStatus(mode === 'check' ? '正在自检…' : '正在提交…');

    try {
      const response = await fetch('/api/ping', mode === 'check'
        ? { cache: 'no-store' }
        : {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ answer }),
          });

      const data: PingReply | null = await response.json().catch(() => null);
      if (!response.ok || data?.ok !== true) {
        throw new Error(data?.error ?? `接口请求失败（HTTP ${response.status}）`);
      }

      if (mode === 'check') {
        if (typeof data.keyConfigured !== 'boolean') throw new Error('自检响应字段不完整。');
        setStatus(data.keyConfigured ? '接口可用，服务端 Key 已配置。' : '接口可用，服务端 Key 未配置。');
      } else {
        const received = data.echo?.answer;
        if (typeof received !== 'string') throw new Error('答题响应字段不完整。');
        const id = ++nextId.current;
        setEntries((previous) => [...previous, { id, text: received }]);
        setInput('');
        setStatus('接口已接收并校验回答。');
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : '请求失败，可再试一次。');
    } finally {
      locked.current = false;
      setPending(null);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void requestPing('send');
  }

  return (
    <section className="flex flex-col gap-4">
      <MessageList entries={entries} />
      <form onSubmit={handleSubmit} aria-busy={pending !== null} className="flex flex-col gap-2">
        <label htmlFor="answer" className="text-sm font-medium">你的回答</label>
        <textarea
          id="answer"
          rows={3}
          maxLength={2000}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          disabled={pending !== null}
          className="resize-y rounded-lg border border-neutral-300 bg-white p-3"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={pending !== null}
            onClick={() => void requestPing('check')}
            className="rounded border px-3 py-2 disabled:opacity-50"
          >
            接口自检
          </button>
          <button
            type="submit"
            disabled={pending !== null || !input.trim()}
            className="rounded bg-neutral-900 px-3 py-2 text-white disabled:opacity-50"
          >
            发送
          </button>
        </div>
        <p role="status" className="text-sm text-neutral-600">{status}</p>
      </form>
    </section>
  );
}