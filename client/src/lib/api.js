const configuredApi = (import.meta.env.VITE_API_URL || '').trim();
const BASE = configuredApi
  ? `${configuredApi.replace(/\/+$/, '').replace(/\/api$/i, '')}/api`
  : '/api';

async function readJson(response) {
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.error || 'El servidor no pudo completar la solicitud.');
  }

  return data;
}

export async function fetchInfo(url, signal) {
  const response = await fetch(`${BASE}/info`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
    signal,
  });

  return readJson(response);
}

export async function startDownload(payload) {
  const response = await fetch(`${BASE}/download`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  return readJson(response);
}

export function subscribeProgress(id, onUpdate, onError) {
  const source = new EventSource(`${BASE}/progress/${id}`);
  let finished = false;

  source.onmessage = (event) => {
    let data;
    try {
      data = JSON.parse(event.data);
    } catch {
      return;
    }

    if (data.status === 'done' || data.status === 'error') {
      finished = true;
      source.close();
    }

    onUpdate?.(data);
  };

  source.onerror = () => {
    if (finished) return;
    finished = true;
    source.close();
    onError?.();
  };

  return () => {
    finished = true;
    source.close();
  };
}

export function fileUrl(id) {
  return `${BASE}/file/${id}`;
}

export async function fetchHealth() {
  const response = await fetch(`${BASE}/health`);
  return readJson(response);
}
