import type { Anime } from '@/types';

export function formatCount(n?: number | null): string {
  if (n == null) return '—';
  if (n >= 10000) {
    const k = n / 1000;
    return `${k.toFixed(k % 1 === 0 ? 0 : 1)}k`;
  }
  return n.toLocaleString();
}

export function latestAnimes(animes: Anime[], n: number): Anime[] {
  const stamp = (a: Anime) => a.updatedAt ?? a.createdAt ?? '';
  return [...animes].sort((a, b) => stamp(b).localeCompare(stamp(a))).slice(0, n);
}
