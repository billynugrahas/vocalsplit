import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Music, AlertCircle, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';

interface FileUploadProps {
  onFilesAdded: (files: File[]) => void;
  disabled?: boolean;
  className?: string;
}

export function FileUpload({ onFilesAdded, disabled = false, className }: FileUploadProps) {
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: any[]) => {
      setError(null);

      // Handle rejected files
      if (rejectedFiles.length > 0) {
        const errors = rejectedFiles.map(({ file, errors }) => {
          const errorMessages = errors.map((e: any) => e.message).join(', ');
          return `${file.name}: ${errorMessages}`;
        });
        setError(errors.join('; '));
        return;
      }

      // Handle accepted files
      if (acceptedFiles.length > 0) {
        onFilesAdded(acceptedFiles);
      }
    },
    [onFilesAdded]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'audio/mpeg': ['.mp3'],
    },
    maxSize: 50 * 1024 * 1024, // 50MB
    multiple: true,
    disabled,
  });

  return (
    <div className={cn('w-full', className)}>
      <motion.div
        whileHover={!disabled ? { scale: 1.01 } : undefined}
        whileTap={!disabled ? { scale: 0.99 } : undefined}
      >
        <div
          {...getRootProps()}
          className={cn(
            'relative p-12 text-center cursor-pointer transition-all duration-300 min-h-[300px] flex flex-col items-center justify-center border-dashed border-2 rounded-2xl overflow-hidden glass-panel',
            isDragActive && !isDragReject && 'border-violet-500 bg-violet-500/10 shadow-[0_0_30px_rgba(139,92,246,0.3)]',
            isDragReject && 'border-rose-500 bg-rose-500/10',
            !isDragActive && !isDragReject && 'border-white/10 hover:border-white/20 hover:bg-white/5',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
        >
          <input {...getInputProps()} />

          <div className="flex flex-col items-center gap-6 relative z-10">
            {isDragReject ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="w-20 h-20 rounded-full bg-rose-500/20 flex items-center justify-center border border-rose-500/30">
                  <AlertCircle className="w-10 h-10 text-rose-400" />
                </div>
                <div>
                  <p className="text-xl font-bold text-rose-300">Invalid file type</p>
                  <p className="text-sm text-rose-200/70">MP3 files only, please</p>
                </div>
              </motion.div>
            ) : isDragActive ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="w-20 h-20 rounded-full bg-violet-500/20 flex items-center justify-center border border-violet-500/30 animate-pulse">
                  <Sparkles className="w-10 h-10 text-violet-400" />
                </div>
                <div>
                  <p className="text-xl font-bold text-violet-300">Drop it like it's hot</p>
                  <p className="text-sm text-violet-200/70">Release to start the magic</p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center gap-6"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full blur-xl opacity-40 animate-pulse-glow" />
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-2xl shadow-indigo-500/30 border border-white/20 relative z-10">
                    <Music className="w-12 h-12 text-white" />
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-indigo-500 rounded-full p-2 border-4 border-[#1e1b4b]">
                    <Upload className="w-5 h-5 text-white" />
                  </div>
                </div>

                <div>
                  <p className="text-2xl font-bold text-white mb-2 bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                    Upload your tracks
                  </p>
                  <p className="text-base text-slate-400">
                    Drag and drop MP3 files here, or click to browse
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 justify-center mt-4">
                  <span className="px-4 py-1.5 bg-white/5 border border-white/10 text-slate-300 text-xs font-medium rounded-full backdrop-blur-sm">
                    MP3 format
                  </span>
                  <span className="px-4 py-1.5 bg-white/5 border border-white/10 text-slate-300 text-xs font-medium rounded-full backdrop-blur-sm">
                    Max 50MB
                  </span>
                  <span className="px-4 py-1.5 bg-white/5 border border-white/10 text-slate-300 text-xs font-medium rounded-full backdrop-blur-sm">
                    Batch upload
                  </span>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-3 backdrop-blur-sm"
          >
            <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-rose-200">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
