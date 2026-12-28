import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  formatConversationHistory,
  formatDocumentContext
} from '../component/Assistant/context.ts';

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

test('formats empty context as empty strings', () => {
  assert.equal(formatDocumentContext([], 'https://docs.example.com'), '');
  assert.equal(formatConversationHistory([]), '');
});
