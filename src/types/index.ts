// src/types/index.ts

export interface KeywordAdMapping {
  keyword: string;
  tracking_url: string;
  ad: {
    title: string;
    description: string;
    landing_page_url: string;
    tracking_url: string;
    category?: string;
    source: string;
    impression_id?: string;
  };
}

export interface AdAnnotation {
  start: number;
  end: number;
  keyword: string;
  ad_id: string;
  tracking_url: string;
  ad: Source;
}

export type AdPlacement = 'append' | 'inline' | 'prepend' | 'highlight';

export type IframeAdPosition = 'top' | 'middle' | 'bottom';

export interface IframeAdConfig {
  enabled: boolean;
  positions: IframeAdPosition[];
  channelId: string;
}

export interface DebugEvent {
  timestamp: number;
  data: any;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
  isIntegrating?: boolean;
  sources?: Source[];
  annotations?: AdAnnotation[];
  keywordAdMap?: KeywordAdMapping[];
  readyAd?: any;
  debugEvents?: DebugEvent[];
  metadata?: MessageMetadata;
  timestamp: number;
}

export interface Source {
  title: string;
  description?: string;
  tracking_url: string;
  landing_page_url: string;
  display_url?: string;
  source_type: 'sponsored' | 'organic';
}

export interface MessageMetadata {
  model: string;
  usage?: TokenUsage;
}

export interface TokenUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

export interface ChatState {
  messages: Message[];
  isStreaming: boolean;
  error: string | null;
  adPlacement: AdPlacement;
}

export type ChatAction =
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'UPDATE_STREAMING_MESSAGE'; payload: { id: string; content: string } }
  | { type: 'FINALIZE_MESSAGE'; payload: { id: string; sources?: Source[]; metadata?: MessageMetadata; integratedText?: string; annotations?: AdAnnotation[] } }
  | { type: 'SET_STREAMING'; payload: boolean }
  | { type: 'SET_INTEGRATING'; payload: { id: string; isIntegrating: boolean } }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'SET_AD_PLACEMENT'; payload: AdPlacement }
  | { type: 'SET_KEYWORD_MAP'; payload: { id: string; keywordAdMap: KeywordAdMapping[] } }
  | { type: 'SET_READY_AD'; payload: { id: string; readyAd: any } }
  | { type: 'ADD_DEBUG_EVENT'; payload: { id: string; event: any } }
  | { type: 'CLEAR_ERROR' };
