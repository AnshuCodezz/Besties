import { motion, useReducedMotion } from 'framer-motion';

const SPRING_BOUNCE = {
  type: 'spring',
  stiffness: 420,
  damping: 20,
  mass: 0.85,
};

const SPRING_BUTTON = {
  type: 'spring',
  stiffness: 560,
  damping: 22,
  mass: 0.65,
};

export function BouncyButton({
  children,
  variant = 'pink',
  size = 'md',
  full = false,
  className = '',
  disabled = false,
  type = 'button',
  onClick,
  ...rest
}) {
  const shouldReduceMotion = useReducedMotion();

  const sizeClass = size === 'sm' ? 'btn--sm' : size === 'lg' ? 'btn--lg' : '';
  const fullClass = full ? 'btn--full' : '';
  const classes = `btn btn--${variant} ${sizeClass} ${fullClass} ${className}`.trim();

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={classes}
      whileHover={disabled || shouldReduceMotion ? undefined : { scale: 1.02, y: -1 }}
      whileTap={disabled || shouldReduceMotion ? undefined : { scale: 0.94, y: 2 }}
      transition={SPRING_BUTTON}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

export function PopCard({
  children,
  tone = 'default',
  className = '',
  delay = 0,
  ...rest
}) {
  const shouldReduceMotion = useReducedMotion();
  const toneClass = tone !== 'default' ? `card--${tone}` : '';

  return (
    <motion.div
      className={`card ${toneClass} ${className}`.trim()}
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.93, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0.01 } : { ...SPRING_BOUNCE, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function ScreenTransition({ children, className = '' }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -10, scale: 0.985 }}
      transition={shouldReduceMotion ? { duration: 0.01 } : { type: 'spring', stiffness: 340, damping: 24 }}
    >
      {children}
    </motion.div>
  );
}

export function BouncyProgressBar({ current, total }) {
  const shouldReduceMotion = useReducedMotion();
  const safeTotal = Math.max(1, total);
  const pct = Math.min(100, Math.max(4, Math.round((current / safeTotal) * 100)));

  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-valuenow={current}
      aria-valuemin={0}
      aria-valuemax={safeTotal}
    >
      <motion.div
        className="progress-fill"
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={
          shouldReduceMotion
            ? { duration: 0.01 }
            : { type: 'spring', stiffness: 260, damping: 16, mass: 0.9 }
        }
      />
    </div>
  );
}

export function PastelBackdrop() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="pastel-backdrop" aria-hidden="true">
      <motion.div
        className="pastel-blob pastel-blob--pink"
        animate={shouldReduceMotion ? undefined : { x: [0, 18, -8, 0], y: [0, 14, 4, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="pastel-blob pastel-blob--lavender"
        animate={shouldReduceMotion ? undefined : { x: [0, -20, 10, 0], y: [0, -18, 8, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="pastel-blob pastel-blob--peach"
        animate={shouldReduceMotion ? undefined : { x: [0, 14, -12, 0], y: [0, -12, 6, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}
