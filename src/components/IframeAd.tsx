import { useRef, useState, useEffect, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import { InAppBrowser, ToolBarType, BackgroundColor } from '@capgo/inappbrowser';

const IFRAME_BASE_URL = 'https://chat.the-info-wire.com/results';
const AD_HEIGHT = 400;

interface IframeAdProps {
  prompt: string;
  channelId: string;
  position?: 'top' | 'middle' | 'bottom';
}

export default function IframeAd({ prompt, channelId, position: _position = 'bottom' }: IframeAdProps) {
  void _position; // Used for future position-specific behavior
  const containerRef = useRef<HTMLDivElement>(null);
  const webviewIdRef = useRef<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const isNative = Capacitor.isNativePlatform();

  const src = `${IFRAME_BASE_URL}?content=${encodeURIComponent(prompt)}&channelid=${encodeURIComponent(channelId)}`;

  const openOverlay = useCallback(async () => {
    const el = containerRef.current;
    if (!el || webviewIdRef.current) return;

    const rect = el.getBoundingClientRect();
    // Skip if placeholder is not visible in viewport
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;

    try {
      const { id } = await InAppBrowser.openWebView({
        url: src,
        toolbarType: ToolBarType.BLANK,
        backgroundColor: BackgroundColor.BLACK,
        isPresentAfterPageLoad: true,
        width: Math.round(rect.width),
        height: AD_HEIGHT,
        x: Math.round(rect.left),
        y: Math.round(rect.top),
      });
      webviewIdRef.current = id;
      setIsOpen(true);
    } catch (err) {
      console.error('Failed to open ad WebView:', err);
    }
  }, [src]);

  const closeOverlay = useCallback(async () => {
    if (webviewIdRef.current) {
      try {
        await InAppBrowser.close({ id: webviewIdRef.current });
      } catch { /* already closed */ }
      webviewIdRef.current = null;
      setIsOpen(false);
    }
  }, []);

  const updatePosition = useCallback(() => {
    const el = containerRef.current;
    if (!el || !webviewIdRef.current) return;

    const rect = el.getBoundingClientRect();

    // If scrolled out of view, hide the overlay
    if (rect.bottom < 0 || rect.top > window.innerHeight) {
      InAppBrowser.updateDimensions({
        id: webviewIdRef.current,
        width: 0,
        height: 0,
        x: 0,
        y: -9999,
      }).catch(() => {});
      return;
    }

    // Update position to track the placeholder
    InAppBrowser.updateDimensions({
      id: webviewIdRef.current,
      width: Math.round(rect.width),
      height: Math.min(AD_HEIGHT, Math.round(rect.bottom) - Math.max(0, Math.round(rect.top))),
      x: Math.round(rect.left),
      y: Math.max(0, Math.round(rect.top)),
    }).catch(() => {});
  }, []);

  // Open/close the native WebView overlay
  useEffect(() => {
    if (!isNative) return;

    openOverlay();
    return () => { closeOverlay(); };
  }, [isNative, openOverlay, closeOverlay]);

  // Track scroll position for repositioning
  useEffect(() => {
    if (!isNative || !isOpen) return;

    // Find the scrollable parent (MessageList container)
    const scrollParent = containerRef.current?.closest('[class*="overflow-y-auto"]');
    if (!scrollParent) return;

    const handleScroll = () => {
      requestAnimationFrame(updatePosition);
    };

    scrollParent.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      scrollParent.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [isNative, isOpen, updatePosition]);

  // Native rendering: placeholder div that the WebView overlays
  if (isNative) {
    return (
      <div
        ref={containerRef}
        className="my-2 rounded-lg overflow-hidden"
        style={{ height: `${AD_HEIGHT}px`, border: '1px solid var(--color-border)' }}
      >
        <div className="px-3 py-1">
          <span className="text-[9px] font-bold tracking-widest" style={{ color: '#d97706' }}>SPONSORED</span>
        </div>
        {!isOpen && (
          <div className="flex items-center justify-center h-full text-xs" style={{ color: 'var(--color-text-muted)' }}>
            Loading ad...
          </div>
        )}
      </div>
    );
  }

  // Web fallback: original iframe (not needed per user, but kept as safety)
  return (
    <div className="my-2 rounded-lg overflow-hidden" style={{ border: '1px solid var(--color-border)' }}>
      <div className="px-3 py-1">
        <span className="text-[9px] font-bold tracking-widest" style={{ color: '#d97706' }}>SPONSORED</span>
      </div>
      <iframe
        key={prompt}
        src={src}
        className="w-full border-0"
        style={{ height: `${AD_HEIGHT}px` }}
        scrolling="no"
        loading="eager"
        referrerPolicy="no-referrer-when-downgrade"
        allow="attribution-reporting"
        title="Sponsored content"
      />
    </div>
  );
}
