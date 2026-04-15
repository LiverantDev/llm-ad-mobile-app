import React, { useState } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import SourcesList from './SourcesList';
import AdCard from './AdCard';
import IframeAd from './IframeAd';
import DebugPanel from './DebugPanel';
import { useTheme } from '../context/ThemeContext';
import { useIframeAdContext } from '../context/IframeAdContext';
import type { Message, AdAnnotation, KeywordAdMapping } from '../types/index';

interface MessageBubbleProps {
  message: Message;
  userPrompt?: string;
}

const HighlightLink: React.FC<{ annotation: AdAnnotation }> = ({ annotation }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const handleTap = () => {
    if (showTooltip) {
      window.open(annotation.tracking_url, '_blank');
      setShowTooltip(false);
    } else {
      setShowTooltip(true);
    }
  };

  return (
    <span className="relative inline">
      <span
        onClick={handleTap}
        className="underline decoration-2 cursor-pointer font-medium"
        style={{ color: '#d97706', textDecorationColor: 'rgba(217, 119, 6, 0.4)' }}
      >
        {annotation.keyword}
      </span>
      {showTooltip && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowTooltip(false)} />
          <span
            className="absolute left-0 bottom-full mb-2 z-50 rounded-lg p-3 shadow-lg text-xs w-56"
            style={{ backgroundColor: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)' }}
          >
            <div className="text-[10px] font-bold tracking-wider mb-1" style={{ color: '#d97706' }}>SPONSORED</div>
            <div className="font-semibold mb-1" style={{ color: 'var(--color-text)' }}>{annotation.ad.title}</div>
            {annotation.ad.description && (
              <div style={{ color: 'var(--color-text-muted)' }}>{annotation.ad.description}</div>
            )}
            <div className="mt-2 font-medium" style={{ color: '#d97706' }}>Tap again to visit →</div>
          </span>
        </>
      )}
    </span>
  );
};

const HighlightedText: React.FC<{ content: string; annotations: AdAnnotation[] }> = ({ content, annotations }) => {
  const sorted = [...annotations].sort((a, b) => a.start - b.start);
  return (
    <ReactMarkdown
      components={{
        p: ({ children, ...props }) => <p {...props}>{injectByKeyword(children, sorted)}</p>,
        li: ({ children, ...props }) => <li {...props}>{injectByKeyword(children, sorted)}</li>,
      }}
    >
      {content}
    </ReactMarkdown>
  );
};

