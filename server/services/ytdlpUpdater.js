import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getYtdlpUpdateDir, probe } from './ytdlp.js';

const RELEASE_BASE = 'https://github.com/yt-dlp/yt-dlp/releases/latest/download';
const YTDLP_URL = `${RELEASE_BASE}/yt-dlp.exe`;
const CHECKSUMS_URL = `${RELEASE_BASE}/SHA2-256SUMS`;
const MAX_BINARY_BYTES = 120 * 1024 * 1024;
const MAX_SUMS_BYTES = 2 * 1024 * 1024;

let updating = false;

export function isUpdatingYtdlp() {
  return updating;
}

/**
 * @param {string} url
 * @param {number} maxBytes
 * @returns {Promise<Buffer>}
 */
async function download(url, maxBytes) {
  let response;
  try {
    response = await fetch(url, {
      redirect: 'follow',
      headers: { 'User-Agent': 'El-Descargador' },
      signal: AbortSignal.timeout(120_000),
    });
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      throw new Error('La descarga de la actualización tardó demasiado. Inténtalo de nuevo.');
    }
    throw new Error('No se pudo conectar con GitHub para actualizar yt-dlp.');
  }

  if (!response.ok) {
    throw new Error(`GitHub respondió con error ${response.status} al actualizar yt-dlp.`);
  }

  const declared = Number(response.headers.get('content-length') || 0);
  if (declared > maxBytes) {
    throw new Error('La actualización descargada es demasiado grande.');
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length > maxBytes) {
    throw new Error('La actualización descargada es demasiado grande.');
  }

  return buffer;
}

/**
 * @param {string} text
 * @param {string} filename
 * @returns {string | null}
 */
function parseChecksum(text, filename) {
  for (const line of text.split(/\r?\n/)) {
    const match = line.trim().match(/^([a-f0-9]{64})\s+\*?(.+)$/i);
    if (match && match[2].trim() === filename) {
      return match[1].toLowerCase();
    }
  }
  return null;
}

/**
 * @param {string} target
 * @param {string} temp
 * @param {string} backup
 * @returns {Promise<void>}
 */
async function replaceFile(target, temp, backup) {
  let movedOld = false;

  await fs.promises.rm(backup, { force: true });
  try {
    await fs.promises.rename(target, backup);
    movedOld = true;
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }

  try {
    await fs.promises.rename(temp, target);
  } catch (error) {
    if (movedOld) await fs.promises.rename(backup, target).catch(() => {});
    throw error;
  }

  if (movedOld) await fs.promises.rm(backup, { force: true }).catch(() => {});
}

/** @returns {Promise<import('../types.js').UpdateResult>} */
export async function updateYtdlp() {
  if (updating) {
    const error = /** @type {Error & { code: string }} */ (new Error('Ya hay una actualización de yt-dlp en curso.'));
    error.code = 'UPDATE_IN_PROGRESS';
    throw error;
  }

  updating = true;
  const dir = getYtdlpUpdateDir();
  const target = path.join(dir, 'yt-dlp.exe');
  const temp = path.join(dir, 'yt-dlp.new.exe');
  const backup = path.join(dir, 'yt-dlp.old.exe');

  try {
    await fs.promises.mkdir(dir, { recursive: true });

    const [binary, sums] = await Promise.all([
      download(YTDLP_URL, MAX_BINARY_BYTES),
      download(CHECKSUMS_URL, MAX_SUMS_BYTES),
    ]);

    const expected = parseChecksum(sums.toString('utf8'), 'yt-dlp.exe');
    if (!expected) {
      throw new Error('No se pudo encontrar la verificación de yt-dlp en la descarga.');
    }

    const actual = crypto.createHash('sha256').update(binary).digest('hex');
    if (actual !== expected) {
      throw new Error('La verificación del archivo descargado falló. No se reemplazó yt-dlp.');
    }

    await fs.promises.rm(temp, { force: true });
    await fs.promises.writeFile(temp, binary);

    const version = await probe(temp, ['--version']);
    if (!version) {
      throw new Error('El yt-dlp descargado no se pudo ejecutar.');
    }

    await replaceFile(target, temp, backup);
    return { version, message: `yt-dlp actualizado a ${version}.` };
  } catch (error) {
    if (['EBUSY', 'EPERM', 'EACCES'].includes(error?.code)) {
      throw new Error('No se pudo reemplazar yt-dlp. Cierra las descargas en curso y vuelve a intentarlo.');
    }
    throw error;
  } finally {
    await fs.promises.rm(temp, { force: true }).catch(() => {});
    updating = false;
  }
}
