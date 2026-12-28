import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  formatAnswerEvidence,
  formatConversationHistory,
  formatDocumentContext
} from '../component/Assistant/context.ts';
import { renderMarkdown } from '../component/markdown.ts';

test('limits document count and text while retaining package information', () => {
  const documents = Array.from({ length: 5 }, (_, index) => ({
    url: `/doc-${index}/`,
    meta: { title: `文档 ${index}` },
    plain_excerpt: '摘'.repeat(250),
    content: `npm install mobx-restful ${'内'.repeat(500)}`
  }));
  const context = formatDocumentContext(documents, 'https://docs.example.com');
  const sections = context.split('\n\n');

  assert.equal(sections.length, 3);
  assert.match(sections[0], /npm install mobx-restful/);
  assert.doesNotMatch(context, /\/doc-3\//);

  for (const section of sections) {
    const [header, body] = section.split('\n');

    assert.equal(header.split('）：')[1].length, 200);
    assert.equal(body.length, 400);
  }
});

test('resolves document links against the current site', () => {
  const context = formatDocumentContext(
    [
      { url: '/ecosystem/mobx-restful/', meta: { title: 'MobX-RESTful' } },
      { url: 'https://other.example.com/document/#section' }
    ],
    'https://docs.example.com'
  );
  assert.match(context, /MobX-RESTful（https:\/\/docs\.example\.com\/ecosystem\/mobx-restful\/）/);
  assert.match(context, /https:\/\/other\.example\.com\/document\/#section/);
});

test('selects content around the Pagefind excerpt while preserving the length limit', () => {
  const excerpt = '这是命中内容'.repeat(10);
  const content = `${'前'.repeat(600)}${excerpt}关键依据${'后'.repeat(500)}`;
  const result = formatDocumentContext(
    [{ url: '/api/', plain_excerpt: excerpt, content }],
    'https://docs.example.com'
  );
  const [, body] = result.split('\n');

  assert.equal(body, content.slice(550, 950));
  assert.match(body, /关键依据/);
});

test('falls back to the beginning when an excerpt is absent or not found', () => {
  const content = `${'前'.repeat(400)}其他内容`;
  const result = formatDocumentContext(
    [
      { url: '/one/', content },
      { url: '/two/', plain_excerpt: '找不到的片段', content }
    ],
    'https://docs.example.com'
  );
  for (const section of result.split('\n\n'))
    assert.equal(section.split('\n')[1], content.slice(0, 400));
});

test('keeps only the latest four history messages and limits each message', () => {
  const messages = Array.from({ length: 6 }, (_, index) => ({
    id: String(index),
    role: index % 2 ? ('assistant' as const) : ('user' as const),
    content: `${index}${'文'.repeat(350)}`
  }));
  const lines = formatConversationHistory(messages).split('\n');

  assert.equal(lines.length, 4);
  assert.match(lines[0], /^用户：2/);
  assert.match(lines[3], /^助手：5/);
  for (const line of lines) assert.equal(line.split('：')[1].length, 300);
});

test('shows references and warns about code not present in the retrieved context', () => {
  const documents = [{ url: '/api/', meta: { title: 'API [参考]' } }];
  const evidence = formatAnswerEvidence(
    '使用 `@GET`：\n\n```js\ncreateModel();\n```',
    '文档内容：observable',
    documents,
    'https://docs.example.com'
  );
  assert.match(evidence, /未在检索片段中找到/);
  assert.match(renderMarkdown(evidence), /href="https:\/\/docs\.example\.com\/api\/"/);
  assert.match(renderMarkdown(evidence), /API \[参考\]/);
});

test('does not treat matching code as unmatched and still advises checking the documents', () => {
  const evidence = formatAnswerEvidence(
    '使用 `observable.map`。\n\n```js\nmap.set("a", 1);\n```',
    'observable.map 示例：map.set("a", 1);',
    [{ url: '/api/' }],
    'https://docs.example.com'
  );
  assert.doesNotMatch(evidence, /未在检索片段中找到/);
  assert.match(evidence, /AI 回答可能有误/);
  assert.match(
    formatAnswerEvidence('回答', '', [], 'https://docs.example.com'),
    /未检索到参考文档/
  );
});

test('does not include displayed evidence in conversation history', () => {
  const history = formatConversationHistory([
    { id: '1', role: 'assistant', content: '回答', evidence: '参考文档和提醒' }
  ]);
  assert.equal(history, '助手：回答');
});

test('formats empty context as empty strings', () => {
  assert.equal(formatDocumentContext([], 'https://docs.example.com'), '');
  assert.equal(formatConversationHistory([]), '');
});
