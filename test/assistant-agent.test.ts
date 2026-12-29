import assert from 'node:assert/strict';
import { test } from 'node:test';

import { MockLanguageModelV4 } from 'ai/test';

import { answerWithAgent, DocumentationSearchError } from '../component/Assistant/agent.ts';

type Part =
  Awaited<ReturnType<MockLanguageModelV4['doStream']>>['stream'] extends ReadableStream<infer T>
    ? T
    : never;

const usage = {
  inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 1, text: 1, reasoning: 0 }
};

const response = (parts: Part[], reason: 'stop' | 'tool-calls' = 'stop') => ({
  stream: new ReadableStream<Part>({
    start(controller) {
      controller.enqueue({ type: 'stream-start', warnings: [] });
      for (const part of parts) controller.enqueue(part);
      controller.enqueue({ type: 'finish', finishReason: { unified: reason, raw: reason }, usage });
      controller.close();
    }
  })
});

const text = (value: string): Part[] => [
  { type: 'text-start', id: 'text' },
  { type: 'text-delta', id: 'text', delta: value },
  { type: 'text-end', id: 'text' }
];

const call = (id: string, query: string): Part => ({
  type: 'tool-call',
  toolCallId: id,
  toolName: 'searchDocs',
  input: JSON.stringify({ query })
});

const document = (url: string) => ({ url, content: `文档内容 ${url}` });

test('uses bounded tool steps, replaces intermediate output, and keeps the final sources', async () => {
  const model = new MockLanguageModelV4({
    doStream: [
      response([call('one', 'first')], 'tool-calls'),
      response([...text('中间内容'), call('two', 'second')], 'tool-calls'),
      response(text('最终回答'))
    ]
  });
  const streams: Promise<string>[] = [];
  let resets = 0;
  const result = await answerWithAgent({
    model,
    question: '原问题',
    history: '用户：上一轮',
    baseURL: 'https://docs.example.com',
    search: async query =>
      query === '原问题' ? [document('/original/')] : [document(`/${query}/`)],
    onStream: stream => {
      if (stream) streams.push(Array.fromAsync(stream).then(chunks => chunks.join('')));
      else resets++;
    },
    onStatus: () => undefined
  });
  assert.equal(result.content, '最终回答');
  assert.deepEqual(
    result.documents.map(doc => doc.url),
    ['/original/', '/second/']
  );
  assert.match(result.context, /\/second\//);
  assert.doesNotMatch(result.context, /\/first\//);
  assert.deepEqual(await Promise.all(streams), ['中间内容', '最终回答']);
  assert.equal(resets, 1);
  assert.equal(model.doStreamCalls.length, 3);
  const finalPrompt = JSON.stringify(model.doStreamCalls[2].prompt);
  assert.match(finalPrompt, /\/second\//);
  assert.doesNotMatch(finalPrompt, /\/first\//);
});

test('falls back to a streamed document answer when the model does not call a tool', async () => {
  const model = new MockLanguageModelV4({
    doStream: [response(text('没有依据的回答')), response(text('检索后的回答'))]
  });
  const streams: Promise<string>[] = [];
  const result = await answerWithAgent({
    model,
    question: '问题',
    history: '',
    baseURL: 'https://docs.example.com',
    search: async () => [document('/api/')],
    onStream: stream => {
      if (stream) streams.push(Array.fromAsync(stream).then(chunks => chunks.join('')));
    },
    onStatus: () => undefined
  });
  assert.equal(result.content, '检索后的回答');
  assert.deepEqual(await Promise.all(streams), ['检索后的回答']);
  assert.deepEqual(
    result.documents.map(doc => doc.url),
    ['/api/']
  );
});

test('falls back after a tool search failure without losing the original search result', async () => {
  const model = new MockLanguageModelV4({
    doStream: [
      response([call('one', 'extra')], 'tool-calls'),
      response(text('忽略失败')),
      response(text('回退回答'))
    ]
  });
  const result = await answerWithAgent({
    model,
    question: '问题',
    history: '',
    baseURL: 'https://docs.example.com',
    search: async query => {
      if (query === 'extra') throw new Error('索引不可用');
      return [document('/original/')];
    },
    onStream: () => undefined,
    onStatus: () => undefined
  });
  assert.equal(result.content, '回退回答');
  assert.deepEqual(
    result.documents.map(doc => doc.url),
    ['/original/']
  );
});

test('surfaces an original search failure rather than treating it as a model failure', async () => {
  const model = new MockLanguageModelV4({ doStream: [response(text('未调用工具'))] });
  await assert.rejects(
    answerWithAgent({
      model,
      question: '问题',
      history: '',
      baseURL: 'https://docs.example.com',
      search: async () => {
        throw new Error('索引不可用');
      },
      onStream: () => undefined,
      onStatus: () => undefined
    }),
    DocumentationSearchError
  );
});

test('falls back when tool results are empty or the final answer is empty', async () => {
  for (const emptyDocuments of [true, false]) {
    const model = new MockLanguageModelV4({
      doStream: [
        response([call('one', 'query')], 'tool-calls'),
        response(emptyDocuments ? text('无依据') : []),
        response(text('回退回答'))
      ]
    });
    const result = await answerWithAgent({
      model,
      question: '问题',
      history: '',
      baseURL: 'https://docs.example.com',
      search: async () => (emptyDocuments ? [] : [document('/api/')]),
      onStream: () => undefined,
      onStatus: () => undefined
    });
    assert.equal(result.content, '回退回答');
    assert.equal(result.documents.length, emptyDocuments ? 0 : 1);
  }
});

test('propagates model stream errors for device fallback', async () => {
  const failure = new Error('模型错误');
  const model = new MockLanguageModelV4({
    doStream: [response([{ type: 'error', error: failure }])]
  });
  await assert.rejects(
    answerWithAgent({
      model,
      question: '问题',
      history: '',
      baseURL: 'https://docs.example.com',
      search: async () => [],
      onStream: () => undefined,
      onStatus: () => undefined
    }),
    failure
  );
});
