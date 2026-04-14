// src/utils/integrateClient.ts
import type { Source } from '../types/index';

const BASE_URL = import.meta.env.VITE_STREAM_BASE_URL as string;
const API_KEY = import.meta.env.VITE_INTEGRATE_API_KEY as string;

interface IntegrateResult {
  sources: Source[];
  integratedText: string;
}

export async function callIntegrate(text: string): Promise<IntegrateResult | null> {
  try {
    const response = await fetch(`${BASE_URL}/api/v1/integrate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY,
      },
      body: JSON.stringify({
        text,
        language: 'en',
        options: { max_ads: 1, ad_placement: 'inline' },
      }),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();

    const sources: Source[] = [];
    if (data.ad) {
      sources.push({
        title: data.ad.title,
        description: data.ad.description,
        tracking_url: data.ad.tracking_url || data.ad.landing_page_url,
        landing_page_url: data.ad.landing_page_url,
        display_url: data.ad.source,
        source_type: 'sponsored',
      });
    }

    return {
      integratedText: data.integrated_text ?? text,
      sources,
    };
  } catch {
    return null;
  }
}
