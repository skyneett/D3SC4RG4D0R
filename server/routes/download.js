import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { validateMediaUrl } from '../utils/validateUrl.js';
import {
  TMP_DIR,
  createJob,
  dumpInfo,
  getBinarySnapshot,
  getJob,
  publicState,
  queueStats,
} from '../services/ytdlp.js';

const router = Router();
const JOB_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MP3_QUALITIES = new Set(['320K', '192K', '128K']);
const MP4_QUALITIES = new Set(['best', '1080', '720', '480']);

/**
 * @param {(req: import('express').Request, res: import('express').Response, next: import('express').NextFunction) => unknown} fn
 * @returns {import('express').RequestHandler}
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

router.post('/info', asyncHandler(async (req, res) => {
  const url = validateMediaUrl(req.body?.url);
  if (!url.ok) return res.status(400).json({ error: url.error });

  try {
    const info = await dumpInfo(url.url);
    return res.json({
      videoId: info.id,
      title: info.title || 'Video',
      duration: Number(info.duration) || 0,
      thumbnail: info.thumbnail || '',
      uploader: info.uploader || info.channel || '',
      isLive: Boolean(info.is_live),
      webpageUrl: info.webpage_url || url.url,
    });
  } catch (error) {
    return res.status(422).json({ error: error.message });
  }
}));

router.post('/download', asyncHandler(async (req, res) => {
  const url = validateMediaUrl(req.body?.url);
  if (!url.ok) return res.status(400).json({ error: url.error });

  const format = /** @type {import('../types.js').JobFormat} */ (req.body?.format === 'mp4' ? 'mp4' : 'mp3');
  const allowed = format === 'mp3' ? MP3_QUALITIES : MP4_QUALITIES;
  const quality = allowed.has(req.body?.quality)
    ? req.body.quality
    : format === 'mp3'
      ? '320K'
      : 'best';

  const title = typeof req.body?.title === 'string' ? req.body.title.slice(0, 200) : '';

  const job = createJob({
    url: url.url,
    format,
    quality,
    title,
  });

  return res.status(202).json({ id: job.id, status: job.status });
}));

router.get('/progress/:id', (req, res) => {
  if (!JOB_ID.test(req.params.id)) {
    return res.status(400).json({ error: 'Identificador de descarga no válido.' });
  }

  const job = getJob(req.params.id);
  if (!job) {
    return res.status(404).json({ error: 'La descarga no existe o ya expiró.' });
  }

  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  let closed = false;
  /** @type {NodeJS.Timeout | null} */
  let heartbeat = null;

  /** @param {import('../types.js').JobState} data */
  const send = (data) => {
    if (closed) return;
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  const close = () => {
    if (closed) return;
    closed = true;
    if (heartbeat) clearInterval(heartbeat);
    job.emitter.off('update', onUpdate);
    res.end();
  };

  /** @param {import('../types.js').JobState} data */
  const onUpdate = (data) => {
    send(data);
    if (data.status === 'done' || data.status === 'error') {
      setTimeout(close, 120);
    }
  };

  const current = publicState(job);
  send(current);

  if (current.status === 'done' || current.status === 'error') {
    setTimeout(close, 120);
    return;
  }

  job.emitter.on('update', onUpdate);
  heartbeat = setInterval(() => {
    if (!closed) res.write(': ping\n\n');
  }, 15_000);

  req.on('close', close);
});

router.get('/file/:id', asyncHandler(async (req, res) => {
  if (!JOB_ID.test(req.params.id)) {
    return res.status(400).json({ error: 'Identificador de descarga no válido.' });
  }

  const job = getJob(req.params.id);
  if (!job) {
    return res.status(404).json({ error: 'La descarga no existe o ya expiró.' });
  }

  if (job.status !== 'done' || !job.filePath) {
    return res.status(409).json({ error: 'La descarga todavía no está lista.' });
  }

  const resolved = path.resolve(job.filePath);
  if (!resolved.startsWith(`${TMP_DIR}${path.sep}`)) {
    return res.status(400).json({ error: 'Ruta de archivo no válida.' });
  }

  try {
    await fs.promises.access(resolved, fs.constants.R_OK);
  } catch {
    return res.status(410).json({ error: 'El archivo ya expiró. Vuelve a descargarlo.' });
  }

  res.setHeader('Cache-Control', 'private, no-store');
  return res.download(resolved, job.filename || path.basename(resolved), (error) => {
    if (error && !res.headersSent) {
      res.status(500).json({ error: 'No se pudo enviar el archivo.' });
    }
  });
}));

router.get('/health', (_req, res) => {
  const binaries = getBinarySnapshot();
  const stats = queueStats();
  const checking = !binaries;
  const ok = checking || binaries.ok;

  res.status(ok ? 200 : 503).json({
    ok,
    status: checking ? 'starting' : binaries.ok ? 'ok' : 'degraded',
    ytdlp: checking ? 'checking' : binaries.ytdlp,
    ffmpeg: checking ? 'checking' : binaries.ffmpeg,
    active: stats.active,
    queued: stats.queued,
    uptime: Math.round(process.uptime()),
  });
});

export default router;
