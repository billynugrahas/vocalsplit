import { cn } from '../lib/utils';

interface ProgressBarProps {
  progress: number;
  label?: string;
  showPercentage?: boolean;
  className?: string;
  variant?: 'default' | 'slim';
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
              'text-sm font-medium',
              variant === 'slim' ? 'text-xs text-gray-600' : 'text-gray-700'
            )}>
              {label}
            </span>
          )}
          {showPercentage && (
            <span className={cn(
              'text-sm font-mono',
              variant === 'slim' ? 'text-xs text-gray-600' : 'text-gray-700'
            )}>
              {Math.round(clampedProgress)}%
            </span>
          )}
        </div>
      )}
      <div
        className={cn(
          'w-full bg-gray-200 rounded-full overflow-hidden',
          variant === 'slim' ? 'h-1.5' : 'h-3'
        )}
      >
        <div
          className={cn(
            'h-full transition-all duration-300 ease-out rounded-full',
            'bg-gradient-to-r from-blue-500 to-purple-500',
            'animate-pulse-slow'
          )}
          style={{ width: `${clampedProgress}%` }}
        />
      </div>
    </div>
  );
}
