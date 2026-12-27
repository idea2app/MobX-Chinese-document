import 'core-js/actual/array/from-async';

import { action, flow, observable, observableRef, runInAction } from 'mobx';
import { ListModel, persistList, toggle, waitFor, type RESTClient } from 'mobx-restful';
import type { TransformersJSLanguageModel } from '@browser-ai/transformers-js';
import { cache } from 'web-utility';

import '../../../lib/ReadableStream';
import { modelFiles, modelId } from './assets';

export interface AssistantMessage extends Record<'id' | 'content', string> {
  role: 'user' | 'assistant';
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
  declare restored: Promise<void>;

  @observable accessor status = '';
  @observable accessor error: string | undefined = undefined;
  @observable accessor downloadStatus = '';
  @observable accessor downloadError: string | undefined = undefined;
  @observable accessor storageWarning = '';
  @observableRef accessor stream: { id: string; value: ReadableStream<string> } | undefined;
  readonly modelFiles = modelFiles;

  private model?: TransformersJSLanguageModel;

  async loadPage(pageIndex: number, pageSize: number) {
    const messages = this.allItems;

    return {
      pageData: messages.slice((pageIndex - 1) * pageSize, pageIndex * pageSize),
      totalCount: messages.length
    };
  }

  @action
  clearCurrent() {
    super.clearCurrent();
    this.error = undefined;
    this.status = '';
  }

  async clearList() {
    await this.restored;

    if (!this.uploading) return super.clearList();
  }

  @action
  addMessage(message: AssistantMessage) {
    const allItems = [...this.allItems, message];
    const { length } = allItems;

    this.restoreList({ allItems, pageIndex: 1, pageSize: length, totalCount: length });
  }

  startDownload = cache(clear => this.downloadAssets().finally(clear), '本地 AI 模型下载');

  private downloadAssets = flow(function* (this: AssistantModel) {
    this.downloadError = undefined;
    this.downloadStatus = '正在准备模型下载……';
    try {
      if (!navigator.storage?.getDirectory)
        throw new Error('当前浏览器不支持 OPFS，无法保存本地 AI 模型。');

      const persistent = navigator.storage.persist
        ? yield* waitFor(navigator.storage.persist())
        : false;
      this.storageWarning = persistent ? '' : '浏览器未授予永久存储权限，模型缓存可能被自动清理。';

      const { downloadModel } = yield* waitFor(import('./download'));
      yield downloadModel((loaded, total) =>
        runInAction(
          () =>
            (this.downloadStatus = `正在下载本地 AI 模型 ${Math.floor((loaded / total) * 100)}%……`)
        )
      );
      this.downloadStatus = '本地 AI 模型下载完成。';
    } catch (error) {
      this.downloadStatus = '';
      this.downloadError = error instanceof Error ? error.message : String(error);
      throw error;
    }
  });

  private prepareModel = flow(function* (this: AssistantModel) {
    if (this.model) return this.model;

    yield this.startDownload();

    const { transformersJS } = yield* waitFor(import('@browser-ai/transformers-js'));
    const devices: ('webgpu' | 'wasm')[] = [];

    try {
      const gpu = navigator.gpu as NavigatorGPU['gpu'] | undefined;
      if (gpu && (yield gpu.requestAdapter())) devices.push('webgpu');
    } catch (error) {
      console.warn('无法获取 WebGPU 设备，将使用 WebAssembly。', error);
    }
    devices.push('wasm');

    for (const device of devices) {
      const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
      const model = transformersJS(modelId, { worker, device, dtype: 'q4' });

      try {
        this.status = `正在使用 ${device} 加载本地 AI 模型……`;

        let onWorkerError: (event: ErrorEvent) => void = () => undefined;
        const workerError = new Promise<never>((_, reject) => {
          onWorkerError = event => reject(new Error(`AI Worker 加载失败：${event.message}`));
          worker.addEventListener('error', onWorkerError);
        });
        try {
          yield Promise.race([model.createSessionWithProgress(), workerError]);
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
  });

  private async searchDocuments(text: string) {
    const indexURL = new URL('/pagefind/pagefind.js', location.origin).href;
    const pagefind = (await import(/* @vite-ignore */ indexURL)) as PagefindSearchIndex;
    const search = await pagefind.search(text);
    const documents = await Promise.all(search.results.slice(0, 5).map(result => result.data()));

    return documents
      .map(
        ({ url, meta, plain_excerpt }) =>
          `${meta?.title || 'MobX 文档'}（${url}）：${plain_excerpt || ''}`
      )
      .join('\n\n');
  }

  @toggle('uploading')
  ask = flow(function* (this: AssistantModel, question: string) {
    const text = question.trim();

    if (!text || this.uploading > 1 || this.downloading > 0) return;

    yield this.restored;
    this.clearCurrent();
    this.status = '正在检索相关文档……';
    this.addMessage({ id: crypto.randomUUID(), role: 'user', content: text });

    try {
      const context = yield* waitFor(this.searchDocuments(text));
      const { streamText } = yield* waitFor(import('ai'));
      const model = yield* waitFor(this.prepareModel());

      this.status = '正在准备本地 AI……';
      const answer = { id: crypto.randomUUID(), role: 'assistant' as const, content: '' };
      const history = this.allItems
        .slice(0, -1)
        .slice(-6)
        .map(
          ({ role, content }) => `${role === 'user' ? '用户' : '助手'}：${content.slice(0, 2000)}`
        )
        .join('\n');
      const prompt = `你是 MobX 中文文档助手。请使用中文回答，并根据下面的文档内容回答用户问题。若文档没有足够信息，请明确说明。

对话历史：
${history || '无'}

文档内容：
${context || '没有找到相关文档。'}

用户问题：${text}`;

      const { textStream } = streamText({
        model,
        maxOutputTokens: 512,
        providerOptions: { 'transformers-js': { enableThinking: false } },
        prompt
      });
      const [display, storage] = textStream.tee();

      this.stream = { id: answer.id, value: display };
      this.addMessage(answer);
      this.status = '正在生成回答……';

      const chunks = yield* waitFor(Array.fromAsync(storage));

      this.changeOne({ content: chunks.join('') }, answer.id, true);
    } catch (error) {
      this.error = error instanceof Error ? error.message : String(error);
    } finally {
      this.stream = undefined;
      this.status = '';
    }
  });
}
