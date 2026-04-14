// src/utils/sseClient.ts

export interface SSECallbacks {
  onData: (text: string) => void;
  onComplete: (metadata: any) => void;
  onError: (error: any) => void;
}

export class SSEClient {
  private abortController: AbortController | null = null;

  connect(url: string, body: object, callbacks: SSECallbacks): void {
    this.close();
    this.abortController = new AbortController();

    this.fetchStream(url, body, callbacks).catch((error) => {
      if (error.name !== 'AbortError') {
        callbacks.onError({ error: error.message || 'Connection failed' });
      }
    });
  }

  private async fetchStream(url: string, body: object, callbacks: SSECallbacks): Promise<void> {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: this.abortController!.signal,
    });

    if (!response.ok || !response.body) {
      callbacks.onError({ error: `HTTP ${response.status}` });
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // Split on SSE event boundaries (\n\n)
      const parts = buffer.split('\n\n');
      buffer = parts.pop() ?? '';

      for (const eventBlock of parts) {
        for (const line of eventBlock.split('\n')) {
          if (!line.startsWith('data: ')) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.content !== undefined) {
              callbacks.onData(data.content);
            } else if (data.done) {
              callbacks.onComplete({ model: 'gpt-5.4-mini', usage: null });
              return;
            } else if (data.error) {
              callbacks.onError({ error: data.error });
              return;
            }
          } catch {
            // ignore malformed lines
          }
        }
      }
    }
  }

  close(): void {
    this.abortController?.abort();
    this.abortController = null;
  }
}
