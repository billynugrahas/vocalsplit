export interface AudioFile {
  id: string;
  sourceType: 'file' | 'youtube';

  // File upload fields
  file?: File;

  // YouTube fields
  youtubeUrl?: string;
  youtubeMetadata?: {
    title: string;
    uploader?: string;
    duration?: number;
  };

  // Common fields
  name: string;
  size: number;
  duration?: number;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  error?: string;
  result?: Blob;
  resultUrl?: string;
}

export interface HistoryItem {
  id: string;
  fileName: string;
  timestamp: number;
  vocalsUrl: string;
  originalName: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
}
