import { useState, useCallback } from 'react';
import { downloadFromYouTube, uploadAudio, type YouTubeMetadata } from '../lib/api';

export interface YouTubeDownloadState {
  url: string;
  status: 'idle' | 'downloading' | 'processing' | 'completed' | 'error';
  progress: number;
  error?: string;
  resultBlob?: Blob;
  resultUrl?: string;
  metadata?: YouTubeMetadata;
}

export function useYouTubeDownload() {
  const [state, setState] = useState<YouTubeDownloadState>({
    url: '',
    status: 'idle',
    progress: 0,
  });

  /**
   * Reset the download state
   */
  const reset = useCallback(() => {
    setState({
      url: '',
      status: 'idle',
      progress: 0,
      metadata: undefined,
    });
  }, []);

  /**
   * Update the YouTube URL
   */
  const setUrl = useCallback((url: string) => {
    setState((prev) => ({ ...prev, url }));
  }, []);

  /**
   * Download audio from YouTube and extract vocals (two-step process)
   */
  const downloadAndExtract = useCallback(
    async (onProgress?: (progress: number, stage: string) => void) => {
      if (!state.url.trim()) {
        setState((prev) => ({
          ...prev,
          status: 'error',
          error: 'Please enter a YouTube URL',
        }));
        return;
      }

      // Basic YouTube URL validation
      const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/;
      if (!youtubeRegex.test(state.url)) {
        setState((prev) => ({
          ...prev,
          status: 'error',
          error: 'Invalid YouTube URL. Please enter a valid URL.',
        }));
        return;
      }

      setState((prev) => ({ ...prev, status: 'downloading', progress: 0, error: undefined }));

      try {
        // Step 1: Download audio from YouTube with metadata
        onProgress?.(10, 'Downloading from YouTube...');

        const { blob: audioBlob, metadata } = await downloadFromYouTube(state.url);

        console.log('[Hook] Received metadata:', metadata);
        console.log('[Hook] Metadata title:', metadata.title);
        console.log('[Hook] Metadata uploader:', metadata.uploader);

        // Store metadata
        setState((prev) => ({ ...prev, metadata }));

        onProgress?.(50, `Download complete: "${metadata.title}"`);

        // Step 2: Extract vocals from downloaded audio
        setState((prev) => ({ ...prev, status: 'processing', progress: 50 }));

        // Create a File from the Blob
        const audioFile = new File([audioBlob], 'youtube_audio.mp3', {
          type: 'audio/mpeg',
        });

        onProgress?.(60, 'Extracting vocals...');

        // Upload and extract vocals
        const vocalsBlob = await uploadAudio(audioFile);

        onProgress?.(100, 'Complete!');

        const resultUrl = URL.createObjectURL(vocalsBlob);

        setState({
          url: state.url,
          status: 'completed',
          progress: 100,
          resultBlob: vocalsBlob,
          resultUrl,
          metadata,
        });
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Failed to download or process audio';

        setState((prev) => ({
          ...prev,
          status: 'error',
          error: errorMessage,
        }));
      }
    },
    [state.url]
  );

  /**
   * Download the result blob as a file
   */
  const downloadResult = useCallback((filename?: string) => {
    if (!state.resultBlob) return;

    const url = URL.createObjectURL(state.resultBlob);
    const a = document.createElement('a');
    a.href = url;

    // Use video title for filename if available
    const defaultFilename = state.metadata?.title
      ? `${state.metadata.title} - vocals.mp3`
      : 'vocals.mp3';

    a.download = filename || defaultFilename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [state.resultBlob, state.metadata]);

  return {
    state,
    setUrl,
    downloadAndExtract,
    downloadResult,
    reset,
  };
}
