const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'];
const INSTAGRAM_HOSTS = ['instagram.com', 'www.instagram.com'];
const INSTAGRAM_TYPES = ['reel', 'reels', 'p', 'tv'];
const INSTAGRAM_ID = /^[A-Za-z0-9_-]{5,64}$/;
const X_HOSTS = ['x.com', 'www.x.com', 'twitter.com', 'www.twitter.com'];
const X_USER = /^[A-Za-z0-9_]{1,15}$/;
const X_STATUS = /^[0-9]{5,25}$/;

function firstSegment(pathname: string): string {
  return pathname.split('/').filter(Boolean)[0] || '';
}

function looksLikeInstagram(parsed: URL): boolean {
  if (!INSTAGRAM_HOSTS.includes(parsed.hostname.toLowerCase())) return false;
  const parts = parsed.pathname.split('/').filter(Boolean);
  return INSTAGRAM_TYPES.includes(parts[0]) && INSTAGRAM_ID.test(parts[1] || '');
}

function looksLikeX(parsed: URL): boolean {
  if (!X_HOSTS.includes(parsed.hostname.toLowerCase())) return false;
  const parts = parsed.pathname.split('/').filter(Boolean);

  if (parts[0] === 'i' && parts[1] === 'web' && parts[2] === 'status') {
    return X_STATUS.test(parts[3] || '');
  }

  return parts.length >= 3 && X_USER.test(parts[0]) && parts[1] === 'status' && X_STATUS.test(parts[2] || '');
}

export function looksLikeMedia(value: unknown): boolean {
  const raw = String(value || '').trim();
  if (!raw) return false;

  let parsed: URL;
  try {
    parsed = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return false;
  }

  const host = parsed.hostname.toLowerCase();

  if (host === 'youtu.be' || host === 'www.youtu.be') {
    return YOUTUBE_ID.test(firstSegment(parsed.pathname));
  }

  if (YOUTUBE_HOSTS.includes(host)) {
    const parts = parsed.pathname.split('/').filter(Boolean);
    let videoId = '';

    if (parts[0] === 'watch') {
      videoId = parsed.searchParams.get('v') || '';
    } else if (['shorts', 'embed', 'live', 'v'].includes(parts[0])) {
      videoId = parts[1] || '';
    }

    return YOUTUBE_ID.test(videoId);
  }

  return looksLikeInstagram(parsed) || looksLikeX(parsed);
}
