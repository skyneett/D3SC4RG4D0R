import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { jobs, purgeJob } from '../services/ytdlp.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TMP_DIR = path.resolve(__dirname, '..', 'tmp');
const TTL_MS = Math.max(1, Number(process.env.TMP_TTL_MINUTES || 10)) * 60_000;
const JOB_TTL_MS = TTL_MS + 5 * 60_000;

/** @type {NodeJS.Timeout | null} */
let timer = null;

/** @returns {Promise<void>} */
export async function runCleanup() {
  const now = Date.now();

  let entries = [];
  try {
    entries = await fs.promises.readdir(TMP_DIR);
  } catch {
    return;
  }

  for (const name of entries) {
    if (name === '.gitkeep') continue;
    const target = path.join(TMP_DIR, name);
    try {
      const stat = await fs.promises.stat(target);
      if (stat.isFile() && now - stat.mtimeMs > TTL_MS) {
        await fs.promises.rm(target, { force: true });
      }
    } catch {
      // El archivo pudo desaparecer entre readdir y stat.
    }
  }

  for (const job of jobs.values()) {
    if (['queued', 'downloading', 'processing'].includes(job.status)) continue;
    const age = now - (job.finishedAt || job.createdAt);
    if (age > JOB_TTL_MS) {
      await purgeJob(job);
    }
  }
}

/** @returns {() => void} */
export function startCleanup() {
  if (timer) return () => clearInterval(timer);
  timer = setInterval(() => {
    runCleanup().catch(() => {});
  }, 60_000);
  timer.unref?.();
  runCleanup().catch(() => {});
  return () => {
    clearInterval(timer);
    timer = null;
  };
}
