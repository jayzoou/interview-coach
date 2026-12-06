import { DefaultChatTransport } from 'ai';

export const interviewTransport = new DefaultChatTransport({
  api: '/api/chat',
  prepareSendMessagesRequest({ id, messages, trigger, messageId, body }) {
    return {
      body: {
        ...body,
        id,
        trigger,
        messageId,
        messages: messages.map(({ id, role, parts }) => ({
          id,
          role,
          parts: parts.flatMap(part =>
            part.type === 'text' && part.text.trim()
              ? [{ type: 'text' as const, text: part.text }]
              : [],
          ),
        })),
      },
    };
  },
});