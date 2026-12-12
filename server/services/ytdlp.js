import { spawn } from 'node:child_process';
import { EventEmitter } from 'node:events';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** @typedef {import('../types.js').Job} Job */
/** @typedef {import('../types.js').Binaries} Binaries */
/** @typedef {import('../types.js').YtdlpInfo} YtdlpInfo */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const TMP_DIR = process.env.DOWNLOAD_TMP_DIR
  ? path.resolve(process.env.DOWNLOAD_TMP_DIR)
  : path.resolve(__dirname, '..', 'tmp');

const UPDATE_DIR = process.env.YTDLP_UPDATE_DIR
  ? path.resolve(process.env.YTDLP_UPDATE_DIR)
  : path.join(process.env.LOCALAPPDATA || os.homedir(), 'El Descargador', 'bin');
const UPDATE_EXE = path.join(UPDATE_DIR, 'yt-dlp.exe');

export function getYtdlpUpdateDir() {
  return UPDATE_DIR;
}

export function getYtdlpCommand() {
  return UPDATE_EXE && fs.existsSync(UPDATE_EXE) ? UPDATE_EXE : 'yt-dlp';
}

export function getYtdlpSource() {
  return UPDATE_EXE && fs.existsSync(UPDATE_EXE) ? 'updated' : 'bundled';
}

export const jobs = /** @type {Map<string, Job>} */ (new Map());
/** @type {Job[]} */
const queue = [];
/** @type {Set<import('node:child_process').ChildProcess>} */
const activeChildren = new Set();
let activeCount = 0;

const MAX_CONCURRENT = Math.max(1, Number(process.env.MAX_CONCURRENT || 2));
const MAX_FILESIZE_MB = Math.max(1, Number(process.env.MAX_FILESIZE_MB || 500));
const JOB_TIMEOUT_MS = Math.max(1, Number(process.env.MAX_DOWNLOAD_MINUTES || 30)) * 60_000;
const PROBE_TIMEOUT_MS = Math.max(1000, Number(process.env.BIN_PROBE_TIMEOUT_MS || 20_000));

/** @type {{ at: number, value: Binaries | null }} */
let binCache = { at: 0, value: null };

export async function ensureTmpDir() {
  await fs.promises.mkdir(TMP_DIR, { recursive: true });
}

/**
 * @param {string} command
 * @param {string[]} args
 * @returns {Promise<string | null>}
 */
export async function probe(command, args) {
  return new Promise((resolve) => {
    let output = '';
    let settled = false;
    let child;

    try {
      child = spawn(command, args, { windowsHide: true });
    } catch {
      return resolve(null);
    }

    /** @param {string | null} value */
    const finish = (value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        child.kill();
      } catch {
        // El proceso ya terminó.
      }
      resolve(value);
    };

    const timer = setTimeout(() => finish(null), PROBE_TIMEOUT_MS);

    child.on('error', () => finish(null));
    child.stdout.on('data', (chunk) => {
      output += chunk.toString();
      if (output.length > 4096) output = output.slice(0, 4096);
    });
    child.stderr.on('data', (chunk) => {
      output += chunk.toString();
      if (output.length > 4096) output = output.slice(0, 4096);
    });
    child.on('close', (code) => {
      const firstLine = output
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)[0] || null;
      finish(code === 0 ? firstLine : null);
    });
  });
}

/**
 * @param {boolean} [force]
 * @returns {Promise<Binaries>}
 */
export async function getBinaries(force = false) {
  if (!force && binCache.value && Date.now() - binCache.at < 60_000) {
    return binCache.value;
  }

  const [ytdlp, ffmpeg] = await Promise.all([
    probe(getYtdlpCommand(), ['--version']),
    probe('ffmpeg', ['-version']),
  ]);

  const value = {
    ytdlp,
    ffmpeg,
    ok: Boolean(ytdlp && ffmpeg),
  };

  binCache = { at: Date.now(), value };
  return value;
}

/** @returns {Binaries | null} */
export function getBinarySnapshot() {
  return binCache.value;
}

/**
 * @param {string} [stderr]
 * @returns {string}
 */
