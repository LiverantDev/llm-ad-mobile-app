import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import IframeAd from './IframeAd';
import { useIframeAdContext } from '../context/IframeAdContext';
import type { Message } from '../types/index';

interface MessageListProps {
  messages: Message[];
}

export default function MessageList({ messages }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const { iframeAdConfig } = useIframeAdContext();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const latestUserPrompt = messages.filter(m => m.role === 'user').at(-1)?.content ?? '';
  const isStreaming = messages.some(m => m.isStreaming);
  const hasCompletedReply = messages.some(m => m.role === 'assistant' && !m.isStreaming);
  const showAds = iframeAdConfig.enabled && hasCompletedReply;
  const { positions, channelId } = iframeAdConfig;
  const firstUserIndex = messages.findIndex(m => m.role === 'user');

  return (
    <div className="h-full overflow-y-auto px-3 py-2" style={{ WebkitOverflowScrolling: 'touch' }}>
      {messages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full gap-2">
          <h2 className="text-xl font-semibold" style={{ color: 'var(--color-text)' }}>
            Start a conversation
          </h2>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
            Ask me anything!
          </p>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {messages.flatMap((message, index) => {
          const bubble = <MessageBubble key={message.id} message={message} userPrompt={latestUserPrompt} />;

          if (showAds && positions.includes('top') && index === firstUserIndex) {
            return [
              bubble,
              <IframeAd key={`iframe-top-${message.id}`} prompt={latestUserPrompt} channelId={channelId} position="top" />,
            ];
          }

          return [bubble];
        })}

        {showAds && !isStreaming && positions.includes('bottom') && (
          <IframeAd prompt={latestUserPrompt} channelId={channelId} position="bottom" />
        )}
      </div>

      <div ref={bottomRef} className="h-1" />
    </div>
  );
}
