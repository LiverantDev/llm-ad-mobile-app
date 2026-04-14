import { useRef, useState, useEffect, useCallback } from 'react';

const IFRAME_BASE_URL = 'https://chat.the-info-wire.com/results';
const FALLBACK_HEIGHT = 600;

interface IframeAdProps {
  prompt: string;
  channelId: string;
}

export default function IframeAd({ prompt, channelId }: IframeAdProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(0);
  const src = `${IFRAME_BASE_URL}?content=${encodeURIComponent(prompt)}&channelid=${encodeURIComponent(channelId)}`;

  const measureHeight = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    try {
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (doc) {
        const h = doc.documentElement.scrollHeight;
        if (h > 0) setHeight(prev => Math.max(prev, h));
      }
    } catch {
      setHeight(prev => prev || FALLBACK_HEIGHT);
    }
  }, []);

  const handleLoad = useCallback(() => {
    measureHeight();
    const timers = [500, 1500, 3000, 5000].map(ms => setTimeout(measureHeight, ms));
    return () => timers.forEach(clearTimeout);
  }, [measureHeight]);

  useEffect(() => {
    const interval = setInterval(measureHeight, 2000);
    const stop = setTimeout(() => clearInterval(interval), 15000);
    return () => { clearInterval(interval); clearTimeout(stop); };
  }, [measureHeight, prompt]);

  return (
    <div className="my-2 rounded-lg overflow-hidden" style={{ border: '1px solid var(--color-border)' }}>
      <div className="px-3 py-1">
        <span className="text-[9px] font-bold tracking-widest" style={{ color: '#d97706' }}>SPONSORED</span>
      </div>
      <iframe
        ref={iframeRef}
        key={prompt}
        src={src}
        className="w-full border-0"
        style={{ height: height > 0 ? `${height}px` : '0px' }}
        scrolling="no"
        loading="eager"
        onLoad={handleLoad}
        referrerPolicy="no-referrer-when-downgrade"
        allow="attribution-reporting"
        title="Sponsored content"
      />
    </div>
  );
}
