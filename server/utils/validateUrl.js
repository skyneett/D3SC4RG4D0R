const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const ALLOWED_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
]);

function invalid(error) {
  return { ok: false, error };
}

function valid(videoId) {
  return {
    ok: true,
    videoId,
    url: `https://www.youtube.com/watch?v=${videoId}`,
  };
}

export function validateYouTubeUrl(input) {
  if (typeof input !== 'string') {
    return invalid('Pega un enlace de YouTube.');
  }

  let raw = input.trim();
  if (!raw) return invalid('Pega un enlace de YouTube.');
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

  if (host === 'youtu.be' || host === 'www.youtu.be') {
    const id = parsed.pathname.split('/').filter(Boolean)[0] || '';
    if (!VIDEO_ID.test(id)) {
      return invalid('El enlace corto no contiene un video válido.');
    }
    return valid(id);
  }

  if (!ALLOWED_HOSTS.has(host)) {
    return invalid('Solo se admiten enlaces de youtube.com, youtu.be o music.youtube.com.');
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

  if (!VIDEO_ID.test(id)) {
    return invalid('El enlace debe apuntar a un video individual de YouTube, no a una lista o canal.');
  }

  return valid(id);
}
