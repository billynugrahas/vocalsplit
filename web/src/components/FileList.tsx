import { Clock, CheckCircle, XCircle, Trash2, Music } from 'lucide-react';
import type { AudioFile } from '../types';
import { formatFileSize } from '../lib/api';
import { cn } from '../lib/utils';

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

  const getStatusIcon = (status: AudioFile['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-gray-400" />;
      case 'processing':
        return <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-600" />;
    }
  };

  const getStatusText = (status: AudioFile['status']) => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'processing':
        return 'Processing...';
      case 'completed':
        return 'Completed';
      case 'error':
        return 'Error';
    }
  };

  const getStatusColor = (status: AudioFile['status']) => {
    switch (status) {
      case 'pending':
        return 'text-gray-600 bg-gray-50';
      case 'processing':
        return 'text-blue-600 bg-blue-50';
      case 'completed':
        return 'text-green-600 bg-green-50';
      case 'error':
        return 'text-red-600 bg-red-50';
    }
  };

  return (
    <div className={cn('bg-white rounded-xl shadow-lg overflow-hidden', className)}>
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Music className="w-5 h-5 text-gray-700" />
          <h2 className="text-lg font-semibold text-gray-800">
            Queue ({files.length})
          </h2>
        </div>
        {!processing && files.length > 0 && (
          <button
            onClick={onClearAll}
            className="px-3 py-1.5 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" />
            Clear All
          </button>
        )}
      </div>

      <div className="divide-y divide-gray-100 max-h-[400px] overflow-y-auto">
        {files.map((file) => (
          <div
            key={file.id}
            className={cn(
              'p-4 hover:bg-gray-50 transition-colors',
              file.status === 'processing' && 'bg-blue-50'
            )}
          >
            <div className="flex items-start gap-3">
              <div className={cn('mt-0.5', getStatusColor(file.status))}>
                {getStatusIcon(file.status)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {file.name}
                  </p>
                  <span className={cn(
                    'text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap',
                    getStatusColor(file.status)
                  )}>
                    {getStatusText(file.status)}
                  </span>
                </div>

                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-gray-500">
                    {formatFileSize(file.size)}
                  </span>
                  {file.duration && (
                    <span className="text-xs text-gray-500">
                      {Math.floor(file.duration / 60)}:{(file.duration % 60).toString().padStart(2, '0')}
                    </span>
                  )}
                </div>

                {file.error && (
                  <p className="text-xs text-red-600 mt-2">{file.error}</p>
                )}

                {file.status === 'processing' && file.progress > 0 && (
                  <div className="mt-2">
                    <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
                        style={{ width: `${file.progress}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {Math.round(file.progress)}% complete
                    </p>
                  </div>
                )}
              </div>

              {file.status === 'pending' && !processing && (
                <button
                  onClick={() => onRemove(file.id)}
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Remove from queue"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
