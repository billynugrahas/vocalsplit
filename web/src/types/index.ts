export interface AudioFile {
  id: string;
  file: File;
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
