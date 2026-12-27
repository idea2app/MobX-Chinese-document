import { action, flow, observable, runInAction } from 'mobx';
import { ListModel, persistList, type RESTClient } from 'mobx-restful';

interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface PagefindResult {
  url: string;
  plain_excerpt?: string;
  meta?: { title?: string };
}

interface PagefindSearchIndex {
  search(query: string): Promise<{ results: { data(): Promise<PagefindResult> }[] }>;
}

@persistList({ storeKey: 'mobx-document-assistant' })
export class AssistantModel extends ListModel<AssistantMessage> {
  client = {} as RESTClient;
  baseURI = '/';
  declare restored?: Promise<void>;

  @observable accessor prompt = '';
  @observable accessor loading = false;
  @observable accessor status = '';
  @observable accessor error: string | undefined = undefined;

  async loadPage(pageIndex: number, pageSize: number) {
    const messages = this.allItems;

    return {
      pageData: messages.slice((pageIndex - 1) * pageSize, pageIndex * pageSize),
      totalCount: messages.length
    };
  }

  @action
  addMessage(message: AssistantMessage) {
    this.setMessages([...this.allItems, message]);
  }

  @action
  updateMessage(id: string, content: string) {
    this.setMessages(
      this.allItems.map(message => (message.id === id ? { ...message, content } : message))
    );
  }

  clearConversation = flow(function* (this: AssistantModel) {
    if (this.restored) yield this.restored;

    if (!this.loading) this.clearList();
  });

  private setMessages(messages: AssistantMessage[]) {
    this.pageIndex = 1;
    this.pageSize = Math.max(messages.length, 1);
    this.totalCount = messages.length;
    this.pageList = messages.length ? [messages] : [];
  }

  ask = flow(function* (this: AssistantModel, question = this.prompt) {
    const text = question.trim();

    if (!text) return;

    if (this.restored) yield this.restored;

    if (this.loading) return;

    this.prompt = '';
    this.error = undefined;
    this.loading = true;
    this.status = '正在检索相关文档…';
    this.addMessage({ id: crypto.randomUUID(), role: 'user', content: text });

    try {
      const indexURL = new URL('/pagefind/pagefind.js', location.origin).href;
      const pagefind = (yield import(/* @vite-ignore */ indexURL)) as PagefindSearchIndex;
      const search = yield pagefind.search(text);
      const documents: PagefindResult[] = yield Promise.all(
        search.results
          .slice(0, 5)
          .map((result: { data(): Promise<PagefindResult> }) => result.data())
      );
      const context = documents
        .map(
          ({ url, meta, plain_excerpt }) =>
            `${meta?.title || 'MobX 文档'}（${url}）：${plain_excerpt || ''}`
        )
        .join('\n\n');
      const [{ webLLM }, { streamText }] = yield Promise.all([
        import('@browser-ai/web-llm'),
        import('ai')
      ]);
      const model = webLLM('Qwen3-0.6B-q4f16_1-MLC');
      const availability = yield model.availability();

      if (availability === 'unavailable')
        throw new Error('当前浏览器或设备不支持 WebGPU，无法运行本地 AI 模型。');

      if (availability === 'downloadable') {
        this.status = '正在下载本地 AI 模型…';
        yield model.createSessionWithProgress((progress: number) =>
          runInAction(() => (this.status = `正在下载本地 AI 模型 ${Math.round(progress * 100)}%…`))
        );
      }

      this.status = '正在准备本地 AI…';
      const answer = { id: crypto.randomUUID(), role: 'assistant' as const, content: '' };
      const history = this.allItems
        .slice(0, -1)
        .slice(-6)
        .map(
          ({ role, content }) => `${role === 'user' ? '用户' : '助手'}：${content.slice(0, 2000)}`
        )
        .join('\n');

      this.addMessage(answer);
      this.status = '正在生成回答…';

      const stream = streamText({
        model,
        prompt: `你是 MobX 中文文档助手。请使用中文回答，并根据下面的文档内容回答用户问题。若文档没有足够信息，请明确说明。\n\n对话历史：\n${history || '无'}\n\n文档内容：\n${context || '没有找到相关文档。'}\n\n用户问题：${text}`
      }).textStream[Symbol.asyncIterator]();
      let content = '';

      while (true) {
        const { done, value } = yield stream.next();

        if (done) break;

        content += value;
        this.updateMessage(answer.id, content);
      }
    } catch (error) {
      this.error = error instanceof Error ? error.message : String(error);
    } finally {
      this.loading = false;
      this.status = '';
    }
  });
}
