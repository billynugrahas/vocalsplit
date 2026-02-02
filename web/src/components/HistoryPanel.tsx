import { History, Trash2, Download, ExternalLink } from 'lucide-react';
import type { HistoryItem } from '../types';
import { formatTimestamp } from '../lib/utils';
import { cn } from '../lib/utils';

interface HistoryPanelProps {
  history: HistoryItem[];
  onClear: () => void;
  onRemove: (id: string) => void;
  className?: string;
}

export function HistoryPanel({ history, onClear, onRemove, className }: HistoryPanelProps) {
  if (history.length === 0) {
    return (
      <div className={cn('bg-white rounded-xl shadow-lg p-6', className)}>
        <div className="flex items-center gap-2 mb-4">
          <History className="w-5 h-5 text-gray-700" />
          <h2 className="text-lg font-semibold text-gray-800">History</h2>
        </div>
        <p className="text-sm text-gray-500 text-center py-4">
          No processed files yet
        </p>
      </div>
    );
  }

  const handleDownload = (url: string, fileName: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = `vocals-${fileName}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className={cn('bg-white rounded-xl shadow-lg overflow-hidden', className)}>
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-gray-700" />
          <h2 className="text-lg font-semibold text-gray-800">
            History ({history.length})
          </h2>
        </div>
        <button
          onClick={onClear}
          className="px-3 py-1.5 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1.5"
        >
          <Trash2 className="w-4 h-4" />
          Clear
        </button>
      </div>

      <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
        {history.map((item) => (
          <div
            key={item.id}
            className="p-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center flex-shrink-0">
                <Download className="w-5 h-5 text-white" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {item.fileName}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {formatTimestamp(item.timestamp)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleDownload(item.vocalsUrl, item.originalName)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Download vocals"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onRemove(item.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remove from history"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <a
                  href={item.vocalsUrl}
                  download
                  className="inline-flex items-center gap-1 mt-2 text-xs text-blue-600 hover:text-blue-700 hover:underline"
                >
                  <ExternalLink className="w-3 h-3" />
                  {item.vocalsUrl.length > 50
                    ? `...${item.vocalsUrl.slice(-47)}`
                    : item.vocalsUrl}
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
