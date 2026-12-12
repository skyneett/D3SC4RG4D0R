import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchInfo, startDownload, subscribeProgress } from '../lib/api';
import { looksLikeMedia } from '../lib/media';
import type {
  DownloadFormat,
  DownloadQuality,
  JobState,
  MediaInfo,
  Mp3Quality,
  Mp4Quality,
  Phase,
} from '../types/media';

const DEFAULT_MP3: Mp3Quality = '320K';
const DEFAULT_MP4: Mp4Quality = 'best';
const BUSY: ReadonlySet<Phase> = new Set<Phase>(['inspecting', 'starting', 'downloading']);

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

export function useDownload() {
  const [url, setUrlState] = useState('');
  const [format, setFormatState] = useState<DownloadFormat>('mp3');
  const [quality, setQuality] = useState<DownloadQuality>(DEFAULT_MP3);
  const [phase, setPhase] = useState<Phase>('idle');
  const [info, setInfo] = useState<MediaInfo | null>(null);
  const [job, setJob] = useState<JobState | null>(null);
  const [error, setError] = useState('');

  const phaseRef = useRef<Phase>(phase);
  const mountedRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const streamRef = useRef<(() => void) | null>(null);
  const lastUrlRef = useRef('');

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      streamRef.current?.();
      streamRef.current = null;
      abortRef.current?.abort();
    };
  }, []);

  const closeStream = useCallback(() => {
    streamRef.current?.();
    streamRef.current = null;
  }, []);

  const inspect = useCallback(async (target: string): Promise<MediaInfo | null> => {
    if (!target || !looksLikeMedia(target)) return null;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setPhase('inspecting');
    setError('');

    try {
      const data = await fetchInfo(target, controller.signal);
      if (!mountedRef.current || controller.signal.aborted) return null;

      setInfo(data);
      setError('');
      setPhase('ready');
      return data;
    } catch (caught) {
      if (controller.signal.aborted || isAbortError(caught)) return null;
      if (!mountedRef.current) return null;

      setInfo(null);
      setError(messageOf(caught, 'No se pudo leer el enlace.'));
      setPhase('error');
      return null;
    }
  }, []);

  const setUrl = useCallback((value: string) => {
    closeStream();
    abortRef.current?.abort();
    lastUrlRef.current = '';
    setUrlState(value);
    setInfo(null);
    setJob(null);
    setError('');
    setPhase('idle');
  }, [closeStream]);

  useEffect(() => {
    if (!looksLikeMedia(url)) {
      lastUrlRef.current = '';
      setInfo(null);
      setError('');
      setPhase('idle');
      return;
    }

    if (lastUrlRef.current === url) return;

    const timer = setTimeout(() => {
      if (!['idle', 'error'].includes(phaseRef.current)) return;
      lastUrlRef.current = url;
      inspect(url);
    }, 750);

    return () => clearTimeout(timer);
  }, [url, inspect]);

  const setFormat = useCallback((next: DownloadFormat) => {
    setFormatState(next);
    setQuality(next === 'mp3' ? DEFAULT_MP3 : DEFAULT_MP4);
  }, []);

  const download = useCallback(async () => {
    if (!looksLikeMedia(url)) {
      setError('Pega un enlace válido de YouTube, Instagram o X.');
      setPhase('error');
      return;
    }

    if (BUSY.has(phaseRef.current)) return;

    closeStream();
    setError('');

    let currentInfo = info;
    if (!currentInfo) {
      currentInfo = await inspect(url);
      if (!currentInfo) return;
    }

    setPhase('starting');

    try {
      const created = await startDownload({
        url,
        format,
        quality,
        title: currentInfo.title,
      });

      if (!mountedRef.current) return;

      setJob({
        id: created.id,
        status: created.status || 'queued',
        progress: 0,
        format,
        quality,
        title: currentInfo.title,
      });
      setPhase('downloading');

      streamRef.current = subscribeProgress(
        created.id,
        (state) => {
          if (!mountedRef.current) return;
          setJob(state);

          if (state.status === 'done') {
            setPhase('done');
            setError('');
          } else if (state.status === 'error') {
            setPhase('error');
            setError(state.error || 'No se pudo completar la descarga.');
          }
        },
        () => {
          if (!mountedRef.current) return;
          setPhase('error');
          setError('Se perdió la conexión con el servidor. Inténtalo de nuevo.');
        },
      );
    } catch (caught) {
      if (!mountedRef.current) return;
      setPhase('error');
      setError(messageOf(caught, 'No se pudo iniciar la descarga.'));
    }
  }, [url, info, format, quality, inspect, closeStream]);

  const reset = useCallback(() => {
    closeStream();
    abortRef.current?.abort();
    lastUrlRef.current = '';
    setUrlState('');
    setInfo(null);
    setJob(null);
    setError('');
    setPhase('idle');
  }, [closeStream]);

  const busy = BUSY.has(phase);
  const validUrl = looksLikeMedia(url);

  return {
    url,
    setUrl,
    format,
    setFormat,
    quality,
    setQuality,
    phase,
    info,
    job,
    error,
    busy,
    validUrl,
    canDownload: validUrl && !busy,
    download,
    retry: download,
    reset,
  };
}
