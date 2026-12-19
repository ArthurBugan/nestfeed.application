import { formatDuration, formatRelative, formatViews, youtubeIdFromChannel } from '@/components/videos/videoFormat';

describe('videoFormat', () => {
  it('formats durations', () => {
    expect(formatDuration(null)).toBeNull();
    expect(formatDuration(0)).toBeNull();
    expect(formatDuration(65)).toBe('1:05');
    expect(formatDuration(3725)).toBe('1:02:05');
  });

  it('formats view counts', () => {
    expect(formatViews(undefined)).toBeNull();
    expect(formatViews(1)).toBe('1 view');
    expect(formatViews(999)).toBe('999 views');
    expect(formatViews(1500)).toBe('1.5K views');
    expect(formatViews(23000)).toBe('23K views');
    expect(formatViews(2_000_000)).toBe('2M views');
  });

  it('formats naive server dates as UTC relative times', () => {
    const now = new Date('2026-12-19T12:00:00Z');
    expect(formatRelative('2026-12-19T11:59:30', now)).toBe('Just now');
    expect(formatRelative('2026-12-19T09:00:00', now)).toBe('3 hours ago');
    expect(formatRelative('2026-12-18T12:00:00Z', now)).toBe('1 day ago');
    expect(formatRelative('2026-11-01T12:00:00', now)).toBe('1 month ago');
    expect(formatRelative('nonsense', now)).toBeNull();
  });

  it('extracts the YouTube id from a stored channel id', () => {
    expect(youtubeIdFromChannel('user-1/UCabc')).toBe('UCabc');
    expect(youtubeIdFromChannel('UCabc')).toBe('UCabc');
    expect(youtubeIdFromChannel(undefined)).toBe('');
  });
});
