import type { KeywordAdMapping } from '../types/index';

export interface GenerateStreamCallbacks {
  onReady: (data: { ad: any; keyword_ad_map: KeywordAdMapping[] }) => void;
  onData: (text: string) => void;
  onComplete: (data: { request_id: string; annotations: any[]; metadata: any; generated_text: string }) => void;
  onError: (error: string) => void;
  onEvent?: (event: any) => void;  // Raw event for debug panel
}

export class GenerateStreamClient {
  private abortController: AbortController | null = null;

  connect(url: string, body: object, apiKey: string, callbacks: GenerateStreamCallbacks, adPlacement?: string): void {
    this.close();
    this.abortController = new AbortController();
    const fullBody = adPlacement ? { ...body, options: { ad_placement: adPlacement } } : body;
    this.fetchStream(url, fullBody, apiKey, callbacks).catch((error) => {
      if (error.name !== 'AbortError') callbacks.onError(error.message);
    });
  }

  private async fetchStream(url: string, body: object, apiKey: string, callbacks: GenerateStreamCallbacks): Promise<void> {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': apiKey },
      body: JSON.stringify(body),
      signal: this.abortController!.signal,
    });
    if (!response.ok || !response.body) {
      callbacks.onError(`HTTP ${response.status}`);
      return;
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split('\n\n');
      buffer = parts.pop() ?? '';
      for (const block of parts) {
        for (const line of block.split('\n')) {
          if (!line.startsWith('data: ')) continue;
          try {
            const data = JSON.parse(line.slice(6));
            callbacks.onEvent?.(data);
            if (data.phase === 'ready') callbacks.onReady({ ad: data.ad, keyword_ad_map: data.keyword_ad_map });
            else if (data.status) { /* status events handled by onEvent */ }
            else if (data.content !== undefined) callbacks.onData(data.content);
            else if (data.done) { callbacks.onComplete(data); return; }
            else if (data.error) { callbacks.onError(data.error); return; }
          } catch { /* ignore malformed */ }
        }
      }
    }
  }

  close(): void {
    this.abortController?.abort();
    this.abortController = null;
  }
}
