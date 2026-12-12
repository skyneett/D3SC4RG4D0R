const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
]);
const INSTAGRAM_HOSTS = new Set(['instagram.com', 'www.instagram.com']);
const INSTAGRAM_TYPES = new Set(['reel', 'reels', 'p', 'tv']);
const INSTAGRAM_ID = /^[A-Za-z0-9_-]{5,64}$/;
const X_HOSTS = new Set(['x.com', 'www.x.com', 'twitter.com', 'www.twitter.com']);
const X_USER = /^[A-Za-z0-9_]{1,15}$/;
const X_STATUS = /^[0-9]{5,25}$/;

/** @typedef {import('../types.js').ValidationResult} ValidationResult */
/** @typedef {import('../types.js').MediaKind} MediaKind */

/**
 * @param {string} error
 * @returns {ValidationResult}
 */
function invalid(error) {
  return { ok: false, error };
}

/**
 * @param {string} url
 * @param {MediaKind} kind
 * @returns {ValidationResult}
 */
function valid(url, kind) {
  return { ok: true, url, kind };
}

/**
 * @param {URL} parsed
 * @param {string} host
 * @returns {ValidationResult}
 */
function validateYouTube(parsed, host) {
  if (host === 'youtu.be' || host === 'www.youtu.be') {
    const id = parsed.pathname.split('/').filter(Boolean)[0] || '';
    if (!YOUTUBE_ID.test(id)) {
      return invalid('El enlace corto no contiene un video válido.');
    }
    return valid(`https://www.youtube.com/watch?v=${id}`, 'youtube');
  }

  const parts = parsed.pathname.split('/').filter(Boolean);
  let id = '';

  if (parts[0] === 'watch') {
    id = parsed.searchParams.get('v') || '';
  } else if (['shorts', 'embed', 'live', 'v'].includes(parts[0])) {
    id = parts[1] || '';
  } else if (parts.length === 0) {
    id = parsed.searchParams.get('v') || '';
  }

  if (!YOUTUBE_ID.test(id)) {
    return invalid('El enlace debe apuntar a un video individual de YouTube, no a una lista o canal.');
  }

  return valid(`https://www.youtube.com/watch?v=${id}`, 'youtube');
}

/** @param {URL} parsed @returns {ValidationResult} */
function validateInstagram(parsed) {
  const parts = parsed.pathname.split('/').filter(Boolean);
  const type = parts[0];
  const id = parts[1];

  if (!INSTAGRAM_TYPES.has(type) || !INSTAGRAM_ID.test(id || '')) {
    return invalid('El enlace debe apuntar a una publicación individual de Instagram.');
  }

  const canonicalType = type === 'reels' ? 'reel' : type;
  return valid(`https://www.instagram.com/${canonicalType}/${id}/`, 'instagram');
}

/** @param {URL} parsed @returns {ValidationResult} */
function validateX(parsed) {
  const parts = parsed.pathname.split('/').filter(Boolean);
  let id = '';
  let canonicalPath = '';

  if (parts[0] === 'i' && parts[1] === 'web' && parts[2] === 'status') {
    id = parts[3] || '';
    canonicalPath = 'i/web/status';
  } else if (parts.length >= 3 && X_USER.test(parts[0]) && parts[1] === 'status') {
    id = parts[2] || '';
    canonicalPath = `${parts[0]}/status`;
  }

  if (!X_STATUS.test(id)) {
    return invalid('El enlace debe apuntar a una publicación individual de X.');
  }

  return valid(`https://x.com/${canonicalPath}/${id}`, 'x');
}

/**
 * @param {unknown} input
 * @returns {ValidationResult}
 */
export function validateMediaUrl(input) {
  if (typeof input !== 'string') {
    return invalid('Pega un enlace de YouTube, Instagram o X.');
  }

  let raw = input.trim();
  if (!raw) return invalid('Pega un enlace de YouTube, Instagram o X.');
  if (raw.length > 2048) return invalid('El enlace es demasiado largo.');

  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;

  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    return invalid('El enlace no es válido.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return invalid('Solo se admiten enlaces http o https.');
  }

  const host = parsed.hostname.toLowerCase();

  if (host === 'youtu.be' || host === 'www.youtu.be' || YOUTUBE_HOSTS.has(host)) {
    return validateYouTube(parsed, host);
  }

  if (INSTAGRAM_HOSTS.has(host)) {
    return validateInstagram(parsed);
  }

  if (X_HOSTS.has(host)) {
    return validateX(parsed);
  }

  return invalid('Solo se admiten enlaces de YouTube, Instagram o X.');
}
