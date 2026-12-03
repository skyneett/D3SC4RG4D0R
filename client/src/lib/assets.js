const base = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

export function asset(name) {
  return `${base}assets/${name.replace(/^\/+/, '')}`;
}
