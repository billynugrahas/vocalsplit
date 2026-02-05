import { Youtube, Loader2, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { getYouTubeMetadata } from '../lib/api';

interface YouTubeDownloadProps {
  onAddToQueue: (url: string, metadata: { title: string; uploader?: string; duration?: number }) => void;
  disabled?: boolean;
}

export function YouTubeDownload({ onAddToQueue, disabled }: YouTubeDownloadProps) {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    // Clear previous errors
    setError(null);

    // Validate URL format
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/;
    if (!youtubeRegex.test(url)) {
      setError('Please enter a valid YouTube URL');
      return;
    }

    setIsLoading(true);

    try {
      // Fetch metadata
      const metadata = await getYouTubeMetadata(url);

      // Add to queue
      onAddToQueue(url, metadata);

      // Clear input on success
      setUrl('');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch video info';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !disabled && !isLoading && url.trim()) {
      handleSubmit();
    }
  };

  return (
    <Card variant="neon" className="p-6 relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
          <Youtube className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">YouTube Download</h2>
          <p className="text-xs text-slate-400">Add videos to processing queue</p>
        </div>
      </div>

      {/* Input Section */}
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            YouTube URL
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="https://www.youtube.com/watch?v=..."
              className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent transition-all disabled:opacity-50"
              disabled={disabled || isLoading}
            />
            <Button
              onClick={handleSubmit}
              disabled={!url.trim() || disabled || isLoading}
              className="bg-red-600 hover:bg-red-700 text-white px-6"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg"
          >
            <p className="text-sm text-red-400">{error}</p>
          </motion.div>
        )}

        {/* Loading State */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 text-sm text-slate-400"
          >
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Fetching video info...</span>
          </motion.div>
        )}
      </div>

      {/* Info Text */}
      <div className="mt-4 pt-4 border-t border-white/10">
        <p className="text-xs text-slate-500 leading-relaxed">
          <strong className="text-slate-400">Add to queue:</strong> Paste a YouTube URL
          and click the + button to add it to the processing queue. Supports all YouTube URL formats.
        </p>
      </div>
    </Card>
  );
}
