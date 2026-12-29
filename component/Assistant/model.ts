import 'core-js/actual/array/from-async';

import { action, flow, observable, observableRef, runInAction } from 'mobx';
import { ListModel, persistList, toggle, waitFor, type RESTClient } from 'mobx-restful';
import type { TransformersJSLanguageModel } from '@browser-ai/transformers-js';
import { cache } from 'web-utility';

import '../../lib/ReadableStream';
import { modelFiles, modelId } from './assets';
import { formatAnswerEvidence, formatConversationHistory } from './context';
import { searchDocumentation, type PagefindSearchIndex } from './search';

export interface AssistantMessage extends Record<'id' | 'content', string> {
  role: 'user' | 'assistant';
  evidence?: string;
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
  @observable accessor downloadComplete = false;
  @observableRef accessor stream: { id: string; value: ReadableStream<string> } | undefined;
  readonly modelFiles = modelFiles;

  private model?: TransformersJSLanguageModel;
  private modelDevice?: 'webgpu' | 'wasm';
  private modelWorker?: Worker;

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

  startDownload = cache(
    clear => (this.downloadComplete ? Promise.resolve() : this.downloadAssets()).finally(clear),
    '本地 AI 模型下载'
  );

  private downloadAssets = flow(function* (this: AssistantModel) {
    this.downloadError = undefined;
    this.downloadStatus = '正在准备模型下载……';
    try {
      if (!navigator.storage?.getDirectory)
        throw new Error('当前浏览器不支持 OPFS，无法保存本地 AI 模型。');

      const persistent = navigator.storage.persist
        ? yield* waitFor(navigator.storage.persist())
        : false;
      this.storageWarning = persistent
        ? ''
        : '浏览器未启用持久存储（部分浏览器会自动决定，不显示授权弹窗），模型缓存可能被自动清理。';

      const { downloadModel } = yield* waitFor(import('./download'));
      yield downloadModel((loaded, total) =>
        runInAction(
          () =>
            (this.downloadStatus = `正在下载本地 AI 模型 ${Math.floor((loaded / total) * 100)}%……`)
        )
      );
      this.downloadStatus = '';
      this.storageWarning = '';
      this.downloadComplete = true;
    } catch (error) {
      this.downloadStatus = '';
      this.downloadError = error instanceof Error ? error.message : String(error);
      throw error;
    }
  });

  private prepareModel = flow(function* (this: AssistantModel, wasmOnly = false) {
    if (this.model) return this.model;

    yield this.startDownload();

    const { transformersJS } = yield* waitFor(import('@browser-ai/transformers-js'));
    const devices: ('webgpu' | 'wasm')[] = [];

    try {
      const gpu = navigator.gpu as NavigatorGPU['gpu'] | undefined;
      if (!wasmOnly && gpu && (yield gpu.requestAdapter())) devices.push('webgpu');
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
        this.modelDevice = device;
        this.modelWorker = worker;
        return model;
      } catch (error) {
        worker.terminate();
        if (device === 'wasm') throw error;

        console.warn('WebGPU 模型初始化失败，将使用 WebAssembly。', error);
      }
    }
    throw new Error('无法初始化本地 AI 模型。');
  });

  private async searchDocuments(text: string, previousQuestion?: string) {
    const indexURL = new URL('/pagefind/pagefind.js', location.origin).href;
    const pagefind = (await import(/* @vite-ignore */ indexURL)) as PagefindSearchIndex;

    return searchDocumentation(pagefind, text, previousQuestion);
  }

  @toggle('uploading')
  ask = flow(function* (this: AssistantModel, question: string) {
    const text = question.trim();

    if (!text || this.uploading > 1 || this.downloading > 0) return;

    yield this.restored;
    this.clearCurrent();
    this.status = '正在准备本地 AI……';
    const previousQuestion = this.allItems.findLast(({ role }) => role === 'user')?.content;
    this.addMessage({ id: crypto.randomUUID(), role: 'user', content: text });

    try {
      const { answerWithAgent, DocumentationSearchError } = yield* waitFor(import('./agent'));
      let model = yield* waitFor(this.prepareModel());

      this.status = '正在思考并检索文档……';
      const answer = { id: crypto.randomUUID(), role: 'assistant' as const, content: '' };
      const history = formatConversationHistory(this.allItems.slice(0, -1));
      this.addMessage(answer);

      for (;;) {
        try {
          const { content, context, documents } = yield* waitFor(
            answerWithAgent({
              model,
              question: text,
              previousQuestion,
              history,
              baseURL: location.origin,
              search: this.searchDocuments.bind(this),
              onStream: value =>
                runInAction(() => (this.stream = value ? { id: answer.id, value } : undefined)),
              onStatus: status => runInAction(() => (this.status = status))
            })
          );
          const evidence = formatAnswerEvidence(content, context, documents, location.origin);
          this.changeOne({ content, evidence }, answer.id, true);
          break;
        } catch (error) {
          if (error instanceof DocumentationSearchError) throw error;
          const useWasm = this.modelDevice === 'webgpu';
          this.modelWorker?.terminate();
          this.model = undefined;
          this.modelDevice = undefined;
          this.modelWorker = undefined;
          this.stream = undefined;
          if (!useWasm) throw error;

          console.warn('WebGPU 推理失败，将使用 WebAssembly。', error);
          model = yield* waitFor(this.prepareModel(true));
        }
      }
    } catch (error) {
      this.error = error instanceof Error ? error.message : String(error);
    } finally {
      this.stream = undefined;
      this.status = '';
    }
  });
}
