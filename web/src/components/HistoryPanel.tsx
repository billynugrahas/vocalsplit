import { History, Trash2, Download, Music, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { HistoryItem } from '../types';
import { cn } from '../lib/utils';
import { Card } from './ui/Card';
import { Button } from './ui/Button';

interface HistoryPanelProps {
  history: HistoryItem[];
  onClear: () => void;
  onRemove: (id: string) => void;
  className?: string;
}

export function HistoryPanel({ history, onClear, onRemove, className }: HistoryPanelProps) {
  if (history.length === 0) {
    return (
      <Card className={cn('p-8 flex flex-col items-center justify-center text-center text-slate-400', className)} variant="glass">
        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
          <History className="w-8 h-8 opacity-50" />
        </div>
        <p className="text-lg font-medium text-white mb-1">No history yet</p>
        <p className="text-sm">Processed files will appear here</p>
      </Card>
    );
  }

  return (
    <Card className={cn('overflow-hidden flex flex-col', className)} variant="glass">
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/20">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-indigo-400" />
          <h2 className="text-lg font-semibold text-white">History</h2>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
        >
          <Trash2 className="w-4 h-4 mr-1.5" />
          Clear
        </Button>
      </div>

      <div className="divide-y divide-white/5 max-h-[300px] overflow-y-auto custom-scrollbar">
        <AnimatePresence initial={false} mode="popLayout">
          {history.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-4 hover:bg-white/5 transition-colors group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-1 w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                    <Music className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate text-ellipsis max-w-[200px] sm:max-w-xs">
                      {item.fileName}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(item.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a
                    href={item.vocalsUrl}
                    download={item.fileName}
                    className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors"
                    title="Download Vocals"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => onRemove(item.id)}
                    className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                    title="Remove from history"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Card>
  );
}
