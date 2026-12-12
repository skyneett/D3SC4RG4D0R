import type {
  HealthStatus,
  JobState,
  JobStatus,
  MediaInfo,
  StartDownloadRequest,
  StartDownloadResponse,
  ToolStatus,
  YtdlpUpdateResult,
} from '../types/media';

const configuredApi = (import.meta.env.VITE_API_URL || '').trim();
const BASE = configuredApi
  ? `${configuredApi.replace(/\/+$/, '').replace(/\/api$/i, '')}/api`
  : '/api';

const JOB_STATUSES: readonly JobStatus[] = [
  'queued',
  'downloading',
  'processing',
  'done',
  'error',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object';
}

function isJobStatus(value: unknown): value is JobStatus {
  return typeof value === 'string' && (JOB_STATUSES as readonly string[]).includes(value);
}

function isJobState(value: unknown): value is JobState {
  return isRecord(value) && typeof value.id === 'string' && isJobStatus(value.status);
}

function isMediaInfo(value: unknown): value is MediaInfo {
  if (!isRecord(value)) return false;
  return (
    typeof value.title === 'string' &&
    typeof value.duration === 'number' &&
    typeof value.thumbnail === 'string' &&
    typeof value.uploader === 'string' &&
    typeof value.isLive === 'boolean' &&
    typeof value.webpageUrl === 'string'
  );
}

function isStartDownloadResponse(value: unknown): value is StartDownloadResponse {
  return isRecord(value) && typeof value.id === 'string' && isJobStatus(value.status);
}

function isToolStatus(value: unknown): value is ToolStatus {
  return (
    isRecord(value) &&
    typeof value.version === 'string' &&
    (value.source === 'bundled' || value.source === 'updated') &&
    typeof value.updating === 'boolean'
  );
}

function isYtdlpUpdateResult(value: unknown): value is YtdlpUpdateResult {
  return (
    isRecord(value) &&
    typeof value.ok === 'boolean' &&
    typeof value.version === 'string' &&
    (value.source === 'bundled' || value.source === 'updated') &&
    typeof value.message === 'string'
  );
}

function isHealthStatus(value: unknown): value is HealthStatus {
  if (!isRecord(value)) return false;
  return (
    typeof value.ok === 'boolean' &&
    (value.status === 'starting' || value.status === 'ok' || value.status === 'degraded') &&
    typeof value.ytdlp === 'string' &&
    typeof value.ffmpeg === 'string' &&
    typeof value.active === 'number' &&
    typeof value.queued === 'number' &&
    typeof value.uptime === 'number'
  );
}

function errorMessage(data: unknown): string {
  if (data && typeof data === 'object' && typeof (data as { error?: unknown }).error === 'string') {
    return (data as { error: string }).error;
  }
  return 'El servidor no pudo completar la solicitud.';
}

async function readJson<T>(
  response: Response,
  guard?: (value: unknown) => value is T,
): Promise<T> {
  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(errorMessage(data));
  }

  if (guard && !guard(data)) {
    throw new Error('El servidor devolvió una respuesta inesperada.');
  }

  return data as T;
}

export async function fetchInfo(url: string, signal?: AbortSignal): Promise<MediaInfo> {
  const response = await fetch(`${BASE}/info`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
    signal,
  });

  return readJson<MediaInfo>(response, isMediaInfo);
}

export async function startDownload(payload: StartDownloadRequest): Promise<StartDownloadResponse> {
  const response = await fetch(`${BASE}/download`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  return readJson<StartDownloadResponse>(response, isStartDownloadResponse);
}

export function subscribeProgress(
  id: string,
  onUpdate?: (state: JobState) => void,
  onError?: () => void,
) {
  const source = new EventSource(`${BASE}/progress/${id}`);
  let finished = false;

  source.onmessage = (event) => {
    let data: unknown;
    try {
      data = JSON.parse(event.data);
    } catch {
      return;
    }

    if (!isJobState(data)) return;

    if (data.status === 'done' || data.status === 'error') {
      finished = true;
      source.close();
    }

    onUpdate?.(data);
  };

  source.onerror = () => {
    if (finished) return;
    finished = true;
    source.close();
    onError?.();
  };

  return () => {
    finished = true;
    source.close();
  };
}

export function fileUrl(id: string): string {
  return `${BASE}/file/${id}`;
}

export async function fetchHealth(): Promise<HealthStatus> {
  const response = await fetch(`${BASE}/health`);
  return readJson<HealthStatus>(response, isHealthStatus);
}

export async function fetchToolStatus(signal?: AbortSignal): Promise<ToolStatus> {
  const response = await fetch(`${BASE}/tools/ytdlp`, { signal });
  return readJson<ToolStatus>(response, isToolStatus);
}

export async function updateYtdlp(): Promise<YtdlpUpdateResult> {
  const response = await fetch(`${BASE}/tools/ytdlp/update`, {
    method: 'POST',
  });

  return readJson<YtdlpUpdateResult>(response, isYtdlpUpdateResult);
}
