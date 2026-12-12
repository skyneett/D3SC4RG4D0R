export type DownloadFormat = 'mp3' | 'mp4';
export type Mp3Quality = '320K' | '192K' | '128K';
export type Mp4Quality = 'best' | '1080' | '720' | '480';
export type DownloadQuality = Mp3Quality | Mp4Quality;

export type JobStatus = 'queued' | 'downloading' | 'processing' | 'done' | 'error';
export type Phase = 'idle' | 'inspecting' | 'ready' | 'starting' | 'downloading' | 'done' | 'error';

export interface MediaInfo {
  videoId?: string;
  title: string;
  duration: number;
  thumbnail: string;
  uploader: string;
  isLive: boolean;
  webpageUrl: string;
}

export interface JobState {
  id: string;
  title?: string;
  format?: DownloadFormat;
  quality?: DownloadQuality;
  status: JobStatus;
  progress?: number;
  eta?: string;
  speed?: string;
  total?: string;
  stage?: string;
  filename?: string;
  size?: number;
  error?: string;
  createdAt?: number;
  finishedAt?: number;
}

export interface StartDownloadRequest {
  url: string;
  format: DownloadFormat;
  quality: DownloadQuality;
  title?: string;
}

export interface StartDownloadResponse {
  id: string;
  status: JobStatus;
}

export type YtdlpSource = 'bundled' | 'updated';

export interface ToolStatus {
  version: string;
  source: YtdlpSource;
  updating: boolean;
}

export interface YtdlpUpdateResult {
  ok: boolean;
  version: string;
  source: YtdlpSource;
  message: string;
}

export interface HealthStatus {
  ok: boolean;
  status: 'starting' | 'ok' | 'degraded';
  ytdlp: string;
  ffmpeg: string;
  active: number;
  queued: number;
  uptime: number;
}
