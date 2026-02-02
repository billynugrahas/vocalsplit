import { useState, useCallback, useRef } from 'react';

interface UseProgressOptions {
  onProgress?: (progress: number) => void;
  onComplete?: () => void;
}

/**
 * Hook for tracking and updating progress
 */
export function useProgress(options: UseProgressOptions = {}) {
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const intervalRef = useRef<number | null>(null);

  /**
   * Start progress animation
   * @param durationMs - Estimated duration in milliseconds
   */
  const startProgress = useCallback((durationMs: number) => {
    setIsProcessing(true);
    setProgress(0);

    const updateInterval = 100; // Update every 100ms
    const increment = 100 / (durationMs / updateInterval);

    intervalRef.current = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + increment;
        if (next >= 95) {
          // Cap at 95% until complete
          return 95;
        }
        return next;
      });
    }, updateInterval);
  }, []);

  /**
   * Complete progress (set to 100%)
   */
  const completeProgress = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setProgress(100);
    setIsProcessing(false);
    options.onComplete?.();

    // Reset after a short delay
    setTimeout(() => {
      setProgress(0);
    }, 1000);
  }, [options]);

  /**
   * Reset progress
   */
  const resetProgress = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setProgress(0);
    setIsProcessing(false);
  }, []);

  /**
   * Set progress manually
   */
  const setProgressValue = useCallback((value: number) => {
    setProgress(Math.min(100, Math.max(0, value)));
    options.onProgress?.(value);
  }, [options]);

  /**
   * Get remaining time estimate
   * @param totalDurationMs - Total estimated duration
   */
  const getRemainingTime = useCallback((totalDurationMs: number): string => {
    const remainingMs = totalDurationMs * (1 - progress / 100);
    const remainingSecs = Math.ceil(remainingMs / 1000);

    if (remainingSecs < 60) {
      return `~${remainingSecs}s remaining`;
    }

    const mins = Math.floor(remainingSecs / 60);
    const secs = remainingSecs % 60;
    return `~${mins}m ${secs}s remaining`;
  }, [progress]);

  return {
    progress,
    isProcessing,
    startProgress,
    completeProgress,
    resetProgress,
    setProgressValue,
    getRemainingTime,
  };
}
