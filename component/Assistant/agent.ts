import { isStepCount, jsonSchema, streamText, tool, ToolLoopAgent, type LanguageModel } from 'ai';

import { formatDocumentContext } from './context.ts';
import type { PagefindResult } from './search.ts';

interface AnswerOptions {
  model: LanguageModel;
  question: string;
  previousQuestion?: string;
  history: string;
  baseURL: string;
  search: (query: string, previousQuestion?: string) => Promise<PagefindResult[]>;
  onStream: (stream?: ReadableStream<string>) => void;
  onStatus: (status: string) => void;
}

export class DocumentationSearchError extends Error {
  constructor(error: unknown) {
    super(`文档检索失败：${error instanceof Error ? error.message : String(error)}`, {
      cause: error
    });
  }
}

export async function answerWithAgent({
  model,
  question,
  previousQuestion,
  history,
  baseURL,
  search,
  onStream,
  onStatus
}: AnswerOptions) {
  const searchSafely = async (query: string) => {
    try {
      return await search(query, previousQuestion);
    } catch (error) {
      throw new DocumentationSearchError(error);
    }
  };
  let initialDocuments: Promise<PagefindResult[]> | undefined;
  const searchOriginal = () => (initialDocuments ??= searchSafely(question));
  let documents: PagefindResult[] = [];
  let context = '';
  let calls = 0;
  let failed = false;
  const results = new Map<string, { documents: PagefindResult[]; context: string }>();
  const agent = new ToolLoopAgent({
    model,
    maxOutputTokens: 512,
    providerOptions: { 'transformers-js': { enableThinking: false } },
    instructions:
      '你是 MobX 中文文档助手。先使用 searchDocs 查询。只依据工具返回的原文，用中文简短直接回答问题；不要编造 API、命令、示例或其他步骤，不确定就说文档未提及。需要比较不同概念时可再次搜索。最多搜索两次。',
    tools: {
      searchDocs: tool({
        description: '搜索 MobX 中文文档。输入需要查询的关键词，返回原文片段和网址。',
        inputSchema: jsonSchema<{ query: string }>({
          type: 'object',
          properties: { query: { type: 'string', description: '关键词' } },
          required: ['query'],
          additionalProperties: false
        }),
        execute: async ({ query }, { toolCallId }) => {
          if (calls++ >= 2) return '搜索次数已达上限。';
          onStatus('正在检索相关文档……');
          const original = await searchOriginal();
          const extra = await searchSafely(query);
          const merged = [...original.slice(0, 2), ...extra, ...original];
          const found = merged
            .filter((doc, index) => merged.findIndex(item => item.url === doc.url) === index)
            .slice(0, 3);
          const excerpts = found
            .map(doc => formatDocumentContext([doc], baseURL).slice(0, 560))
            .join('\n\n');
          results.set(toolCallId, { documents: found, context: excerpts });
          if (!excerpts) return '未找到相关文档。';
          return `${excerpts}\n\n用户原问题：${question}\n请只回答原问题，直接引用文档中的准确内容。未明确提及的细节不要补充。`;
        }
      })
    },
    stopWhen: isStepCount(3),
    prepareStep: ({ stepNumber, messages }) =>
      stepNumber < 2 ? {} : { activeTools: [], messages: [messages[0], ...messages.slice(-2)] }
  });
  const result = await agent.stream({
    prompt: `对话历史：\n${history || '无'}\n\n用户问题：${question}\n先调用 searchDocs，再根据资料回答。`
  });
  let content = '';
  let active:
    { controller?: ReadableStreamDefaultController<string>; cancelled: boolean } | undefined;
  let displaying = false;
  let stepCalledTool = false;
  let stepResults: { documents: PagefindResult[]; context: string }[] = [];
  const closeStream = () => {
    if (active?.controller && !active.cancelled) active.controller.close();
    active = undefined;
  };
  try {
    for await (const event of result.fullStream) {
      if (event.type === 'start-step') {
        closeStream();
        content = '';
        displaying = false;
        stepCalledTool = false;
        stepResults = [];
      } else if (event.type === 'text-delta') {
        content += event.text;
        if (documents.length && !failed && !stepCalledTool) {
          if (!displaying) {
            const current: {
              controller?: ReadableStreamDefaultController<string>;
              cancelled: boolean;
            } = {
              cancelled: false
            };
            const stream = new ReadableStream<string>({
              start(value) {
                current.controller = value;
              },
              cancel() {
                current.cancelled = true;
              }
            });
            active = current;
            displaying = true;
            onStatus('正在生成回答……');
            onStream(stream);
          }
          if (active && !active.cancelled) active.controller?.enqueue(event.text);
        }
      } else if (event.type === 'tool-call') {
        stepCalledTool = true;
        if (displaying) {
          closeStream();
          displaying = false;
          onStream();
        }
      } else if (event.type === 'tool-result') {
        const found = results.get(event.toolCallId);
        if (found) {
          stepResults.push(found);
          context = stepResults
            .map(result => result.context)
            .filter(Boolean)
            .join('\n\n');
          const merged = stepResults.flatMap(result => result.documents);
          documents = merged.filter(
            (doc, index) => merged.findIndex(item => item.url === doc.url) === index
          );
        }
      } else if (event.type === 'tool-error') {
        failed = true;
        console.warn('文档检索工具调用失败，将使用单次检索回答。', event.error);
      } else if (event.type === 'error') {
        throw event.error;
      } else if (event.type === 'abort') {
        throw new Error('本地 AI 生成已中断。');
      }
    }
  } finally {
    closeStream();
  }
  if (calls && !failed && !stepCalledTool && documents.length && content.trim())
    return { content, context, documents };

  onStream();
  onStatus('正在检索相关文档……');
  documents = (await searchOriginal()).slice(0, 3);
  context = formatDocumentContext(documents, baseURL);
  let streamError: unknown;
  const fallback = streamText({
    model,
    maxOutputTokens: 512,
    providerOptions: { 'transformers-js': { enableThinking: false } },
    prompt: `你是 MobX 中文文档助手。请使用中文回答，并根据下面的文档内容回答用户问题。文档中有适用的库或包时，请明确介绍其名称并附上站内文档链接。若文档没有足够信息，请明确说明。

对话历史：
${history || '无'}

文档内容：
${context || '没有找到相关文档。'}

用户问题：${question}`,
    onError: ({ error }) => (streamError = error)
  });
  const [display, storage] = fallback.textStream.tee();
  onStream(display);
  onStatus('正在生成回答……');
  content = (await Array.fromAsync(storage)).join('');
  if (streamError) throw streamError;
  if (!content.trim()) throw new Error('本地 AI 未生成回答。');
  return { content, context, documents };
}
