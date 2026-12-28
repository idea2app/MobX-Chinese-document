import type { AssistantMessage } from './model';
import type { PagefindResult } from './search';

export const formatDocumentContext = (documents: PagefindResult[], baseURL: string) =>
  documents
    .slice(0, 3)
    .map(
      ({ url, meta, plain_excerpt, content }) =>
        `${meta?.title || 'MobX 文档'}（${new URL(url, baseURL)}）：${plain_excerpt?.slice(0, 200) || ''}
${content?.slice(0, 400) || ''}`
    )
    .join('\n\n');

export const formatConversationHistory = (messages: AssistantMessage[]) =>
  messages
    .slice(-4)
    .map(({ role, content }) => `${role === 'user' ? '用户' : '助手'}：${content.slice(0, 300)}`)
    .join('\n');
