import { useState } from 'react';
import { Music, Sparkles, Zap, Layers, Github } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileUpload } from './components/FileUpload';
import { FileList } from './components/FileList';
import { AudioPlayer } from './components/AudioPlayer';
import { HistoryPanel } from './components/HistoryPanel';
import { ProgressBar } from './components/ProgressBar';
import { YouTubeDownload } from './components/YouTubeDownload';
import { Button } from './components/ui/Button';
import { Card } from './components/ui/Card';
import { useAudioUpload } from './hooks/useAudioUpload';
import { useHistory } from './hooks/useHistory';
import { useProgress } from './hooks/useProgress';

function App() {
  const {
    files,
    processing,
    currentFile,
    addFiles,
    addYouTubeUrl,
    removeFile,
    clearAll,
    processFiles,
    getStats,
  } = useAudioUpload();

  const { history, addToHistory, clearHistory, removeFromHistory } = useHistory();
  const { progress, startProgress, completeProgress } = useProgress();

  const [processingFileName, setProcessingFileName] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'youtube'>('upload');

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
    <div className="min-h-screen py-6 px-4 relative overflow-hidden text-slate-200">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-slate-800/20 rounded-full blur-[120px] animate-float" />
        <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] bg-zinc-800/20 rounded-full blur-[100px] animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-[30%] right-[20%] w-[20%] h-[20%] bg-neutral-800/10 rounded-full blur-[80px] animate-float" style={{ animationDelay: '4s' }} />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <header className="mb-12 flex flex-col items-center text-center">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-slate-300 mb-6 backdrop-blur-md"
          >
            <Sparkles className="w-3 h-3" />
            <span>Next-Gen Vocal Isolation</span>
          </motion.div>

          <motion.h1
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold text-white tracking-tight mb-4"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-300 to-slate-500">
              VocalSplit
            </span>
          </motion.h1>

          <motion.p
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg text-slate-400 max-w-2xl mx-auto mb-8"
          >
            Unleash the hidden vocals in your music with professional-grade AI separation.
            Drag, drop, and let the algorithm do the magic.
          </motion.p>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-wrap gap-4 justify-center"
          >
            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-lg border border-white/10 text-slate-200">
              <Zap className="w-4 h-4" />
              <span className="text-sm font-medium">Lightning Fast</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-lg border border-white/10 text-slate-200">
              <Layers className="w-4 h-4" />
              <span className="text-sm font-medium">2-Stem Model</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-lg border border-white/10 text-slate-200">
              <Music className="w-4 h-4" />
              <span className="text-sm font-medium">High Fidelity</span>
            </div>
          </motion.div>
        </header>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Upload and Queue */}
          <div className="lg:col-span-2 space-y-8">
            {/* Tabbed Input Area */}
            <section>
              <Card variant="neon" className="p-0 overflow-hidden shadow-2xl shadow-black/30">
                {/* Tab Strip */}
                <div className="flex border-b border-white/10 bg-white/5 backdrop-blur-md">
                  <button
                    onClick={() => setActiveTab('upload')}
                    className={`flex-1 px-6 py-3 text-sm font-medium transition-all duration-200 ${
                      activeTab === 'upload'
                        ? 'text-white border-b-2 border-white shadow-[0_2px_10px_rgba(255,255,255,0.3)]'
                        : 'text-slate-400 hover:text-slate-200 border-b-2 border-transparent'
                    }`}
                  >
                    Upload File
                  </button>
                  <button
                    onClick={() => setActiveTab('youtube')}
                    className={`flex-1 px-6 py-3 text-sm font-medium transition-all duration-200 ${
                      activeTab === 'youtube'
                        ? 'text-white border-b-2 border-white shadow-[0_2px_10px_rgba(255,255,255,0.3)]'
                        : 'text-slate-400 hover:text-slate-200 border-b-2 border-transparent'
                    }`}
                  >
                    YouTube Link
                  </button>
                </div>

                {/* Tab Content */}
                <div className="p-6">
                  <AnimatePresence mode="wait">
                    {activeTab === 'upload' ? (
                      <motion.div
                        key="upload"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                      >
                        <FileUpload
                          onFilesAdded={addFiles}
                          disabled={processing}
                        />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="youtube"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                      >
                        <YouTubeDownload
                          onAddToQueue={addYouTubeUrl}
                          disabled={processing}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Card>
            </section>

            {/* Queue */}
            <AnimatePresence>
              {files.length > 0 && (
                <motion.section
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <FileList
                    files={files}
                    onRemove={removeFile}
                    onClearAll={clearAll}
                    processing={processing}
                  />
                </motion.section>
              )}
            </AnimatePresence>

            {/* Progress Section */}
            <AnimatePresence>
              {(processing || progress > 0) && (
                <motion.section
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <Card variant="neon" className="p-6 relative overflow-hidden">
                    <div className="flex justify-between items-center mb-4 relative z-10">
                      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                        Processing Queue
                      </h3>
                      <span className="text-xs text-slate-400 font-mono">
                        {stats.completed}/{stats.total} COMPLETED
                      </span>
                    </div>

                    <ProgressBar
                      progress={progress}
                      label={processingFileName || 'Processing files...'}
                      showPercentage
                      variant="neon"
                    />

                    {currentFile && (
                      <div className="mt-4 p-3 bg-white/5 rounded-lg border border-white/10 flex items-center justify-between">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="w-8 h-8 rounded bg-white/10 flex items-center justify-center">
                            <Music className="w-4 h-4 text-slate-300" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs text-slate-400 uppercase tracking-wider mb-0.5">Currently Extracting</p>
                            <p className="text-sm font-medium text-white truncate">{currentFile.name}</p>
                          </div>
                        </div>
                        <div className="h-2 w-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)]" />
                      </div>
                    )}
                  </Card>
                </motion.section>
              )}
            </AnimatePresence>

            {/* Process Button */}
            <AnimatePresence>
              {files.some((f) => f.status === 'pending') && !processing && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                >
                  <Button
                    onClick={handleProcessFiles}
                    size="lg"
                    className="w-full h-16 text-lg font-bold tracking-wide uppercase shadow-[0_0_20px_rgba(255,255,255,0.2)] bg-white text-black hover:bg-slate-200"
                  >
                    <Sparkles className="w-5 h-5 mr-2 animate-pulse" />
                    Start Extraction ({stats.pending})
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Results Section */}
            {files.some((f) => f.status === 'completed' && f.resultUrl) && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                  <span className="text-sm font-medium text-slate-400 uppercase tracking-widest">Results</span>
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {files
                    .filter((f) => f.status === 'completed' && f.resultUrl)
                    .map((file) => (
                      <motion.div
                        key={file.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      >
                        <AudioPlayer
                          src={file.resultUrl!}
                          label={`${file.name.replace('.mp3', '')} - Vocals`}
                          downloadLabel={`${file.name.replace('.mp3', '')}-vocals.mp3`}
                        />
                      </motion.div>
                    ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Column: History */}
          <div className="lg:col-span-1">
            <HistoryPanel
              history={history}
              onClear={clearHistory}
              onRemove={removeFromHistory}
              className="sticky top-6 shadow-2xl shadow-black/20"
            />
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-20 py-8 border-t border-white/5 text-center">
          <p className="text-slate-500 text-sm flex items-center justify-center gap-2">
            <span>Powered by</span>
            <span className="text-white font-medium">Spleeter AI</span>
          </p>
          <p className="text-slate-600 text-xs mt-3">
            Vibecoded by{' '}
            <a
              href="https://github.com/billynugrahas"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-white transition-colors"
            >
              @billynugrahas
            </a>
          </p>
          <div className="flex justify-center mt-4 space-x-4">
            <a
              href="https://github.com/billynugrahas"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-600 hover:text-white transition-colors"
            >
              <Github className="w-5 h-5" />
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
