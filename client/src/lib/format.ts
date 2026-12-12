type NumericInput = number | string | null | undefined;

export function formatDuration(seconds: NumericInput): string {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  if (!total) return '—';

  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  return `${minutes}:${String(secs).padStart(2, '0')}`;
}

export function formatBytes(bytes: NumericInput): string {
  const value = Number(bytes) || 0;
  if (value <= 0) return '—';

  const units = ['B', 'KB', 'MB', 'GB'];
  let index = 0;
  let size = value;

  while (size >= 1024 && index < units.length - 1) {
    size /= 1024;
    index += 1;
  }

  return `${size >= 10 || index === 0 ? Math.round(size) : size.toFixed(1)} ${units[index]}`;
}

export function formatCount(value: NumericInput): string {
  const number = Number(value) || 0;
  if (number >= 1_000_000) return `${(number / 1_000_000).toFixed(1)} M`;
  if (number >= 1_000) return `${(number / 1_000).toFixed(1)} K`;
  return String(number);
}

export function truncate(text: unknown, max = 80): string {
  const value = String(text || '').trim();
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…`;
}
