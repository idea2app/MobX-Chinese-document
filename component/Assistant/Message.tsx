import type { FC } from 'react';
import { Avatar, Card } from 'idea-react';

import { StreamText } from '../StreamText';
import type { AssistantMessage } from './model';

interface MessageProps {
  message: AssistantMessage;
  stream?: ReadableStream<string>;
  onRender: () => void;
}

export const Message: FC<MessageProps> = ({
  message: { role, content, evidence = '' },
  stream,
  onRender
}) => (
  <li>
    <Card
      body
      className={`d-flex flex-row align-items-start gap-3 bg-subtle-${role === 'user' ? 'info' : 'secondary'}`}
    >
      {role === 'user' ? (
        <Avatar theme="info" subtle className="flex-shrink-0">
          我
        </Avatar>
      ) : (
        <Avatar src="https://mobx.js.org/assets/mobx.png" alt="" className="flex-shrink-0" />
      )}
      <div className={`flex-grow-1 overflow-hidden${role === 'user' ? ' text-end' : ''}`}>
        <strong>{role === 'user' ? '你' : 'MobX 助手'}</strong>
        <StreamText stream={stream} content={content + evidence} onRender={onRender} />
      </div>
    </Card>
  </li>
);
