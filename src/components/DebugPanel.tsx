import { useState, useRef, useEffect } from 'react';
import type { DebugEvent } from '../types/index';

interface DebugPanelProps {
  events: DebugEvent[];
}

function getEventLabel(data: any): { label: string; color: string } {
  const ms = data.elapsed_ms ? ` [${(data.elapsed_ms / 1000).toFixed(1)}s]` : '';
  if (data.status) {
    const labels: Record<string, string> = {
      generating_draft: `📝 Generating draft...`,
      draft_generated: `📄 Draft ready (${data.draft_length} chars)${ms}`,
      extracting_keywords: '🔍 Extracting keywords...',
      keywords_found: `🏷️ Keywords: ${(data.keywords || []).join(', ')}${ms}`,
      fetching_ads: `📡 Fetching ads${data.retry ? ' (retry)' : ''}`,
      ads_found: `📦 ${data.count} ads found${ms}`,
      retrying_broad_keywords: '🔄 Retrying with broader keywords...',
      keyword_mapping: `🔗 Matched: ${(data.matched || []).length}${ms}`,
      generating_final: `✨ Generating final [${data.ad_placement || ''}]${ms}`,
    };
    return { label: labels[data.status] || `⚙️ ${data.status}${ms}`, color: '#888' };
  }
  if (data.phase === 'ready') return { label: `✅ Ready`, color: '#4ade80' };
  if (data.content !== undefined) return { label: `💬 chunk`, color: '#60a5fa' };
  if (data.done) return { label: `🏁 Done`, color: '#4ade80' };
  if (data.error) return { label: `❌ ${data.error}`, color: '#f87171' };
  return { label: JSON.stringify(data).slice(0, 50), color: '#888' };
}

export default function DebugPanel({ events }: DebugPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [events]);

  if (events.length === 0) return null;

  const startTime = events[0]?.timestamp || 0;

  return (
    <div className="mt-1.5 ml-1 rounded-lg overflow-hidden" style={{ border: '1px solid var(--color-border)' }}>
      <button
        className="w-full flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-mono"
        style={{ color: 'var(--color-text-muted)', backgroundColor: 'var(--color-bg-tertiary)' }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{isOpen ? '▼' : '▶'}</span>
        <span>Debug ({events.length})</span>
      </button>
      {isOpen && (
        <div
          ref={scrollRef}
          className="max-h-[200px] overflow-y-auto px-2.5 py-1.5 font-mono text-[10px] leading-relaxed"
          style={{ backgroundColor: 'var(--color-bg-secondary)' }}
        >
          {events.map((evt, i) => {
            const { label, color } = getEventLabel(evt.data);
            const elapsed = evt.timestamp - startTime;
            return (
              <div key={i} className="flex gap-2" style={{ color }}>
                <span className="flex-shrink-0 opacity-60">+{(elapsed / 1000).toFixed(1)}s</span>
                <span className="break-all">{label}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
