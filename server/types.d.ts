import type { EventEmitter } from 'node:events';

export type JobStatus = 'queued' | 'downloading' | 'processing' | 'done' | 'error';
export type JobFormat = 'mp3' | 'mp4';
export type MediaKind = 'youtube' | 'instagram' | 'x';

export interface ValidationResult {
  ok: boolean;
  url?: string;
  kind?: MediaKind;
  error?: string;
}

export interface Job {
  id: string;
  url: string;
  format: JobFormat;
  quality: string;
  title: string;
  status: JobStatus;
  progress: number;
  eta: string;
  speed: string;
  total: string;
  stage: string;
  filename: string;
  size: number;
  error: string;
  filePath: string;
  createdAt: number;
  finishedAt: number;
  emitter: EventEmitter;
  _lastEmit?: number;
}

export interface JobState {
  id: string;
  title: string;
  format: JobFormat;
  quality: string;
  status: JobStatus;
  progress: number;
  eta: string;
  speed: string;
  total: string;
  stage: string;
  filename: string;
  size: number;
  error: string;
  createdAt: number;
  finishedAt: number;
}

export interface Binaries {
  ytdlp: string | null;
  ffmpeg: string | null;
  ok: boolean;
}

export interface YtdlpInfo {
  id: string;
  title?: string;
  duration?: number | string;
  thumbnail?: string;
  uploader?: string;
  channel?: string;
  is_live?: boolean;
  webpage_url?: string;
  _type?: string;
  [key: string]: unknown;
}

export interface UpdateResult {
  version: string;
  message: string;
}
