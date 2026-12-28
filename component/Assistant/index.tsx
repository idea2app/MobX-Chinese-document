'use client';

import { observer } from 'mobx-react';
import { Button, CloseButton, Dialog, FormGhost, Icon } from 'idea-react';
import { type FormEvent, Component, createRef } from 'react';
import { formToJSON } from 'web-utility';

import { AssistantModel } from './model';
import { Message } from './Message';
import styles from './index.module.less';

@observer
export class DocumentAssistant extends Component {
  dialog = createRef<Dialog>();
  content = createRef<HTMLDivElement>();
  model = new AssistantModel();

  scrollToBottom = () => {
    const element = this.content.current;
    if (element) element.scrollTop = element.scrollHeight;
  };

  open = () => {
    this.dialog.current?.show();
    void this.model.startDownload();
  };

  close = () => this.dialog.current?.close();

  handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;
    const { prompt } = formToJSON<{ prompt?: string }>(form);
    if (!prompt?.trim() || this.model.uploading) return;

    void this.model.ask(prompt);
    form.reset();
  };

  renderHeader() {
    const { model } = this;

    return (
      <header className="d-flex align-items-center justify-content-between gap-3 p-4 border-bottom">
        <div>
          <strong>MobX 文档问答</strong>
          <p className="mb-0 mt-1 fg-2 text-sm">使用浏览器本地 AI，根据文档索引回答</p>
        </div>
        <div className="d-flex align-items-center gap-3">
          <Button
            className="p-0 text-sm"
            variant="link"
            disabled={model.uploading > 0}
            onClick={() => model.clearList()}
          >
            清空
          </Button>
          <CloseButton aria-label="关闭问答" onClick={this.close} />
        </div>
      </header>
    );
  }

  renderContent() {
    const { model } = this;
    const {
      status,
      allItems,
      modelFiles,
      downloadStatus,
      storageWarning,
      downloadError,
      downloadComplete,
      error
    } = model;

    return (
      <div ref={this.content} className="overflow-y-auto p-4" style={{ maxHeight: '55vh' }}>
        {!allItems.length && (
          <p className="fg-2 mb-0">
            请提出有关 MobX 的问题。
            {!downloadComplete && '首次使用需要下载本地模型；没有 WebGPU 时将使用 WebAssembly。'}
          </p>
        )}
        {!downloadComplete && (
          <details className="mt-3 text-sm">
            <summary>模型与运行时下载地址</summary>
            <ul className="mt-2 mb-0">
              {modelFiles.map(({ name, url, size }) => (
                <li key={name}>
                  <a className="text-break" href={url}>
                    {url}
                  </a>{' '}
                  （约 {Math.ceil(size / 1024 ** 2)} MiB）
                </li>
              ))}
            </ul>
          </details>
        )}
        <ol className="d-grid gap-4 list-unstyled mb-0" aria-live="polite">
          {allItems.map(message => (
            <Message
              key={message.id}
              message={message}
              stream={model.stream?.id === message.id ? model.stream.value : undefined}
              onFinish={this.scrollToBottom}
            />
          ))}
        </ol>
        {status && (
          <p className="mt-4 mb-0 fg-2 text-sm" role="status">
            {status}
          </p>
        )}
        {downloadStatus && (
          <p className="mt-4 mb-0 fg-2 text-sm" role="status">
            {downloadStatus}
          </p>
        )}
        {storageWarning && <p className="mt-4 mb-0 fg-2 text-sm">{storageWarning}</p>}
        {downloadError && (
          <p className="mt-4 mb-0 text-danger" role="alert">
            模型下载失败：{downloadError}。请重新打开问答框或提问以重试。
          </p>
        )}
        {error && (
          <p className="mt-4 mb-0 text-danger" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }

  renderForm() {
    return (
      <form className="d-flex gap-3 p-4 border-top" onSubmit={this.handleSubmit}>
        <FormGhost
          className="flex-grow-1"
          type="search"
          name="prompt"
          aria-label="向 MobX 文档助手提问"
          placeholder="输入问题..."
        />
        <Button type="submit" disabled={this.model.uploading > 0}>
          发送
        </Button>
      </form>
    );
  }

  render() {
    return (
      <>
        <Button
          className="position-fixed bottom-0 end-0 z-fixed m-5 rounded-pill shadow"
          aria-label="打开 MobX 文档 AI 助手"
          onClick={this.open}
        >
          <Icon name="chat-dots-fill" className="me-2" />
          文档问答
        </Button>
        <Dialog
          ref={this.dialog}
          className={`${styles.dialog} p-0 overflow-hidden`}
          theme="light"
          aria-label="MobX 文档 AI 助手"
          onKeyDown={event => event.stopPropagation()}
        >
          {this.renderHeader()}
          {this.renderContent()}
          {this.renderForm()}
        </Dialog>
      </>
    );
  }
}
