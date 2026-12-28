import type { FC } from 'react';

import { StreamText } from '../StreamText';
import type { AssistantMessage } from './model';

interface MessageProps {
  message: AssistantMessage;
  stream?: ReadableStream<string>;
  onFinish: () => void;
}

export const Message: FC<MessageProps> = ({
  message: { role, content, evidence = '' },
  stream,
  onFinish
}) => (
  <li className={role === 'user' ? 'text-end' : undefined}>
    <strong>{role === 'user' ? '你' : 'MobX 助手'}</strong>
    <StreamText stream={stream} content={content + evidence} onFinish={onFinish} />
  </li>
);
