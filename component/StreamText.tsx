'use client';

import '../lib/ReadableStream';

import { observable, runInAction } from 'mobx';
import { observer } from 'mobx-react';
import { Component } from 'react';

import { renderMarkdown } from './markdown';

export interface StreamTextProps {
  stream?: ReadableStream<string>;
  content?: string;
  onRender?: () => void;
}

@observer
export class StreamText extends Component<StreamTextProps> {
  @observable accessor text = '';

  private mounted = false;
  private source?: ReadableStream<string>;
  private abort?: AbortController;

  componentDidMount() {
    this.mounted = true;
    const { stream, onRender } = this.props;

    onRender?.();
    if (stream && this.source !== stream) void this.read(stream);
  }

  componentDidUpdate(previous: StreamTextProps) {
    const { stream, onRender } = this.props;
    onRender?.();
    if (stream === previous.stream) return;
    this.abort?.abort();
    runInAction(() => (this.text = ''));
    if (stream) void this.read(stream);
  }

  componentWillUnmount() {
    this.mounted = false;

    const { abort } = this;

    queueMicrotask(() => !this.mounted && abort?.abort());
  }

  private async read(source: ReadableStream<string>) {
    const abort = new AbortController();
    this.abort = abort;
    this.source = source;

    try {
      const stream = source.pipeThrough(new TransformStream<string, string>(), {
        signal: abort.signal
      });
      for await (const chunk of stream)
        if (this.mounted && !abort.signal.aborted) runInAction(() => (this.text += chunk));
    } catch (error) {
      if (!abort.signal.aborted) console.error('读取文本流失败：', error);
    } finally {
      if (this.abort === abort) {
        this.abort = undefined;
        this.source = undefined;
      }
    }
  }

  render() {
    const { stream, content = '' } = this.props;
    const text = stream ? this.text : content;

    return (
      <div
        className="markdown-body mt-1 text-break"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }}
      />
    );
  }
}
