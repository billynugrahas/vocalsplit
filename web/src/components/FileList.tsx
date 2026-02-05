import { Clock, CheckCircle, XCircle, Trash2, ListMusic, FileAudio, Youtube } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { AudioFile } from '../types';
import { formatFileSize } from '../lib/api';
import { cn } from '../lib/utils';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { ProgressBar } from './ProgressBar';

interface FileListProps {
  files: AudioFile[];
  onRemove: (id: string) => void;
  onClearAll: () => void;
  processing?: boolean;
  className?: string;
}

export function FileList({ files, onRemove, onClearAll, processing = false, className }: FileListProps) {
  if (files.length === 0) {
    return null;
  }

  return (
    <Card className={cn('overflow-hidden flex flex-col', className)} variant="glass">
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/20">
        <div className="flex items-center gap-2">
          <ListMusic className="w-5 h-5 text-white" />
          <h2 className="text-lg font-semibold text-white">
            Processing Queue <span className="text-slate-400">({files.length})</span>
          </h2>
        </div>
        {!processing && files.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
          >
            <Trash2 className="w-4 h-4 mr-1.5" />
            Clear All
          </Button>
        )}
      </div>

      <div className="divide-y divide-white/5 max-h-[500px] overflow-y-auto custom-scrollbar">
        <AnimatePresence initial={false} mode='popLayout'>
          {files.map((file) => (
            <motion.div
              key={file.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className={cn(
                'p-4 transition-colors group',
                file.status === 'processing' ? 'bg-white/5' : 'hover:bg-white/5'
              )}
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 mt-1">
                  {file.status === 'processing' ? (
                    <div className="relative">
                      <div className={cn(
                        "absolute inset-0 rounded-full blur animate-pulse",
                        file.sourceType === 'youtube' ? "bg-red-500" : "bg-white"
                      )} />
                      <div className="relative w-8 h-8 rounded-full bg-black border border-white/20 flex items-center justify-center">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                        >
                          <Clock className="w-4 h-4 text-white" />
                        </motion.div>
                      </div>
                    </div>
                  ) : file.status === 'completed' ? (
                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-emerald-400" />
                    </div>
                  ) : file.status === 'error' ? (
                    <div className="w-8 h-8 rounded-full bg-rose-500/20 border border-rose-500/30 flex items-center justify-center">
                      <XCircle className="w-5 h-5 text-rose-400" />
                    </div>
                  ) : file.sourceType === 'youtube' ? (
                    <div className="w-8 h-8 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                      <Youtube className="w-4 h-4 text-red-400" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-slate-700/50 border border-slate-600/50 flex items-center justify-center">
                      <FileAudio className="w-4 h-4 text-slate-400" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-white truncate pr-2">
                      {file.name}
                    </p>
                    <Badge variant={
                      file.status === 'completed' ? 'success' :
                        file.status === 'error' ? 'error' :
                          file.status === 'processing' ? 'info' :
                            'default'
                    }>
                      {file.status === 'processing' ? 'Processing' :
                        file.status.charAt(0).toUpperCase() + file.status.slice(1)}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3 mt-1.5">
                    {file.sourceType === 'youtube' ? (
                      <>
                        <span className="text-xs text-red-400">YouTube</span>
                        {file.youtubeMetadata?.uploader && (
                          <>
                            <span className="w-0.5 h-0.5 rounded-full bg-slate-500" />
                            <span className="text-xs text-slate-400">
                              {file.youtubeMetadata.uploader}
                            </span>
                          </>
                        )}
                      </>
                    ) : (
                      <span className="text-xs text-slate-400">
                        {formatFileSize(file.size)}
                      </span>
                    )}
                    {file.duration && (
                      <>
                        <span className="w-0.5 h-0.5 rounded-full bg-slate-500" />
                        <span className="text-xs text-slate-400">
                          {Math.floor(file.duration / 60)}:{(file.duration % 60).toString().padStart(2, '0')}
                        </span>
                      </>
                    )}
                  </div>

                  {file.error && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="text-xs text-rose-400 mt-2 bg-rose-500/10 p-2 rounded-lg border border-rose-500/20"
                    >
                      {file.error}
                    </motion.p>
                  )}

                  {file.status === 'processing' && (
                    <div className="mt-3">
                      <ProgressBar
                        progress={file.progress}
                        variant={file.sourceType === 'youtube' ? 'youtube' : 'slim'}
                        showPercentage={false}
                        className="opacity-90"
                      />
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-[10px] text-slate-300 uppercase tracking-wider font-semibold">
                          {file.sourceType === 'youtube' ? 'Downloading & Extracting' : 'Separating Vocals'}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">{Math.round(file.progress)}%</span>
                      </div>
                    </div>
                  )}
                </div>

                {file.status === 'pending' && !processing && (
                  <button
                    onClick={() => onRemove(file.id)}
                    className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                    title="Remove from queue"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Card>
  );
}
