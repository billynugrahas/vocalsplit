import { useState } from 'react';
import { Music, Sparkles, Zap } from 'lucide-react';
import { FileUpload } from './components/FileUpload';
import { FileList } from './components/FileList';
import { AudioPlayer } from './components/AudioPlayer';
import { HistoryPanel } from './components/HistoryPanel';
import { ProgressBar } from './components/ProgressBar';
import { useAudioUpload } from './hooks/useAudioUpload';
import { useHistory } from './hooks/useHistory';
import { useProgress } from './hooks/useProgress';

function App() {
  const {
    files,
    processing,
    currentFile,
    addFiles,
    removeFile,
    clearAll,
    processFiles,
    getStats,
  } = useAudioUpload();

  const { history, addToHistory, clearHistory, removeFromHistory } = useHistory();
  const { progress, startProgress, completeProgress } = useProgress();

  const [processingFileName, setProcessingFileName] = useState<string | null>(null);

  const stats = getStats();

  const handleProcessFiles = async () => {
    const pendingFiles = files.filter((f) => f.status === 'pending');
    if (pendingFiles.length === 0) return;

    setProcessingFileName(pendingFiles[0].name);
    const estimatedTime = pendingFiles.reduce((acc, f) => acc + (f.duration || 180), 0) * 750;

    startProgress(estimatedTime);

    await processFiles(
      // onFileComplete
      (file) => {
        if (file.resultUrl && file.result) {
          addToHistory({
            fileName: file.name.replace('.mp3', '-vocals.mp3'),
            originalName: file.name,
            vocalsUrl: file.resultUrl,
          });
        }
        setProcessingFileName(null);
      },
      // onAllComplete
      () => {
        completeProgress();
        setProcessingFileName(null);
      }
    );
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
              <Music className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white">Spleeter Vocal Separator</h1>
          </div>
          <p className="text-white/90 text-lg max-w-2xl mx-auto">
            Extract vocals from any MP3 file using AI-powered source separation
          </p>
          <div className="flex items-center justify-center gap-4 mt-4">
            <div className="flex items-center gap-1.5 text-white/80 text-sm">
              <Sparkles className="w-4 h-4" />
              <span>AI-Powered</span>
            </div>
            <div className="flex items-center gap-1.5 text-white/80 text-sm">
              <Zap className="w-4 h-4" />
              <span>Fast Processing</span>
            </div>
            <div className="flex items-center gap-1.5 text-white/80 text-sm">
              <Music className="w-4 h-4" />
              <span>High Quality</span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Upload and Queue */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upload Zone */}
            <FileUpload
              onFilesAdded={addFiles}
              disabled={processing}
              className="bg-white/95 backdrop-blur-sm"
            />

            {/* Queue */}
            {files.length > 0 && (
              <FileList
                files={files}
                onRemove={removeFile}
                onClearAll={clearAll}
                processing={processing}
              />
            )}

            {/* Progress Section */}
            {(processing || progress > 0) && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Processing...
                </h3>
                <ProgressBar
                  progress={progress}
                  label={processingFileName || 'Processing files'}
                  showPercentage
                />
                {currentFile && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <span className="font-medium">Current:</span> {currentFile.name}
                    </p>
                  </div>
                )}
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-gray-600">
                    {stats.completed} of {stats.total} files completed
                  </span>
                  {stats.error > 0 && (
                    <span className="text-red-600">
                      {stats.error} failed
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Process Button */}
            {files.some((f) => f.status === 'pending') && !processing && (
              <button
                onClick={handleProcessFiles}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl hover:opacity-90 transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                Process {stats.pending} File{stats.pending !== 1 ? 's' : ''}
              </button>
            )}

            {/* Results Section */}
            {files.some((f) => f.status === 'completed' && f.resultUrl) && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Results
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {files
                    .filter((f) => f.status === 'completed' && f.resultUrl)
                    .map((file) => (
                      <AudioPlayer
                        key={file.id}
                        src={file.resultUrl!}
                        label={`${file.name.replace('.mp3', '')} - Vocals`}
                        downloadLabel={`${file.name.replace('.mp3', '')}-vocals.mp3`}
                      />
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: History */}
          <div className="lg:col-span-1">
            <HistoryPanel
              history={history}
              onClear={clearHistory}
              onRemove={removeFromHistory}
              className="sticky top-6"
            />
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-white/70 text-sm">
          <p>Powered by Spleeter & FastAPI • Built with React + Vite</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