function injectByKeyword(children: React.ReactNode, annotations: AdAnnotation[]): React.ReactNode {
  return React.Children.map(children, (child) => {
    if (typeof child === 'string') {
      let parts: React.ReactNode[] = [child];
      for (const ann of annotations) {
        const newParts: React.ReactNode[] = [];
        for (const part of parts) {
          if (typeof part !== 'string') { newParts.push(part); continue; }
          const regex = new RegExp(`(${escapeRegex(ann.keyword)})`, 'i');
          const split = part.split(regex);
          for (let i = 0; i < split.length; i++) {
            if (split[i] === '') continue;
            if (regex.test(split[i]) && split[i].toLowerCase() === ann.keyword.toLowerCase()) {
              newParts.push(<HighlightLink key={`hl-${ann.start}-${i}`} annotation={{ ...ann, keyword: split[i] }} />);
            } else {
              newParts.push(split[i]);
            }
          }
        }
        parts = newParts;
      }
      return <>{parts}</>;
    }
    if (React.isValidElement(child)) {
      const props = child.props as any;
      if (props.children) {
        return React.cloneElement(child, { ...props, children: injectByKeyword(props.children, annotations) });
      }
    }
    return child;
  });
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keywordMapToAnnotations(keywordAdMap: KeywordAdMapping[]): AdAnnotation[] {
  return keywordAdMap.map((mapping, index) => ({
    start: index,
    end: index + mapping.keyword.length,
    keyword: mapping.keyword,
    ad_id: mapping.ad.impression_id || `kwad-${index}`,
    tracking_url: mapping.tracking_url,
    ad: {
      title: mapping.ad.title,
      description: mapping.ad.description,
      tracking_url: mapping.ad.tracking_url,
      landing_page_url: mapping.ad.landing_page_url,
      display_url: mapping.ad.source,
      source_type: 'sponsored' as const,
    },
  }));
}

function splitAtMiddleParagraph(text: string): [string, string] {
  const paragraphs = text.split('\n\n');
  if (paragraphs.length < 2) return [text, ''];
  const mid = Math.floor(text.length / 2);
  let accumulated = '';
  for (let i = 0; i < paragraphs.length; i++) {
    const next = accumulated + (i > 0 ? '\n\n' : '') + paragraphs[i];
    if (next.length >= mid) return [next, paragraphs.slice(i + 1).join('\n\n')];
    accumulated = next;
  }
  return [text, ''];
}

export default function MessageBubble({ message, userPrompt }: MessageBubbleProps) {
  const { showDebug } = useTheme();
  const { iframeAdConfig } = useIframeAdContext();
  const isUser = message.role === 'user';
  const isStreaming = message.isStreaming;
  const isIntegrating = message.isIntegrating;
  const hasAnnotations = (message.annotations?.length ?? 0) > 0;
  const hasKeywordAdMap = (message.keywordAdMap?.length ?? 0) > 0;

  const showMiddleAd = !isUser && !isStreaming && !isIntegrating
    && iframeAdConfig.enabled && iframeAdConfig.positions.includes('middle');

  const sponsoredSources = message.sources?.filter((s) => s.source_type === 'sponsored') ?? [];
  const organicSources = message.sources?.filter((s) => s.source_type === 'organic') ?? [];

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <motion.div
        className={`max-w-[${isUser ? '78%' : '88%'}]`}
        style={{ maxWidth: isUser ? '78%' : '88%' }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        {/* Message bubble */}
        <div
          className={`rounded-[18px] px-[14px] py-[10px] text-[14px] leading-relaxed ${
            isUser
              ? 'rounded-br-[4px]'
              : 'rounded-bl-[4px] border'
          }`}
          style={isUser ? {
            background: 'var(--color-bubble-user-bg)',
            color: 'var(--color-bubble-user-text)',
          } : {
            backgroundColor: 'var(--color-bubble-assistant-bg)',
            color: 'var(--color-bubble-assistant-text)',
            borderColor: 'var(--color-bubble-assistant-border)',
          }}
        >
          <div className="prose prose-sm max-w-none [&_p]:mb-2 [&_p:last-child]:mb-0 [&_ul]:pl-4 [&_ol]:pl-4 [&_li]:mb-1 [&_code]:text-xs [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-black/10 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:p-3 [&_pre]:text-xs">
            {isUser ? (
              <p>{message.content}</p>
            ) : hasAnnotations ? (
              showMiddleAd ? (() => {
                const [top, bottom] = splitAtMiddleParagraph(message.content);
                return (
                  <>
                    <HighlightedText content={top} annotations={message.annotations!} />
                    <IframeAd prompt={userPrompt ?? ''} channelId={iframeAdConfig.channelId} position="middle" />
                    {bottom && <HighlightedText content={bottom} annotations={message.annotations!} />}
                  </>
                );
              })() : (
                <HighlightedText content={message.content} annotations={message.annotations!} />
              )
            ) : isStreaming && hasKeywordAdMap ? (
              <>
                <HighlightedText content={message.content} annotations={keywordMapToAnnotations(message.keywordAdMap!)} />
                <span className="inline-block w-[2px] h-[1em] ml-0.5 animate-pulse" style={{ backgroundColor: 'var(--color-accent)' }} />
              </>
            ) : showMiddleAd ? (() => {
              const [top, bottom] = splitAtMiddleParagraph(message.content);
              return (
                <>
                  <ReactMarkdown>{top}</ReactMarkdown>
                  <IframeAd prompt={userPrompt ?? ''} channelId={iframeAdConfig.channelId} position="middle" />
                  {bottom && <ReactMarkdown>{bottom}</ReactMarkdown>}
                </>
              );
            })() : (
              <>
                <ReactMarkdown>{message.content}</ReactMarkdown>
                {isStreaming && (
                  <span className="inline-block w-[2px] h-[1em] ml-0.5 animate-pulse" style={{ backgroundColor: 'var(--color-accent)' }} />
                )}
              </>
            )}
          </div>

          {isIntegrating && !isStreaming && (
            <div className="flex items-center gap-1.5 mt-2 text-xs" style={{ color: '#d97706' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" style={{ animationDelay: '0.2s' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" style={{ animationDelay: '0.4s' }} />
              <span className="ml-1 text-[11px]">Finding relevant ads...</span>
            </div>
          )}
        </div>

        {/* Ad cards below message (Layout B style) */}
        {!isUser && !isStreaming && !isIntegrating && (
          <>
            {sponsoredSources.map((source, i) => (
              <AdCard key={i} source={source} />
            ))}

            {message.readyAd && (
              <AdCard source={{
                title: message.readyAd.title,
                description: message.readyAd.description,
                tracking_url: message.readyAd.tracking_url || message.readyAd.landing_page_url,
                landing_page_url: message.readyAd.landing_page_url,
                display_url: message.readyAd.source,
                source_type: 'sponsored',
              }} />
            )}

            {organicSources.length > 0 && (
              <SourcesList sources={organicSources} />
            )}
          </>
        )}

        {/* Debug panel */}
        {showDebug && !isUser && message.debugEvents && message.debugEvents.length > 0 && (
          <DebugPanel events={message.debugEvents} />
        )}

        {/* Metadata */}
        {message.metadata && !isUser && (
          <div className="flex items-center gap-2 mt-1 ml-1 text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
            <span>{message.metadata.model}</span>
            {message.metadata.usage && (
              <span>{message.metadata.usage.total_tokens} tokens</span>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
