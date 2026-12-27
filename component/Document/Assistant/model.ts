import { action, flow, observable, runInAction } from 'mobx';
import { ListModel, persistList, type RESTClient } from 'mobx-restful';
import type { TransformersJSLanguageModel } from '@browser-ai/transformers-js';

import { modelFiles, modelId } from './assets';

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
  @observable accessor downloadStatus = '';
  @observable accessor downloadError: string | undefined = undefined;
  @observable accessor storageWarning = '';
  readonly modelFiles = modelFiles;

  private model?: TransformersJSLanguageModel;
  private downloadPromise?: Promise<void>;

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

  startDownload() {
    if (!this.downloadPromise) {
      this.downloadPromise = this.downloadAssets()
        .catch(error => {
          runInAction(() => {
            this.downloadStatus = '';
            this.downloadError = error instanceof Error ? error.message : String(error);
          });
          throw error;
        })
        .finally(() => {
          this.downloadPromise = undefined;
        });
    }
    return this.downloadPromise;
  }

  private async downloadAssets() {
    runInAction(() => {
      this.downloadError = undefined;
      this.downloadStatus = '正在准备模型下载…';
    });
    if (!navigator.storage?.getDirectory)
      throw new Error('当前浏览器不支持 OPFS，无法保存本地 AI 模型。');

    const persistent = await navigator.storage.persist?.();
    runInAction(
      () =>
        (this.storageWarning = persistent
          ? ''
          : '浏览器未授予永久存储权限，模型缓存可能被自动清理。')
    );

    const { downloadModel } = await import('./download');
    await downloadModel((loaded, total) =>
      runInAction(
        () => (this.downloadStatus = `正在下载本地 AI 模型 ${Math.floor((loaded / total) * 100)}%…`)
      )
    );
    runInAction(() => (this.downloadStatus = '本地 AI 模型下载完成。'));
  }

  private async prepareModel() {
    if (this.model) return this.model;

    await this.startDownload();
    const { transformersJS } = await import('@browser-ai/transformers-js');
    const devices: ('webgpu' | 'wasm')[] = [];

    const gpu = navigator.gpu;
    if (
      typeof gpu === 'object' &&
      gpu !== null &&
      'requestAdapter' in gpu &&
      typeof gpu.requestAdapter === 'function'
    ) {
      try {
        if (await gpu.requestAdapter()) devices.push('webgpu');
      } catch (error) {
        console.warn('无法获取 WebGPU 设备，将使用 WebAssembly。', error);
      }
    }
    devices.push('wasm');

    for (const device of devices) {
      const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
      const model = transformersJS(modelId, { worker, device, dtype: 'q4' });

      try {
        runInAction(() => (this.status = `正在使用 ${device} 加载本地 AI 模型…`));
        let onWorkerError: (event: ErrorEvent) => void = () => undefined;
        const workerError = new Promise<never>((_, reject) => {
          onWorkerError = event => reject(new Error(`AI Worker 加载失败：${event.message}`));
          worker.addEventListener('error', onWorkerError);
        });
        try {
          await Promise.race([model.createSessionWithProgress(), workerError]);
        } finally {
          worker.removeEventListener('error', onWorkerError);
        }
        this.model = model;
        return model;
      } catch (error) {
        worker.terminate();
        if (device === 'wasm') throw error;
        console.warn('WebGPU 模型初始化失败，将使用 WebAssembly。', error);
      }
    }
    throw new Error('无法初始化本地 AI 模型。');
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
      const { streamText } = yield import('ai');
      const model: TransformersJSLanguageModel = yield this.prepareModel();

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
        maxOutputTokens: 512,
        providerOptions: { 'transformers-js': { enableThinking: false } },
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
