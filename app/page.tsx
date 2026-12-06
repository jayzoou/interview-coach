import ChatComposer from '@/components/chat-composer';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 p-4 sm:p-8">
      <header>
        <h1 className="text-2xl font-semibold">前端面试刷题助手</h1>
        <p className="mt-2 text-sm text-neutral-600">提交你的练习回答，查看接口接收结果。</p>
      </header>
      <ChatComposer />
    </main>
  );
}