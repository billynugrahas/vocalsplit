import { Youtube, Loader2, Download, X, Music } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { useYouTubeDownload } from '../hooks/useYouTubeDownload';
import { AudioPlayer } from './AudioPlayer';

/**
 * Format duration in seconds to readable time
 */
function formatDuration(seconds: string): string {
  const totalSeconds = parseInt(seconds, 10);
  if (isNaN(totalSeconds)) return '';

  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function YouTubeDownload() {
  const { state, setUrl, downloadAndExtract, downloadResult, reset } = useYouTubeDownload();
  const [progressLabel, setProgressLabel] = useState('');

  const handleDownload = async () => {
    console.log('[Component] Starting download for URL:', state.url);
    await downloadAndExtract((_progress, label) => {
      console.log('[Component] Progress:', _progress, 'Label:', label);
      setProgressLabel(label);
    });
  };

  // Debug logging when state changes
  console.log('[Component] Current state:', state);
  console.log('[Component] Metadata:', state.metadata);

  const getStatusIcon = () => {
    switch (state.status) {
      case 'downloading':
      case 'processing':
        return <Loader2 className="w-5 h-5 animate-spin text-white" />;
      case 'completed':
        return <Music className="w-5 h-5 text-green-400" />;
      case 'error':
        return <X className="w-5 h-5 text-red-400" />;
      default:
        return <Youtube className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusText = () => {
    switch (state.status) {
      case 'downloading':
        return 'Downloading from YouTube...';
      case 'processing':
        return 'Extracting vocals...';
      case 'completed':
        return 'Complete!';
      case 'error':
        return 'Error';
      default:
        return 'Ready';
    }
  };

  const isWorking = state.status === 'downloading' || state.status === 'processing';

  return (
    <Card variant="neon" className="p-6 relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
          <Youtube className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">YouTube Download</h2>
          <p className="text-xs text-slate-400">Extract vocals from YouTube videos</p>
        </div>
      </div>

      {/* Input Section */}
      {state.status === 'idle' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              YouTube URL
            </label>
            <input
              type="text"
              value={state.url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent transition-all"
              disabled={isWorking}
            />
          </div>

          <Button
            onClick={handleDownload}
            disabled={!state.url.trim() || isWorking}
            className="w-full bg-red-600 hover:bg-red-700 text-white"
          >
            <Youtube className="w-4 h-4 mr-2" />
            Download & Extract Vocals
          </Button>
        </motion.div>
      )}

      {/* Progress Section */}
      {(isWorking || state.status === 'completed') && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Status Bar */}
          <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-white/10">
            {getStatusIcon()}
            <div className="flex-1">
              <p className="text-sm font-medium text-white">{getStatusText()}</p>
              {isWorking && progressLabel && (
                <p className="text-xs text-slate-400 mt-0.5">{progressLabel}</p>
              )}
            </div>
            {!isWorking && state.status === 'completed' && (
              <span className="text-xs text-green-400 font-mono">100%</span>
            )}
          </div>

          {/* Progress Bar */}
          {isWorking && (
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-red-500 to-pink-500"
                initial={{ width: 0 }}
                animate={{ width: `${state.progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          )}

          {/* Completed State */}
          {state.status === 'completed' && state.resultUrl && (
            <div className="space-y-3">
              {/* Video Metadata */}
              {state.metadata && (
                <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-2">
                  <p className="text-sm font-medium text-white">
                    {state.metadata.title}
                  </p>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    {state.metadata.uploader && (
                      <span>by {state.metadata.uploader}</span>
                    )}
                    {state.metadata.duration && (
                      <span>• {formatDuration(state.metadata.duration)}</span>
                    )}
                  </div>
                </div>
              )}

              <AudioPlayer
                src={state.resultUrl}
                label="Extracted Vocals"
                downloadLabel={state.metadata?.title ? `${state.metadata.title} - vocals.mp3` : 'vocals.mp3'}
              />

              <div className="flex gap-2">
                <Button
                  onClick={() => downloadResult()}
                  className="flex-1 bg-white text-black hover:bg-slate-200"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Vocals
                </Button>
                <Button
                  onClick={reset}
                  variant="secondary"
                  className="px-4"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Error State */}
          {state.status === 'error' && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-sm text-red-400">{state.error}</p>
              <Button
                onClick={reset}
                variant="secondary"
                className="mt-3 w-full text-red-400 hover:text-red-300"
              >
                Try Again
              </Button>
            </div>
          )}
        </motion.div>
      )}

      {/* Info Text */}
      <div className="mt-4 pt-4 border-t border-white/10">
        <p className="text-xs text-slate-500 leading-relaxed">
          <strong className="text-slate-400">How it works:</strong> Paste a YouTube URL
          and we'll download the audio, then use AI to extract only the vocals.
          Supports all YouTube URL formats.
        </p>
      </div>
    </Card>
  );
}
