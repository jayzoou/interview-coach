import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Fragment } from 'react';
import PracticeFlow from '@/components/practice-flow';
import InterviewChat from '@/components/interview-chat';
import { demoOwner, loginDemo } from '@/lib/demo-auth';
import { practiceCatalog } from '@/lib/evaluation-rubric';
import { sessionIdSchema } from '@/lib/session-contract';
import { createSession, ensureFirstSession, listSessions, loadSession, removeSession } from '@/lib/session-store';

async function signIn(form: FormData) {
  'use server';
  if (!await loginDemo(form.get('code'))) redirect('/?login=invalid');
  const owner = await demoOwner();
  if (!owner) redirect('/?login=invalid');
  await ensureFirstSession(owner);
  redirect('/');
}

async function addSession() {
  'use server';
  const owner = await demoOwner();
  if (!owner) redirect('/');
  const id = await createSession(owner);
  redirect('/?session=' + id);
}

async function deleteSession(form: FormData) {
  'use server';
  const owner = await demoOwner();
  if (!owner) redirect('/');
  const id = sessionIdSchema.safeParse(form.get('sessionId'));
  if (id.success) await removeSession(owner, id.data);
  redirect('/');
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ session?: string; login?: string }>;
}) {
  const params = await searchParams;
  const owner = await demoOwner();
  if (!owner) {
    return (
      <main className="mx-auto max-w-md space-y-4 p-6">
        <h1 className="text-xl font-semibold">前端面试助手</h1>
        {params.login === 'invalid' && <p role="alert">访问码无效。</p>}
        <form action={signIn} className="space-y-3">
          <label className="block">
            Demo 访问码
            <input name="code" type="password" autoComplete="current-password" required
              className="mt-1 block w-full rounded border px-2 py-1" />
          </label>
          <button type="submit">进入工作区</button>
        </form>
      </main>
    );
  }

  const sessions = await listSessions(owner);
  const requested = sessionIdSchema.safeParse(params.session);
  const activeId = params.session === undefined ? sessions[0]?.id :
    requested.success ? requested.data : null;
  const current = activeId ? await loadSession(owner, activeId) : null;

  return (
    <main className="mx-auto grid max-w-5xl gap-6 p-4 md:grid-cols-[14rem_minmax(0,1fr)]">
      <aside className="min-w-0 space-y-3">
        <h2 className="font-semibold">会话</h2>
        <form action={addSession}><button type="submit">新建会话</button></form>
        <nav aria-label="会话列表">
          <ul className="flex gap-2 overflow-x-auto md:block md:space-y-2">
            {sessions.map(session => (
              <li key={session.id} className="shrink-0 md:shrink">
                <Link href={'/?session=' + session.id} prefetch={false}
                  className="inline-flex min-h-11 items-center md:[overflow-wrap:anywhere]"
                  aria-current={current?.id === session.id ? 'page' : undefined}>
                  {session.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {current && (
          <form action={deleteSession}>
            <input type="hidden" name="sessionId" value={current.id} />
            <button type="submit">删除当前会话</button>
          </form>
        )}
      </aside>
      <section className="min-w-0 space-y-6">
        <h1 className="text-2xl font-semibold">前端面试助手</h1>
        {current ? (
          <Fragment key={current.id}>
            <a href="#practice" className="inline-flex min-h-11 items-center underline">跳到标签练习</a>
            <InterviewChat sessionId={current.id}
              initialRevision={current.revision} initialMessages={current.messages} />
            <div id="practice" className="min-w-0 scroll-mt-4">
              <PracticeFlow questions={practiceCatalog} />
            </div>
          </Fragment>
        ) : <p>{params.session ? '这个会话不可用，请选择其他会话。' : '新建会话后开始练习。'}</p>}
      </section>
    </main>
  );
}