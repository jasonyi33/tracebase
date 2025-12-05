import { motion } from 'framer-motion';

interface AnimatedDividerProps {
  variant?: 'gradient' | 'diagonal' | 'wave';
  className?: string;
}

const AnimatedDivider = ({ variant = 'gradient', className = '' }: AnimatedDividerProps) => {
  if (variant === 'diagonal') {
    return (
      <div className={`relative h-24 overflow-hidden ${className}`}>
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-violet-500/10 via-purple-500/5 to-transparent"
          style={{
            clipPath: 'polygon(0 0, 100% 0, 100% 50%, 0 100%)',
          }}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        />
      </div>
    );
  }

  if (variant === 'wave') {
    return (
      <div className={`relative h-16 overflow-hidden ${className}`}>
        <svg
          className="absolute bottom-0 w-full h-full"
          viewBox="0 0 1200 100"
          preserveAspectRatio="none"
        >
          <motion.path
            d="M0,50 Q300,80 600,50 T1200,50 L1200,100 L0,100 Z"
            fill="url(#waveGradient)"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 1 }}
            viewport={{ once: true }}
          />
          <defs>
            <linearGradient id="waveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(139, 92, 246, 0.1)" />
              <stop offset="50%" stopColor="rgba(99, 102, 241, 0.15)" />
              <stop offset="100%" stopColor="rgba(168, 85, 247, 0.1)" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  }

  // Default gradient variant
  return (
    <div className={`relative h-px my-16 ${className}`}>
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-violet-500/50 to-transparent"
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        viewport={{ once: true }}
      />
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-purple-400/30 to-transparent blur-sm"
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.2, ease: 'easeOut' }}
        viewport={{ once: true }}
      />
    </div>
  );
};

export default AnimatedDivider;
