'use client';

import '../lib/ReadableStream';

import { observable, runInAction } from 'mobx';
import { observer } from 'mobx-react';
import { Component } from 'react';

export interface StreamTextProps {
  stream: ReadableStream<string>;
}

@observer
export class StreamText extends Component<StreamTextProps> {
  @observable accessor text = '';

  private mounted = false;
  private source?: ReadableStream<string>;
  private abort?: AbortController;

  componentDidMount() {
    this.mounted = true;
    if (this.source !== this.props.stream) void this.read(this.props.stream);
  }

  componentDidUpdate(previous: StreamTextProps) {
    const { stream } = this.props;
    if (stream === previous.stream) return;

    this.abort?.abort();
    runInAction(() => (this.text = ''));
    void this.read(stream);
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
    return this.text;
  }
}
