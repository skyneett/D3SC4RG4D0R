const ID = /^[A-Za-z0-9_-]{11}$/;

function firstSegment(pathname) {
  return pathname.split('/').filter(Boolean)[0] || '';
}

export function looksLikeYouTube(value) {
  const raw = String(value || '').trim();
  if (!raw) return false;

  let parsed;
  try {
    parsed = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return false;
  }

  const host = parsed.hostname.toLowerCase();

  if (host === 'youtu.be' || host === 'www.youtu.be') {
    return ID.test(firstSegment(parsed.pathname));
  }

  if (!['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'].includes(host)) {
    return false;
  }

  const parts = parsed.pathname.split('/').filter(Boolean);
  let videoId = '';

  if (parts[0] === 'watch') {
    videoId = parsed.searchParams.get('v') || '';
  } else if (['shorts', 'embed', 'live', 'v'].includes(parts[0])) {
    videoId = parts[1] || '';
  }

  return ID.test(videoId);
}
