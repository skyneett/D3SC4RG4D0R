import { Router } from 'express';
import { getBinaries, getYtdlpSource, queueStats } from '../services/ytdlp.js';
import { isUpdatingYtdlp, updateYtdlp } from '../services/ytdlpUpdater.js';

const router = Router();

/**
 * @param {(req: import('express').Request, res: import('express').Response, next: import('express').NextFunction) => unknown} fn
 * @returns {import('express').RequestHandler}
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

router.get('/tools/ytdlp', asyncHandler(async (_req, res) => {
  const binaries = await getBinaries(true);
  return res.json({
    version: binaries.ytdlp || '',
    source: getYtdlpSource(),
    updating: isUpdatingYtdlp(),
  });
}));

router.post('/tools/ytdlp/update', asyncHandler(async (_req, res) => {
  const stats = queueStats();
  if (stats.active > 0) {
    return res.status(409).json({ error: 'Espera a que terminen las descargas en curso.' });
  }

  try {
    const result = await updateYtdlp();
    const binaries = await getBinaries(true);
    return res.json({
      ok: true,
      version: binaries.ytdlp || result.version,
      source: getYtdlpSource(),
      message: result.message,
    });
  } catch (error) {
    if (error?.code === 'UPDATE_IN_PROGRESS') {
      return res.status(409).json({ error: error.message });
    }
    return res.status(502).json({ error: error?.message || 'No se pudo actualizar yt-dlp.' });
  }
}));

export default router;
