import { useState } from 'react';
import type { Source } from '../types/index';

interface SourcesListProps {
  sources: Source[];
}

const stripHtml = (html: string): string => {
  const tmp = document.createElement('DIV');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
};

export default function SourcesList({ sources }: SourcesListProps) {
  const [tappedIndex, setTappedIndex] = useState<number | null>(null);

  const handleTap = (index: number, source: Source) => {
    if (tappedIndex === index) {
      window.open(source.tracking_url, '_blank', 'noopener,noreferrer');
      setTappedIndex(null);
    } else {
      setTappedIndex(index);
    }
  };

  return (
    <div className="mt-2 ml-1">
      <div className="text-[10px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--color-text-muted)' }}>
        Sources
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1" style={{ WebkitOverflowScrolling: 'touch' }}>
        {sources.map((source, index) => (
          <div
            key={index}
            className="flex items-center gap-1.5 flex-shrink-0 rounded-lg px-2.5 py-1.5 cursor-pointer active:scale-95 transition-transform min-h-[36px]"
            style={{
              backgroundColor: tappedIndex === index ? 'var(--color-accent-light)' : 'var(--color-bg-tertiary)',
              border: tappedIndex === index ? '1px solid var(--color-accent)' : '1px solid transparent',
            }}
            onClick={() => handleTap(index, source)}
          >
            <span
              className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
              style={{ backgroundColor: 'var(--color-accent)', color: '#0a0a0a' }}
            >
              {index + 1}
            </span>
            <span className="text-[11px] truncate max-w-[120px]" style={{ color: 'var(--color-text-secondary)' }}>
              {stripHtml(source.title)}
            </span>
          </div>
        ))}
      </div>
      {tappedIndex !== null && sources[tappedIndex] && (
        <div
          className="mt-1.5 rounded-lg p-2.5 text-[11px]"
          style={{ backgroundColor: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)' }}
        >
          <div className="font-semibold mb-0.5" style={{ color: 'var(--color-text)' }}>
            {stripHtml(sources[tappedIndex].title)}
          </div>
          {sources[tappedIndex].description && (
            <div className="mb-1" style={{ color: 'var(--color-text-muted)' }}>
              {stripHtml(sources[tappedIndex].description || '')}
            </div>
          )}
          <div style={{ color: 'var(--color-accent)' }}>Tap again to open →</div>
        </div>
      )}
    </div>
  );
}