function friendlyYtdlpError(stderr = '') {
  const text = stderr.toLowerCase();

  if (text.includes('sign in to confirm') || text.includes('cookies')) {
    return 'El sitio pide verificación para este video. Prueba con otro enlace.';
  }
  if (text.includes("isn't available") || text.includes('not available to everyone') || text.includes('certain audiences')) {
    return 'Esta publicación no está disponible para todos. Prueba con otra publicación pública.';
  }
  if (text.includes('private video')) {
    return 'Este video es privado.';
  }
  if (text.includes('members-only')) {
    return 'Este video es exclusivo para miembros del canal.';
  }
  if (text.includes('video unavailable') || text.includes('not available')) {
    return 'Este video no está disponible en tu región o fue eliminado.';
  }
  if (text.includes('unsupported url')) {
    return 'El enlace no es compatible. Usa un enlace de YouTube, Instagram o X.';
  }
  if (text.includes('requested format is not available')) {
    return 'Ese formato no está disponible para este video. Prueba con otra calidad.';
  }
  if (text.includes('certificate verify failed') || text.includes('untrusted_root') || text.includes('certificate')) {
    return 'No se pudo verificar el certificado del sitio. Revisa la fecha y hora de Windows, el antivirus o la conexión.';
  }
  if (text.includes('http error 403') || text.includes('forbidden')) {
    return 'El sitio rechazó la solicitud. Espera unos minutos, prueba otra red o actualiza yt-dlp.';
  }
  if (text.includes('http error 429') || text.includes('too many requests')) {
    return 'El sitio limitó las solicitudes. Espera unos minutos antes de reintentar.';
  }
  if (text.includes('larger than max-filesize')) {
    return 'El archivo supera el tamaño máximo permitido.';
  }
  if (text.includes('timed out') || text.includes('timeout')) {
    return 'El sitio tardó demasiado en responder. Inténtalo de nuevo.';
  }
  if (text.includes('live event will begin')) {
    return 'La transmisión en vivo todavía no empezó.';
  }
  if (text.includes('is live')) {
    return 'No se pueden descargar transmisiones en vivo en curso.';
  }

  return 'No se pudo completar la descarga. Revisa el enlace e inténtalo de nuevo.';
}

/**
 * @param {string} command
 * @param {string[]} args
 * @param {{ timeoutMs?: number, maxBytes?: number }} [options]
 * @returns {Promise<string>}
 */
function collectProcess(command, args, { timeoutMs = 60_000, maxBytes = 30_000_000 } = {}) {
  return new Promise((resolve, reject) => {
    let child;
    try {
      child = spawn(command, args, { windowsHide: true });
    } catch {
      return reject(new Error('No se pudo ejecutar yt-dlp.'));
    }

    let stdout = '';
    let stderr = '';
    let settled = false;

    /** @param {Error | null} error @param {string} [value] */
    const finish = (error, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (error) reject(error);
      else resolve(value);
    };

    const timer = setTimeout(() => {
      try {
        child.kill('SIGTERM');
      } catch {
        // El proceso ya terminó.
      }
      finish(new Error('La operación tardó demasiado. Inténtalo de nuevo.'));
    }, timeoutMs);

    child.on('error', (error) => {
      if (/** @type {NodeJS.ErrnoException} */ (error).code === 'ENOENT') {
        finish(new Error('yt-dlp no está instalado o no está en PATH.'));
      } else {
        finish(new Error('No se pudo ejecutar yt-dlp.'));
      }
    });

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
      if (stdout.length > maxBytes) {
        try {
          child.kill('SIGTERM');
        } catch {
          // El proceso ya terminó.
        }
        finish(new Error('La respuesta del sitio es demasiado grande.'));
      }
    });

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      if (stderr.length > 20_000) stderr = stderr.slice(-20_000);
    });

    child.on('close', (code) => {
      if (process.env.DEBUG_YTDLP && stderr.trim()) {
        console.error(stderr.trim());
      }
      if (code === 0) finish(null, stdout);
      else finish(new Error(friendlyYtdlpError(stderr)));
    });
  });
}

/**
 * @param {string} url
 * @returns {Promise<YtdlpInfo>}
 */
export async function dumpInfo(url) {
  const stdout = await collectProcess(
    getYtdlpCommand(),
    [
      '--dump-single-json',
      '--no-playlist',
      '--no-warnings',
      '--socket-timeout',
      '20',
      '--retries',
      '2',
      '--',
      url,
    ],
    { timeoutMs: 45_000 },
  );

  let data;
  try {
    data = JSON.parse(stdout);
  } catch {
    throw new Error('El sitio devolvió una respuesta que no pudimos leer.');
  }

  if (!data || data._type === 'playlist' || !data.id) {
    throw new Error('El enlace no parece ser un video individual.');
  }

  return data;
}

/** @param {string} [title] @returns {string} */
function sanitizeTitle(title) {
  return String(title || '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200);
}

/** @param {string} [name] @returns {string} */
function sanitizeFilename(name) {
  const cleaned = String(name || 'descarga')
    .normalize('NFKC')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/g, '')
    .slice(0, 90);

  return cleaned || 'descarga';
}

