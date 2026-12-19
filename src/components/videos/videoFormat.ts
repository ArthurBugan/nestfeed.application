export function formatDuration(seconds?: number | null) {
  if (!seconds || seconds <= 0) return null;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const mm = h ? String(m).padStart(2, '0') : String(m);
  return `${h ? `${h}:` : ''}${mm}:${String(s).padStart(2, '0')}`;
}

export function formatViews(views?: number | null) {
  if (views === null || views === undefined) return null;
  if (views < 1000) return `${views} ${views === 1 ? 'view' : 'views'}`;
  const units: [number, string][] = [
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'K'],
  ];
  for (const [size, suffix] of units) {
    if (views >= size) {
      const value = views / size;
      return `${value < 10 ? value.toFixed(1).replace(/\.0$/, '') : Math.floor(value)}${suffix} views`;
    }
  }
  return `${views} views`;
}

export function parseServerDate(value?: string | null) {
  if (!value) return null;
  const iso = /[zZ]|[+-]\d{2}:?\d{2}$/.test(value) ? value : `${value}Z`;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatRelative(value?: string | null, now: Date = new Date()) {
  const date = parseServerDate(value);
  if (!date) return null;
  const seconds = Math.max(0, Math.round((now.getTime() - date.getTime()) / 1000));
  const steps: [number, string][] = [
    [31536000, 'year'],
    [2592000, 'month'],
    [604800, 'week'],
    [86400, 'day'],
    [3600, 'hour'],
    [60, 'minute'],
  ];
  for (const [size, unit] of steps) {
    if (seconds >= size) {
      const n = Math.floor(seconds / size);
      return `${n} ${unit}${n === 1 ? '' : 's'} ago`;
    }
  }
  return 'Just now';
}

export function youtubeIdFromChannel(id?: string | null) {
  if (!id) return '';
  const parts = id.split('/');
  return parts[parts.length - 1];
}
