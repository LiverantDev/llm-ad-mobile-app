import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
  showDebug: boolean;
  toggleDebug: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark';  // default: light (saved !== 'dark')
  });
  const [showDebug, setShowDebug] = useState(() => {
    return localStorage.getItem('showDebug') === 'true';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark-mode', isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    localStorage.setItem('showDebug', String(showDebug));
  }, [showDebug]);

  return (
    <ThemeContext.Provider value={{
      isDark, toggleTheme: () => setIsDark(prev => !prev),
      showDebug, toggleDebug: () => setShowDebug(prev => !prev),
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};
