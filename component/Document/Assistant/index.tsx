'use client';

import { observer } from 'mobx-react';
import { Button, CloseButton, Dialog, FormGhost, Icon } from 'idea-react';
import { type ChangeEvent, type FormEvent, Component, createRef } from 'react';

import { AssistantModel } from './model';
import styles from './index.module.less';

@observer
export class DocumentAssistant extends Component {
  dialog = createRef<Dialog>();
  model = new AssistantModel();

  open = () => this.dialog.current?.show();

  close = () => this.dialog.current?.close();

  handlePrompt = ({ target: { value } }: ChangeEvent<HTMLInputElement>) =>
    (this.model.prompt = value);

  handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void this.model.ask();
  };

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
        >
          <header className="d-flex align-items-center justify-content-between gap-3 p-4 border-bottom">
            <div>
              <strong>MobX 文档问答</strong>
              <p className="mb-0 mt-1 fg-2 text-sm">使用浏览器本地 AI，根据文档索引回答</p>
            </div>
            <div className="d-flex align-items-center gap-3">
              <Button
                variant="link"
                className="p-0 text-sm"
                disabled={this.model.loading}
                onClick={() => this.model.clearConversation()}
              >
                清空
              </Button>
              <CloseButton aria-label="关闭问答" onClick={this.close} />
            </div>
          </header>
          <div className="overflow-y-auto p-4" style={{ maxHeight: '55vh' }}>
            {!this.model.allItems.length && (
              <p className="fg-2 mb-0">
                请提出有关 MobX 的问题。首次使用需要下载本地模型，并使用支持 WebGPU 的浏览器。
              </p>
            )}
            <ol className="d-grid gap-4 list-unstyled mb-0" aria-live="polite">
              {this.model.allItems.map(({ id, role, content }) => (
                <li key={id} className={role === 'user' ? 'text-end' : undefined}>
                  <strong>{role === 'user' ? '你' : 'MobX 助手'}</strong>
                  <p className="mb-0 mt-1 text-break" style={{ whiteSpace: 'pre-wrap' }}>
                    {content}
                  </p>
                </li>
              ))}
            </ol>
            {this.model.status && (
              <p className="mt-4 mb-0 fg-2 text-sm" role="status">
                {this.model.status}
              </p>
            )}
            {this.model.error && (
              <p className="mt-4 mb-0 text-danger" role="alert">
                {this.model.error}
              </p>
            )}
          </div>
          <form className="d-flex gap-3 p-4 border-top" onSubmit={this.handleSubmit}>
            <FormGhost
              className="flex-grow-1"
              type="text"
              aria-label="向 MobX 文档助手提问"
              placeholder="输入问题..."
              value={this.model.prompt}
              onChange={this.handlePrompt}
            />
            <Button type="submit" disabled={this.model.loading || !this.model.prompt.trim()}>
              发送
            </Button>
          </form>
        </Dialog>
      </>
    );
  }
}
