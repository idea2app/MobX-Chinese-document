import type { FC } from 'react';

import { StreamText } from '../../StreamText';
import type { AssistantMessage } from './model';

interface MessageProps {
  message: AssistantMessage;
  stream?: ReadableStream<string>;
}

export const Message: FC<MessageProps> = ({ message: { role, content }, stream }) => (
  <li className={role === 'user' ? 'text-end' : undefined}>
    <strong>{role === 'user' ? '你' : 'MobX 助手'}</strong>
    <pre className="font-body fs-6 mb-0 mt-1 text-wrap text-break">
      {stream ? <StreamText stream={stream} /> : content}
    </pre>
  </li>
);
