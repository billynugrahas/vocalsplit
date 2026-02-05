import { useState, useCallback } from 'react';
import type { AudioFile } from '../types';
import { uploadAudio, blobToUrl, validateAudioFile, downloadFromYouTube } from '../lib/api';

export function useAudioUpload() {
  const [files, setFiles] = useState<AudioFile[]>([]);
  const [processing, setProcessing] = useState(false);
  const [currentFileId, setCurrentFileId] = useState<string | null>(null);

  /**
   * Add files to the queue
   */
  const addFiles = useCallback((newFiles: File[]) => {
    const audioFiles: AudioFile[] = newFiles.map((file) => {
      const validationError = validateAudioFile(file);
      return {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        sourceType: 'file' as const,
        file,
        name: file.name,
        size: file.size,
        status: validationError ? 'error' : 'pending',
        progress: 0,
        error: validationError || undefined,
      };
    });

    setFiles((prev) => [...prev, ...audioFiles]);
  }, []);

  /**
   * Add YouTube URL to the queue
   */
  const addYouTubeUrl = useCallback((url: string, metadata: { title: string; uploader?: string; duration?: number }) => {
    const audioFile: AudioFile = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      sourceType: 'youtube' as const,
      youtubeUrl: url,
      youtubeMetadata: metadata,
      name: metadata.title,
      size: 0, // Will be known after download
      duration: metadata.duration,
      status: 'pending',
      progress: 0,
    };

    setFiles((prev) => [...prev, audioFile]);
  }, []);

  /**
   * Remove file from queue
   */
  const removeFile = useCallback((id: string) => {
    setFiles((prev) => {
      const file = prev.find((f) => f.id === id);
      if (file?.resultUrl) {
        URL.revokeObjectURL(file.resultUrl);
      }
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  /**
   * Clear all files
   */
  const clearAll = useCallback(() => {
    files.forEach((file) => {
      if (file.resultUrl) {
        URL.revokeObjectURL(file.resultUrl);
      }
    });
    setFiles([]);
  }, [files]);

  /**
   * Process all pending files
   */
  const processFiles = useCallback(
    async (onFileComplete?: (file: AudioFile) => void, onAllComplete?: () => void) => {
      const pendingFiles = files.filter((f) => f.status === 'pending');

      if (pendingFiles.length === 0) {
        return;
      }

      setProcessing(true);

      for (const file of pendingFiles) {
        setCurrentFileId(file.id);

        // Update file status to processing
        setFiles((prev) =>
          prev.map((f) =>
            f.id === file.id ? { ...f, status: 'processing' as const } : f
          )
        );

        try {
          let result: Blob;

          // Handle YouTube items differently
          if (file.sourceType === 'youtube') {
            // Download audio from YouTube first
            const { blob: audioBlob } = await downloadFromYouTube(file.youtubeUrl!);

            // Create a File from the blob
            const audioFile = new File([audioBlob], 'youtube_audio.mp3', {
              type: 'audio/mpeg',
            });

            // Then upload for vocal extraction
            result = await uploadAudio(audioFile);
          } else {
            // Regular file upload
            result = await uploadAudio(file.file!);
          }

          const resultUrl = blobToUrl(result);

          // Update file with result
          setFiles((prev) =>
            prev.map((f) =>
              f.id === file.id
                ? {
                    ...f,
                    status: 'completed' as const,
                    progress: 100,
                    result,
                    resultUrl,
                  }
                : f
            )
          );

          // Notify completion
          const completedFile = {
            ...file,
            status: 'completed' as const,
            progress: 100,
            result,
            resultUrl,
          };
          onFileComplete?.(completedFile);
        } catch (error) {
          // Update file with error
          setFiles((prev) =>
            prev.map((f) =>
              f.id === file.id
                ? {
                    ...f,
                    status: 'error' as const,
                    error: error instanceof Error ? error.message : 'Failed to process file',
                  }
                : f
            )
          );
        }
      }

      setCurrentFileId(null);
      setProcessing(false);
      onAllComplete?.();
    },
    [files]
  );

  /**
   * Process a single file
   */
  const processFile = useCallback(
    async (id: string, _onProgress?: (progress: number) => void): Promise<void> => {
      const file = files.find((f) => f.id === id);
      if (!file || file.status !== 'pending') {
        return;
      }

      setCurrentFileId(id);
      setFiles((prev) =>
        prev.map((f) => (f.id === id ? { ...f, status: 'processing' as const } : f))
      );

      try {
        let result: Blob;

        // Handle YouTube items differently
        if (file.sourceType === 'youtube') {
          // Download audio from YouTube first
          const { blob: audioBlob } = await downloadFromYouTube(file.youtubeUrl!);

          // Create a File from the blob
          const audioFile = new File([audioBlob], 'youtube_audio.mp3', {
            type: 'audio/mpeg',
          });

          // Then upload for vocal extraction
          result = await uploadAudio(audioFile);
        } else {
          // Regular file upload
          result = await uploadAudio(file.file!);
        }

        const resultUrl = blobToUrl(result);

        setFiles((prev) =>
          prev.map((f) =>
            f.id === id
              ? {
                  ...f,
                  status: 'completed' as const,
                  progress: 100,
                  result,
                  resultUrl,
                }
              : f
          )
        );
      } catch (error) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === id
              ? {
                  ...f,
                  status: 'error' as const,
                  error: error instanceof Error ? error.message : 'Failed to process file',
                }
              : f
          )
        );
        throw error;
      } finally {
        setCurrentFileId(null);
      }
    },
    [files]
  );

  /**
   * Get current processing file
   */
  const getCurrentFile = useCallback((): AudioFile | null => {
    if (!currentFileId) return null;
    return files.find((f) => f.id === currentFileId) || null;
  }, [currentFileId, files]);

  /**
   * Get statistics
   */
  const getStats = useCallback(() => {
    return {
      total: files.length,
      pending: files.filter((f) => f.status === 'pending').length,
      processing: files.filter((f) => f.status === 'processing').length,
      completed: files.filter((f) => f.status === 'completed').length,
      error: files.filter((f) => f.status === 'error').length,
    };
  }, [files]);

  return {
    files,
    processing,
    currentFile: getCurrentFile(),
    addFiles,
    addYouTubeUrl,
    removeFile,
    clearAll,
    processFiles,
    processFile,
    getStats,
  };
}
