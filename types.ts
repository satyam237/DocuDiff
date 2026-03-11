export interface DiffResult {
  summary: string;
  diffContentHtml: string;
}

export interface FileState {
  file: File | null;
  preview: string | null; // Just a placeholder for icon or name
}

export enum ProcessingStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  ANALYZING = 'ANALYZING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}
