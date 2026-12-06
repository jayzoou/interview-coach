import { deepSeek } from '@ai-sdk/deepseek';
import { APICallError, generateText, streamText } from 'ai';
import { performance } from 'node:perf_hooks';

const mode = process.argv[2] ?? 'once';
const options = {
  model: deepSeek('deepseek-flash'),
  instructions: '你是资深前端面试官。用中文给出简洁、准确的回答。',
  prompt: '用三条简短要点说明 React 中的列表 key 有什么作用。',
  providerOptions: { deepseek: { thinking: { type: 'disabled' } } },
  maxOutputTokens: 256,
  maxRetries: 0,
  timeout: 30_000,
};

const started = performance.now();
try {
  if (mode === 'once') {
    const result = await generateText(options);
    console.log(result.text);
  } else if (mode === 'stream') {
    let firstTextMs;
    const result = streamText({ ...options, onError() {} });
    for await (const delta of result.textStream) {
      if (!delta) continue;
      firstTextMs ??= Math.round(performance.now() - started);
      process.stdout.write(delta);
    }
    console.log('\n首段正文耗时', firstTextMs ?? '未收到');
  } else {
    throw new Error('模式只能是 once 或 stream');
  }
  console.log('调用结束耗时', Math.round(performance.now() - started), 'ms');
} catch (error) {
  if (APICallError.isInstance(error)) {
    console.error('模型调用失败', { status: error.statusCode });
  } else {
    console.error('调用失败', error instanceof Error ? error.name : 'UnknownError');
  }
  process.exitCode = 1;
}