import { motion } from 'framer-motion';
import { cn } from '../lib/utils';
import { Badge } from './ui/Badge';

interface ProgressBarProps {
  progress: number;
  label?: string;
  showPercentage?: boolean;
  className?: string;
  variant?: 'default' | 'slim' | 'neon';
}

export function ProgressBar({
  progress,
  label,
  showPercentage = true,
  className,
  variant = 'default',
}: ProgressBarProps) {
  const clampedProgress = Math.min(100, Math.max(0, progress));

  return (
    <div className={cn('w-full', className)}>
      {(label || showPercentage) && (
        <div className={cn(
          'flex justify-between items-center mb-2',
          variant === 'slim' && 'mb-1'
        )}>
          {label && (
            <span className={cn(
              'font-medium tracking-wide',
              variant === 'slim' ? 'text-xs text-slate-400' : 'text-sm text-slate-300'
            )}>
              {label}
            </span>
          )}
          {showPercentage && (
            <Badge variant="info" className="font-mono">
              {Math.round(clampedProgress)}%
            </Badge>
          )}
        </div>
      )}
      <div
        className={cn(
          'w-full bg-slate-700/50 rounded-full overflow-hidden backdrop-blur-sm',
          variant === 'slim' ? 'h-1.5' : 'h-3',
          variant === 'neon' && 'h-4 bg-black/50 border border-white/10'
        )}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clampedProgress}%` }}
          transition={{ type: 'spring', bounce: 0, duration: 0.5 }}
          className={cn(
            'h-full rounded-full relative overflow-hidden',
            variant === 'neon'
              ? 'bg-gradient-to-r from-violet-600 via-fuchsia-500 to-indigo-600 shadow-[0_0_15px_rgba(139,92,246,0.6)]'
              : 'bg-gradient-to-r from-blue-500 to-purple-500',
          )}
        >
          {/* Shimmer effect */}
          <motion.div
            animate={{ x: ['100%', '-100%'] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
          />
        </motion.div>
      </div>
    </div>
  );
}
