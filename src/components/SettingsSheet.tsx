import { motion, AnimatePresence } from 'framer-motion';
import { useChatContext } from '../context/ChatContext';
import { useIframeAdContext } from '../context/IframeAdContext';
import { useTheme } from '../context/ThemeContext';
import type { AdPlacement, IframeAdPosition } from '../types/index';

const AD_MODES: { value: AdPlacement; label: string }[] = [
  { value: 'highlight', label: 'Highlight' },
  { value: 'inline', label: 'Inline' },
  { value: 'append', label: 'Append' },
  { value: 'prepend', label: 'Prepend' },
];

const POSITIONS: IframeAdPosition[] = ['top', 'middle', 'bottom'];

interface SettingsSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsSheet({ isOpen, onClose }: SettingsSheetProps) {
  const { adPlacement, setAdPlacement } = useChatContext();
  const { iframeAdConfig, setIframeAdEnabled, toggleIframeAdPosition } = useIframeAdContext();
  const { isDark, toggleTheme, showDebug, toggleDebug } = useTheme();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-40"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Sheet */}
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl"
            style={{
              backgroundColor: 'var(--color-bg-secondary)',
              paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)',
            }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            drag="y"
            dragConstraints={{ top: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (info.offset.y > 100) onClose();
            }}
          >
            {/* Drag handle */}
            <div className="flex justify-center py-3">
              <div className="w-9 h-1 rounded-full" style={{ backgroundColor: 'var(--color-border)' }} />
            </div>

            <div className="px-5 pb-2">
              <h2 className="text-base font-semibold mb-4" style={{ color: 'var(--color-text)' }}>Settings</h2>

              {/* Ad Placement */}
              <div className="mb-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--color-text-muted)' }}>
                  Ad Placement
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  {AD_MODES.map(mode => (
                    <button
                      key={mode.value}
                      onClick={() => setAdPlacement(mode.value)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors min-h-[36px]"
                      style={adPlacement === mode.value ? {
                        backgroundColor: 'var(--color-accent)',
                        color: '#0a0a0a',
                      } : {
                        backgroundColor: 'var(--color-bg-tertiary)',
                        color: 'var(--color-text-secondary)',
                      }}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Iframe Ads Toggle */}
              <div className="flex items-center justify-between py-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
                <span className="text-sm" style={{ color: 'var(--color-text)' }}>Display Ads (iframe)</span>
                <ToggleSwitch checked={iframeAdConfig.enabled} onChange={setIframeAdEnabled} />
              </div>

              {/* Iframe Positions */}
              {iframeAdConfig.enabled && (
                <div className="flex gap-2 pb-3">
                  {POSITIONS.map(pos => (
                    <button
                      key={pos}
                      onClick={() => toggleIframeAdPosition(pos)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors min-h-[36px]"
                      style={iframeAdConfig.positions.includes(pos) ? {
                        backgroundColor: 'var(--color-accent)',
                        color: '#0a0a0a',
                      } : {
                        backgroundColor: 'var(--color-bg-tertiary)',
                        color: 'var(--color-text-secondary)',
                      }}
                    >
                      {pos.charAt(0).toUpperCase() + pos.slice(1)}
                    </button>
                  ))}
                </div>
              )}

              {/* Dark Mode */}
              <div className="flex items-center justify-between py-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
                <span className="text-sm" style={{ color: 'var(--color-text)' }}>Dark Mode</span>
                <ToggleSwitch checked={isDark} onChange={toggleTheme} />
              </div>

              {/* Debug Panel */}
              <div className="flex items-center justify-between py-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
                <span className="text-sm" style={{ color: 'var(--color-text)' }}>Debug Panel</span>
                <ToggleSwitch checked={showDebug} onChange={toggleDebug} />
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className="w-11 h-6 rounded-full relative transition-colors flex-shrink-0"
      style={{ backgroundColor: checked ? 'var(--color-accent)' : 'var(--color-bg-tertiary)' }}
      role="switch"
      aria-checked={checked}
    >
      <motion.div
        className="w-5 h-5 rounded-full absolute top-0.5 shadow-sm"
        style={{ backgroundColor: checked ? '#fff' : '#999' }}
        animate={{ left: checked ? 22 : 2 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      />
    </button>
  );
}
