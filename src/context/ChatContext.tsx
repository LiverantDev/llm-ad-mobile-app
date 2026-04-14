// src/context/ChatContext.tsx
import React, { createContext, useContext, useReducer, useRef, useCallback, type ReactNode } from 'react';
import type { Message, ChatState, ChatAction, MessageMetadata, AdPlacement, KeywordAdMapping } from '../types/index';
import { useSSEStream, useGenerateStream } from '../hooks/useSSEStream';
import { callIntegrate } from '../utils/integrateClient';
import { v4 as uuidv4 } from 'uuid';

const initialState: ChatState = {
  messages: [],
  isStreaming: false,
  error: null,
  adPlacement: 'highlight',
};

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload],
      };

    case 'UPDATE_STREAMING_MESSAGE':
      return {
        ...state,
        messages: state.messages.map((msg) =>
          msg.id === action.payload.id
            ? { ...msg, content: msg.content + action.payload.content }
            : msg
        ),
      };

    case 'FINALIZE_MESSAGE':
      return {
        ...state,
        messages: state.messages.map((msg) =>
          msg.id === action.payload.id
            ? {
                ...msg,
                content: action.payload.integratedText || msg.content,
                isStreaming: false,
                isIntegrating: false,
                sources: action.payload.sources,
                annotations: action.payload.annotations,
                metadata: action.payload.metadata,
              }
            : msg
        ),
        isStreaming: false,
      };

    case 'SET_STREAMING':
      return {
        ...state,
        isStreaming: action.payload,
      };

    case 'SET_INTEGRATING':
      return {
        ...state,
        messages: state.messages.map((msg) =>
          msg.id === action.payload.id
            ? { ...msg, isIntegrating: action.payload.isIntegrating }
            : msg
        ),
      };

    case 'SET_AD_PLACEMENT':
      return {
        ...state,
        adPlacement: action.payload,
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isStreaming: false,
      };

    case 'SET_KEYWORD_MAP':
      return {
        ...state,
        messages: state.messages.map((msg) =>
          msg.id === action.payload.id
            ? { ...msg, keywordAdMap: action.payload.keywordAdMap }
            : msg
        ),
      };

    case 'SET_READY_AD':
      return {
        ...state,
        messages: state.messages.map((msg) =>
          msg.id === action.payload.id
            ? { ...msg, readyAd: action.payload.readyAd }
            : msg
        ),
      };

    case 'ADD_DEBUG_EVENT':
      return {
        ...state,
        messages: state.messages.map((msg) =>
          msg.id === action.payload.id
            ? { ...msg, debugEvents: [...(msg.debugEvents || []), { timestamp: Date.now(), data: action.payload.event }] }
            : msg
        ),
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };

    default:
      return state;
  }
}

interface ChatContextType extends ChatState {
  sendMessage: (prompt: string) => void;
  clearError: () => void;
  setAdPlacement: (placement: AdPlacement) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(chatReducer, initialState);
  const fullTextRef = useRef('');
  const adPlacementRef = useRef<AdPlacement>(initialState.adPlacement);

  // Keep ref in sync with state
  adPlacementRef.current = state.adPlacement;

  const sseCallbacks = {
    onData: (id: string, text: string) => {
      fullTextRef.current += text;
      dispatch({
        type: 'UPDATE_STREAMING_MESSAGE',
        payload: { id, content: text },
      });
    },

    onComplete: (id: string, _sources: undefined, metadata?: MessageMetadata) => {
      dispatch({ type: 'SET_INTEGRATING', payload: { id, isIntegrating: true } });

      const capturedText = fullTextRef.current;
      fullTextRef.current = '';

      (async () => {
        const result = await callIntegrate(capturedText);
        dispatch({
          type: 'FINALIZE_MESSAGE',
          payload: {
            id,
            metadata,
            sources: result?.sources,
            integratedText: result?.integratedText,
          },
        });
      })();
    },

    onError: (error: string) => {
      dispatch({ type: 'SET_ERROR', payload: error });
    },
  };

  const generateCallbacks = {
    onReady: (id: string, data: { ad: any; keywordAdMap: KeywordAdMapping[] }) => {
      if (data.keywordAdMap?.length > 0) {
        dispatch({ type: 'SET_KEYWORD_MAP', payload: { id, keywordAdMap: data.keywordAdMap } });
      }
      if (data.ad) {
        dispatch({ type: 'SET_READY_AD', payload: { id, readyAd: data.ad } });
      }
    },

    onData: (id: string, text: string) => {
      dispatch({
        type: 'UPDATE_STREAMING_MESSAGE',
        payload: { id, content: text },
      });
    },

    onComplete: (id: string, data: any) => {
      dispatch({
        type: 'FINALIZE_MESSAGE',
        payload: {
          id,
          annotations: data.annotations,
          integratedText: data.generated_text,
          metadata: data.metadata,
        },
      });
    },

    onError: (error: string) => {
      dispatch({ type: 'SET_ERROR', payload: error });
    },

    onEvent: (id: string, event: any) => {
      dispatch({ type: 'ADD_DEBUG_EVENT', payload: { id, event } });
    },
  };

  const { startStream: _startStream } = useSSEStream(sseCallbacks); // kept for backward compat
  const { startGenerateStream } = useGenerateStream(generateCallbacks);

  const sendMessage = (prompt: string) => {
    // Add user message
    const userMessage: Message = {
      id: uuidv4(),
      role: 'user',
      content: prompt,
      timestamp: Date.now(),
    };
    dispatch({ type: 'ADD_MESSAGE', payload: userMessage });

    // Add empty assistant message (will be populated by stream)
    const assistantMessageId = uuidv4();
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      isStreaming: true,
      timestamp: Date.now(),
    };
    dispatch({ type: 'ADD_MESSAGE', payload: assistantMessage });
    dispatch({ type: 'SET_STREAMING', payload: true });

    // All modes now use the unified generate/stream pipeline
    startGenerateStream(prompt, assistantMessageId, adPlacementRef.current);
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const setAdPlacement = useCallback((placement: AdPlacement) => {
    dispatch({ type: 'SET_AD_PLACEMENT', payload: placement });
  }, []);

  return (
    <ChatContext.Provider
      value={{
        ...state,
        sendMessage,
        clearError,
        setAdPlacement,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChatContext must be used within ChatProvider');
  }
  return context;
};
