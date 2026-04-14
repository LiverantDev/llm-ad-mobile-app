import { motion } from 'framer-motion';

interface GlowOrbProps {
  color: 'lime' | 'cyan' | 'purple';
  size: 'small' | 'medium' | 'large';
  position: { top?: string; left?: string; right?: string; bottom?: string };
  animate?: boolean;
}

export const GlowOrb: React.FC<GlowOrbProps> = ({
  color,
  size,
  position,
  animate = true
}) => {
  const sizeMap = {
    small: '200px',
    medium: '350px',
    large: '500px'
  };

  const colorClasses = {
    lime: 'bg-lime-orb',
    cyan: 'bg-cyan-orb',
    purple: 'bg-purple-orb'
  };

  return (
    <motion.div
      className={`absolute pointer-events-none rounded-full ${colorClasses[color]}`}
      style={{
        width: sizeMap[size],
        height: sizeMap[size],
        filter: 'blur(60px)',
        willChange: 'transform, opacity',
        zIndex: 0,
        ...position,
      }}
      animate={animate ? {
        scale: [1, 1.15, 1],
        opacity: [0.3, 0.5, 0.3],
      } : undefined}
      transition={{
        duration: 8,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    />
  );
};
