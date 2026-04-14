import { useState, type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';

interface PromptInputProps {
  onSend: (prompt: string) => void;
  disabled?: boolean;
}

export default function PromptInput({ onSend, disabled }: PromptInputProps) {
  const [prompt, setPrompt] = useState('');

  const handleSend = () => {
    if (prompt.trim() && !disabled) {
      onSend(prompt.trim());
      setPrompt('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  };

  const canSend = prompt.trim().length > 0 && !disabled;

  return (
    <div
      className="flex items-center gap-2 px-3 py-2"
      style={{
        backgroundColor: 'var(--color-bg)',
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 8px)',
      }}
    >
      <input
        type="text"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Message..."
        disabled={disabled}
        className="flex-1 text-sm rounded-[22px] px-4 py-[10px] border outline-none transition-colors"
        style={{
          backgroundColor: 'var(--color-input-bg)',
          borderColor: 'var(--color-input-border)',
          color: 'var(--color-text)',
        }}
        maxLength={10000}
      />
      <motion.button
        onClick={handleSend}
        disabled={!canSend}
        className="w-[38px] h-[38px] rounded-full flex items-center justify-center flex-shrink-0 transition-opacity"
        style={{
          background: canSend ? 'linear-gradient(135deg, #8cb300, #bfff00)' : 'var(--color-bg-tertiary)',
          opacity: canSend ? 1 : 0.4,
        }}
        whileTap={canSend ? { scale: 0.9 } : undefined}
        aria-label="Send message"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke={canSend ? '#0a0a0a' : '#999'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="19" x2="12" y2="5" />
          <polyline points="5 12 12 5 19 12" />
        </svg>
      </motion.button>
    </div>
  );
}