/** @param {string} quality @returns {string} */
function formatSelector(quality) {
  const cap = quality === 'best' ? '' : `[height<=${quality}]`;
  return `bv*${cap}[ext=mp4]+ba[ext=m4a]/b${cap}[ext=mp4]/bv*${cap}+ba/b${cap}`;
}

/** @param {Job} job @returns {string[]} */
function buildArgs(job) {
  const args = [
    '--no-playlist',
    '--no-warnings',
    '--newline',
    '--no-mtime',
    '--socket-timeout',
    '20',
    '--retries',
    '3',
    '--fragment-retries',
    '3',
    '--max-filesize',
    `${MAX_FILESIZE_MB}M`,
    '--progress-template',
    'download:PROGRESS|%(progress._percent_str)s|%(progress._eta_str)s|%(progress._speed_str)s|%(progress._total_bytes_str)s',
    '--output',
    path.join(TMP_DIR, `${job.id}.%(ext)s`),
  ];

  if (job.format === 'mp3') {
    args.push('-x', '--audio-format', 'mp3', '--audio-quality', job.quality);
  } else {
    args.push('--format', formatSelector(job.quality), '--merge-output-format', 'mp4');
  }

  args.push('--', job.url);
  return args;
}

/** @param {Job} job @returns {import('../types.js').JobState} */
function snapshot(job) {
  return {
    id: job.id,
    title: job.title,
    format: job.format,
    quality: job.quality,
    status: job.status,
    progress: Math.round(job.progress * 10) / 10,
    eta: job.eta,
    speed: job.speed,
    total: job.total,
    stage: job.stage,
    filename: job.filename,
    size: job.size,
    error: job.error,
    createdAt: job.createdAt,
    finishedAt: job.finishedAt,
  };
}

/** @param {Job} job */
function emit(job) {
  job.emitter.emit('update', snapshot(job));
}

/** @param {Job} job */
export function publicState(job) {
  return snapshot(job);
}

/** @param {string} id @returns {Job | null} */
export function getJob(id) {
  return jobs.get(id) || null;
}

/** @returns {{ active: number, queued: number }} */
export function queueStats() {
  return { active: activeCount, queued: queue.length };
}

/**
 * @param {{ url: string, format: import('../types.js').JobFormat, quality: string, title?: string }} input
 * @returns {Job}
 */
export function createJob({ url, format, quality, title }) {
  const id = crypto.randomUUID();
  /** @type {Job} */
  const job = {
    id,
    url,
    format,
    quality,
    title: sanitizeTitle(title) || `Descarga ${id.slice(0, 8)}`,
    status: 'queued',
    progress: 0,
    eta: '',
    speed: '',
    total: '',
    stage: 'En cola…',
    filename: '',
    size: 0,
    error: '',
    filePath: '',
    createdAt: Date.now(),
    finishedAt: 0,
    emitter: new EventEmitter(),
  };

  jobs.set(id, job);
  queue.push(job);
  pump();
  return job;
}

function pump() {
  while (activeCount < MAX_CONCURRENT && queue.length > 0) {
    const job = queue.shift();
    activeCount += 1;
    runJob(job)
      .catch((error) => failJob(job, error))
      .finally(() => {
        activeCount -= 1;
        pump();
      });
  }
}

/** @param {Job} job @param {Partial<Job>} patch */
function setProgress(job, patch) {
  const now = Date.now();
  const isStageChange = patch.stage && patch.stage !== job.stage;
  const isStatusChange = patch.status && patch.status !== job.status;

  Object.assign(job, patch);

  if (isStageChange || isStatusChange || now - (job._lastEmit || 0) > 250) {
    job._lastEmit = now;
    emit(job);
  }
}

/** @param {Job} job @returns {Promise<{ fullPath: string, size: number, name: string } | null>} */
async function findOutputFile(job) {
  let entries = [];
  try {
    entries = await fs.promises.readdir(TMP_DIR);
  } catch {
    return null;
  }

  const candidates = [];
  for (const name of entries) {
    if (!name.startsWith(`${job.id}.`)) continue;
    if (name.endsWith('.part') || name.endsWith('.ytdl')) continue;
    const fullPath = path.join(TMP_DIR, name);
    try {
      const stat = await fs.promises.stat(fullPath);
      if (stat.isFile()) candidates.push({ fullPath, size: stat.size, name });
    } catch {
      // Archivo eliminado durante la lectura.
    }
  }

  candidates.sort((a, b) => b.size - a.size);
  return candidates[0] || null;
}

/** @param {Job} job @param {unknown} error */
function failJob(job, error) {
  if (!jobs.has(job.id) || job.status === 'error') return;
  job.status = 'error';
  job.stage = 'Error';
  job.error = error instanceof Error ? error.message : String(error);
  job.finishedAt = Date.now();
  emit(job);
  purgeJob(job).catch(() => {});
}

