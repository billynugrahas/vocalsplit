import { useState, useEffect } from 'react';
import type { HistoryItem } from '../types';

const HISTORY_KEY = 'spleeter_history';
const MAX_HISTORY = 50;

/**
 * Hook for managing processing history in localStorage
 */
export function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      if (saved) {
        const items = JSON.parse(saved);
        setHistory(items);
      }
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setLoaded(true);
    }
  }, []);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
      } catch (error) {
        console.error('Failed to save history:', error);
      }
    }
  }, [history, loaded]);

  /**
   * Add item to history
   */
  const addToHistory = (item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    const newItem: HistoryItem = {
      ...item,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
    };

    setHistory((prev) => {
      const updated = [newItem, ...prev];
      // Keep only the most recent MAX_HISTORY items
      return updated.slice(0, MAX_HISTORY);
    });
  };

  /**
   * Remove item from history
   */
  const removeFromHistory = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  /**
   * Clear all history
   */
  const clearHistory = () => {
    setHistory([]);
  };

  return {
    history,
    loaded,
    addToHistory,
    removeFromHistory,
    clearHistory,
  };
}
