import { marked } from 'marked';

import type { AssistantMessage } from './model';
import type { PagefindResult } from './search';

export const formatDocumentContext = (documents: PagefindResult[], baseURL: string) =>
  documents
    .slice(0, 3)
    .map(({ url, meta, plain_excerpt = '', content = '' }) => {
      const position = plain_excerpt ? content.indexOf(plain_excerpt.slice(0, 40)) : -1;
      const start = position < 0 ? 0 : Math.max(0, position - 50);

      return `${meta?.title || 'MobX 文档'}（${new URL(url, baseURL)}）：${plain_excerpt.slice(0, 200)}
${content.slice(start, start + 400)}`;
    })
    .join('\n\n');

export const formatConversationHistory = (messages: AssistantMessage[]) =>
  messages
    .slice(-4)
    .map(({ role, content }) => `${role === 'user' ? '用户' : '助手'}：${content.slice(0, 300)}`)
    .join('\n');

export function formatAnswerEvidence(
  answer: string,
  context: string,
  documents: PagefindResult[],
  baseURL: string
) {
  const normalize = (text: string) => text.replace(/\s+/g, ' ').trim();
  const source = normalize(context);
  let unmatched = false;

  marked.walkTokens(marked.lexer(answer), token => {
    if (
      (token.type === 'code' || token.type === 'codespan') &&
      typeof token.text === 'string' &&
      normalize(token.text) &&
      !source.includes(normalize(token.text))
    )
      unmatched = true;
  });

  const warning = !documents.length
    ? '未检索到参考文档，AI 回答可能不可靠。'
    : unmatched
      ? '部分代码或术语未在检索片段中找到，请核对参考文档。'
      : 'AI 回答可能有误，请核对参考文档。';
  const references = documents.slice(0, 3).map(({ meta, url }) => {
    const title = (meta?.title || 'MobX 文档').replace(/[\\[\]]/g, '\\$&');
    return `- [${title}](<${new URL(url, baseURL)}>)`;
  });

  return `\n\n> ${warning}${references.length ? `\n\n检索到的参考文档：\n${references.join('\n')}` : ''}`;
}
