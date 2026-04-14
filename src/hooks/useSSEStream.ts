// src/hooks/useSSEStream.ts
import { useRef, useCallback } from 'react';
import { SSEClient } from '../utils/sseClient';
import { GenerateStreamClient } from '../utils/generateStreamClient';
import type { MessageMetadata, KeywordAdMapping } from '../types/index';

interface UseSSEStreamOptions {
  onData: (id: string, text: string) => void;
  onComplete: (id: string, sources: undefined, metadata: MessageMetadata) => void;
  onError: (error: string) => void;
}

export const useSSEStream = (options: UseSSEStreamOptions) => {
  const clientRef = useRef<SSEClient | null>(null);
  const currentMessageIdRef = useRef<string | null>(null);

  const startStream = useCallback((prompt: string, messageId: string) => {
    const baseUrl = import.meta.env.VITE_STREAM_BASE_URL ?? '';
    const url = `${baseUrl}/api/v1/chat/stream`;

    currentMessageIdRef.current = messageId;
    clientRef.current = new SSEClient();

    clientRef.current.connect(url, { question: prompt, model: 'gpt-5.4-mini', temperature: 0.7 }, {
      onData: (text) => {
        if (currentMessageIdRef.current) {
          options.onData(currentMessageIdRef.current, text);
        }
      },

      onComplete: (metadata) => {
        if (currentMessageIdRef.current) {
          options.onComplete(
            currentMessageIdRef.current,
            undefined,
            { model: metadata.model, usage: metadata.usage },
          );
          currentMessageIdRef.current = null;
        }
      },

      onError: (error) => {
        options.onError(error.error || 'Unknown error');
        currentMessageIdRef.current = null;
      },
    });
  }, [options]);

  const stopStream = useCallback(() => {
    clientRef.current?.close();
    currentMessageIdRef.current = null;
  }, []);

  return { startStream, stopStream };
};

export const useGenerateStream = (options: {
  onReady: (id: string, data: { ad: any; keywordAdMap: KeywordAdMapping[] }) => void;
  onData: (id: string, text: string) => void;
  onComplete: (id: string, data: any) => void;
  onError: (error: string) => void;
  onEvent?: (id: string, event: any) => void;
}) => {
  const clientRef = useRef<GenerateStreamClient | null>(null);
  const currentMessageIdRef = useRef<string | null>(null);

  const startGenerateStream = useCallback((prompt: string, messageId: string, adPlacement?: string) => {
    const baseUrl = import.meta.env.VITE_STREAM_BASE_URL ?? '';
    const apiKey = import.meta.env.VITE_INTEGRATE_API_KEY as string;
    const url = `${baseUrl}/api/v1/generate/stream`;
    currentMessageIdRef.current = messageId;
    clientRef.current = new GenerateStreamClient();
    clientRef.current.connect(url, { prompt, language: 'en' }, apiKey, {
      onReady: (data) => {
        if (currentMessageIdRef.current) options.onReady(currentMessageIdRef.current, { ad: data.ad, keywordAdMap: data.keyword_ad_map || [] });
      },
      onData: (text) => {
        if (currentMessageIdRef.current) options.onData(currentMessageIdRef.current, text);
      },
      onComplete: (data) => {
        if (currentMessageIdRef.current) {
          options.onComplete(currentMessageIdRef.current, data);
          currentMessageIdRef.current = null;
        }
      },
      onError: (error) => {
        options.onError(error);
        currentMessageIdRef.current = null;
      },
      onEvent: (event) => {
        if (currentMessageIdRef.current) options.onEvent?.(currentMessageIdRef.current, event);
      },
    }, adPlacement);
  }, [options]);

  const stopGenerateStream = useCallback(() => {
    clientRef.current?.close();
    currentMessageIdRef.current = null;
  }, []);

  return { startGenerateStream, stopGenerateStream };
};
