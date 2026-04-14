import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { IframeAdConfig, IframeAdPosition } from '../types/index';

const DEFAULT_CONFIG: IframeAdConfig = {
  enabled: true,
  positions: ['bottom'],
  channelId: '00300',
};

interface IframeAdContextType {
  iframeAdConfig: IframeAdConfig;
  setIframeAdEnabled: (enabled: boolean) => void;
  toggleIframeAdPosition: (position: IframeAdPosition) => void;
  setIframeAdChannelId: (channelId: string) => void;
}

const IframeAdContext = createContext<IframeAdContextType | undefined>(undefined);

function loadConfig(): IframeAdConfig {
  try {
    const saved = localStorage.getItem('iframeAdConfig');
    if (saved) return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
  } catch { /* ignore corrupt localStorage */ }
  return DEFAULT_CONFIG;
}

export const IframeAdProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<IframeAdConfig>(loadConfig);

  useEffect(() => {
    localStorage.setItem('iframeAdConfig', JSON.stringify(config));
  }, [config]);

  const setIframeAdEnabled = useCallback((enabled: boolean) => {
    setConfig(prev => ({ ...prev, enabled }));
  }, []);

  const toggleIframeAdPosition = useCallback((position: IframeAdPosition) => {
    setConfig(prev => ({
      ...prev,
      positions: prev.positions.includes(position)
        ? prev.positions.filter(p => p !== position)
        : [...prev.positions, position],
    }));
  }, []);

  const setIframeAdChannelId = useCallback((channelId: string) => {
    setConfig(prev => ({ ...prev, channelId }));
  }, []);

  return (
    <IframeAdContext.Provider value={{
      iframeAdConfig: config,
      setIframeAdEnabled,
      toggleIframeAdPosition,
      setIframeAdChannelId,
    }}>
      {children}
    </IframeAdContext.Provider>
  );
};

export const useIframeAdContext = () => {
  const ctx = useContext(IframeAdContext);
  if (!ctx) throw new Error('useIframeAdContext must be used within IframeAdProvider');
  return ctx;
};
