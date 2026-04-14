import type { Source } from '../types/index';

const BASE_URL = import.meta.env.VITE_STREAM_BASE_URL as string;
const API_KEY = import.meta.env.VITE_INTEGRATE_API_KEY as string;

interface AdCardProps {
  source: Source;
}

export default function AdCard({ source }: AdCardProps) {
  const handleVisit = () => {
    const tab = window.open(source.tracking_url, '_blank', 'noopener,noreferrer');

    fetch(`${BASE_URL}/api/v1/track-click`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': API_KEY },
      body: JSON.stringify({ tracking_url: source.tracking_url }),
    }).catch(() => {});

    if (!tab) {
      window.location.href = source.tracking_url;
    }
  };

  return (
    <div
      className="mt-1.5 ml-1 rounded-xl p-3 border cursor-pointer active:scale-[0.98] transition-transform"
      style={{
        backgroundColor: 'rgba(217, 119, 6, 0.08)',
        borderColor: 'rgba(217, 119, 6, 0.25)',
      }}
      onClick={handleVisit}
    >
      <div className="flex items-center gap-1.5 mb-1">
        <span
          className="text-[9px] font-bold tracking-widest px-1.5 py-0.5 rounded"
          style={{ color: '#d97706', backgroundColor: 'rgba(217, 119, 6, 0.15)' }}
        >
          AD
        </span>
        {source.display_url && (
          <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
            {source.display_url}
          </span>
        )}
      </div>

      <div
        className="text-[13px] font-semibold mb-0.5"
        style={{ color: 'var(--color-text)' }}
        dangerouslySetInnerHTML={{ __html: source.title }}
      />

      {source.description && (
        <div
          className="text-[11px] leading-relaxed"
          style={{ color: 'var(--color-text-secondary)' }}
          dangerouslySetInnerHTML={{ __html: source.description }}
        />
      )}

      <div className="mt-1.5 text-[11px] font-medium" style={{ color: '#d97706' }}>
        Visit →
      </div>
    </div>
  );
}
