import { motion } from 'framer-motion';

interface ErrorBannerProps {
  message: string;
  onClose: () => void;
}

export default function ErrorBanner({ message, onClose }: ErrorBannerProps) {
  return (
    <motion.div
      className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 pt-safe"
      style={{
        backgroundColor: 'rgba(239, 68, 68, 0.95)',
        paddingTop: 'max(env(safe-area-inset-top, 0px), 12px)',
      }}
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      exit={{ y: -80 }}
      transition={{ type: 'spring', damping: 25 }}
    >
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <span className="text-white text-base">⚠</span>
        <span className="text-white text-sm truncate">{message}</span>
      </div>
      <button
        onClick={onClose}
        className="w-8 h-8 flex items-center justify-center text-white text-xl flex-shrink-0"
        aria-label="Dismiss error"
      >
        ×
      </button>
    </motion.div>
  );
}
