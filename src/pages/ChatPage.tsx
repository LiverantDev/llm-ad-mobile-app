import ChatContainer from '../components/ChatContainer';
import ErrorBanner from '../components/ErrorBanner';
import { useChatContext } from '../context/ChatContext';
import { useTheme } from '../context/ThemeContext';
import { GlowOrb } from '../components/effects/GlowOrb';
import { GridPattern } from '../components/effects/GridPattern';

export default function ChatPage() {
  const { error, clearError } = useChatContext();
  const { isDark } = useTheme();

  return (
    <div className="relative h-[100dvh] flex flex-col overflow-hidden" style={{ backgroundColor: 'var(--color-bg)' }}>
      {isDark && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <GridPattern />
          <GlowOrb color="lime" size="large" position={{ top: '-100px', right: '-80px' }} />
          <GlowOrb color="cyan" size="medium" position={{ bottom: '80px', left: '-100px' }} />
          <GlowOrb color="purple" size="small" position={{ top: '40%', right: '-40px' }} />
        </div>
      )}

      {error && <ErrorBanner message={error} onClose={clearError} />}

      <ChatContainer />
    </div>
  );
}
