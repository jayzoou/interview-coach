import {
  APICallError,
  consumeStream,
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
} from 'ai';
import { readChatInput } from '@/lib/chat-input';
import { getChatModel, INTERVIEWER_INSTRUCTIONS } from '@/lib/chat-model';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  const headers = {
    'Cache-Control': 'no-store, no-transform',
    'X-Request-Id': requestId,
  };
  const input = await readChatInput(request);
  if (!input.ok) {
    return Response.json({ error: input.error }, { status: input.status, headers });
  }
  const model = getChatModel();
  if (!model) {
    return Response.json({ error: 'model_not_configured' }, { status: 503, headers });
  }

  const messages = await convertToModelMessages(input.messages);
  const result = streamText({
    model,
    instructions: INTERVIEWER_INSTRUCTIONS,
    messages,
    providerOptions: {
      deepseek: input.thinking
        ? { thinking: { type: 'enabled' }, reasoningEffort: 'high' }
        : { thinking: { type: 'disabled' } },
    },
    maxOutputTokens: input.thinking ? 3072 : 512,
    timeout: input.thinking ? 60_000 : 30_000,
    maxRetries: 0,
    abortSignal: request.signal,
    onError({ error }) {
      console.error('chat_stream_error', {
        requestId,
        kind: error instanceof Error ? error.name : 'UnknownError',
        upstreamStatus: APICallError.isInstance(error) ? error.statusCode : undefined,
      });
    },
    onAbort() {
      console.info('chat_stream_abort', { requestId });
    },
  });

  return createUIMessageStreamResponse({
    headers,
    consumeSseStream: consumeStream,
    stream: toUIMessageStream({
      stream: result.stream,
      sendReasoning: input.thinking,
      onError: () => '面试官暂时无法生成答复，请稍后重试。',
    }),
  });
}