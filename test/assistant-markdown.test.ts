import assert from 'node:assert/strict';
import { test } from 'node:test';

import { renderMarkdown } from '../component/markdown.ts';

test('renders Markdown and removes unsafe HTML and URLs', () => {
  const html = renderMarkdown(
    '# 标题\n\n**重点** [文档](/ecosystem/mobx-restful/)\n\n```ts\nconst x = 1;\n```\n\n<script>alert(1)</script><img src="x" onerror="alert(1)"> [bad](javascript:alert(1))'
  );
  assert.match(html, /<h1>标题<\/h1>/);
  assert.match(html, /<strong>重点<\/strong>/);
  assert.match(html, /href="\/ecosystem\/mobx-restful\/"/);
  assert.match(html, /<code class="language-ts">/);
  assert.doesNotMatch(html, /<script|onerror|href="javascript:/i);
});

test('renders GFM autolinks, tables, strikethrough and disabled task checkboxes', () => {
  const html = renderMarkdown(
    'https://example.com/doc/\n\n~~过时~~\n\n| 文档 | 说明 |\n| --- | --- |\n| MobX | 状态管理 |\n\n- [x] 完成\n- [ ] 待办\n\n<input type="text" onfocus="alert(1)">'
  );
  assert.match(html, /<a href="https:\/\/example\.com\/doc\/">https:\/\/example\.com\/doc\/<\/a>/);
  assert.match(html, /<del>过时<\/del>/);
  assert.match(html, /<table>/);
  assert.match(html, /<input checked="" disabled="" type="checkbox">/);
  assert.match(html, /<input disabled="" type="checkbox">/);
  assert.doesNotMatch(html, /type="text"|onfocus/);
});