/** @param {Job} job @returns {Promise<void>} */
function runJob(job) {
  return new Promise((resolve) => {
    if (!jobs.has(job.id)) return resolve(undefined);

    job.status = 'downloading';
    job.stage = 'Preparando el enlace…';
    emit(job);

    let child;
    try {
      child = spawn(getYtdlpCommand(), buildArgs(job), {
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch {
      failJob(job, new Error('yt-dlp no está instalado o no está en PATH.'));
      return resolve(undefined);
    }

    activeChildren.add(child);
    let stderr = '';
    let stdoutBuffer = '';
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      try {
        child.kill('SIGTERM');
      } catch {
        // El proceso ya terminó.
      }
      setTimeout(() => {
        try {
          child.kill('SIGKILL');
        } catch {
          // El proceso ya terminó.
        }
      }, 5000).unref?.();
    }, JOB_TIMEOUT_MS);

    /** @param {string} line */
    const handleLine = (line) => {
      if (line.startsWith('PROGRESS|')) {
        const [, percent, eta, speed, total] = line.split('|');
        const value = Number.parseFloat(percent);
        if (Number.isFinite(value)) {
          setProgress(job, {
            progress: Math.max(0, Math.min(100, value)),
            eta: (eta || '').trim(),
            speed: (speed || '').trim(),
            total: (total || '').trim(),
            stage: 'Descargando…',
          });
        }
        return;
      }

      if (
        line.startsWith('[ExtractAudio]') ||
        line.startsWith('[Merger]') ||
        line.startsWith('[ffmpeg]') ||
        line.startsWith('[FixupM3u8]')
      ) {
        setProgress(job, {
          status: 'processing',
          stage: 'Encordernando el archivo…',
          progress: Math.max(job.progress, 99),
        });
        return;
      }

      if (line.startsWith('[download] Destination:')) {
        setProgress(job, { stage: 'Descargando…' });
      }
    };

    child.stdout.on('data', (chunk) => {
      stdoutBuffer += chunk.toString();
      const lines = stdoutBuffer.split(/\r?\n/);
      stdoutBuffer = lines.pop() || '';
      for (const line of lines) handleLine(line);
    });

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      if (stderr.length > 20_000) stderr = stderr.slice(-20_000);
    });

    child.on('error', (error) => {
      activeChildren.delete(child);
      clearTimeout(timer);
      if (/** @type {NodeJS.ErrnoException} */ (error).code === 'ENOENT') {
        failJob(job, new Error('yt-dlp no está instalado o no está en PATH.'));
      } else {
        failJob(job, new Error('No se pudo ejecutar yt-dlp.'));
      }
      resolve(undefined);
    });

    child.on('close', async (code) => {
      activeChildren.delete(child);
      clearTimeout(timer);

      if (timedOut) {
        failJob(job, new Error('La descarga superó el tiempo máximo permitido.'));
        return resolve(undefined);
      }

      if (code !== 0) {
        if (process.env.DEBUG_YTDLP && stderr.trim()) {
          console.error(stderr.trim());
        }
        failJob(job, new Error(friendlyYtdlpError(stderr)));
        return resolve(undefined);
      }

      const output = await findOutputFile(job);
      if (!output) {
        failJob(job, new Error('La descarga terminó pero no encontramos el archivo.'));
        return resolve(undefined);
      }

      const extension = path.extname(output.name).slice(1).toLowerCase() || job.format;
      const base = sanitizeFilename(`${job.title} [${job.id.slice(0, 8)}]`);

      job.filePath = output.fullPath;
      job.filename = `${base}.${extension}`;
      job.size = output.size;
      job.status = 'done';
      job.progress = 100;
      job.stage = 'Archivo listo';
      job.eta = '';
      job.speed = '';
      job.finishedAt = Date.now();
      emit(job);
      resolve(undefined);
    });
  });
}

/** @param {Job | null} job */
export async function purgeJob(job) {
  if (!job) return;
  if (['downloading', 'processing', 'queued'].includes(job.status)) return;

  jobs.delete(job.id);

  let entries = [];
  try {
    entries = await fs.promises.readdir(TMP_DIR);
  } catch {
    return;
  }

  await Promise.all(
    entries
      .filter((name) => name.startsWith(`${job.id}.`))
      .map((name) => fs.promises.rm(path.join(TMP_DIR, name), { force: true }).catch(() => {})),
  );
}

export function killAll() {
  for (const child of activeChildren) {
    try {
      child.kill('SIGTERM');
    } catch {
      // El proceso ya terminó.
    }
  }
  activeChildren.clear();
}
