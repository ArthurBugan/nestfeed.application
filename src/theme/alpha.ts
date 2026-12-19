const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

function parseColor(color: string): {
  space: 'hsl' | 'rgb' | 'hex';
  channels: [number, number, number];
  alpha: number | null;
} | null {
  const value = color.trim();

  const hslMatch = value.match(
    /^hsla?\(\s*([\d.]+)[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:\s*[/,]\s*([\d.]+)%?)?\s*\)$/i
  );
  if (hslMatch) {
    return {
      space: 'hsl',
      channels: [Number(hslMatch[1]), Number(hslMatch[2]), Number(hslMatch[3])],
      alpha: hslMatch[4] === undefined ? null : clamp01(Number(hslMatch[4]) / (hslMatch[4].includes('.') ? 1 : 100)),
    };
  }

  const rgbMatch = value.match(
    /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)%?(?:\s*[/,]\s*([\d.]+)%?)?\s*\)$/i
  );
  if (rgbMatch) {
    return {
      space: 'rgb',
      channels: [Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3])],
      alpha: rgbMatch[4] === undefined ? null : clamp01(Number(rgbMatch[4])),
    };
  }

  const hexMatch = value.match(/^#([0-9a-f]{3,8})$/i);
  if (hexMatch) {
    const hex = hexMatch[1];
    if (hex.length === 3 || hex.length === 4) {
      const [r, g, b] = hex.slice(0, 3).split('').map((c) => parseInt(c + c, 16));
      const a = hex.length === 4 ? parseInt(hex[3] + hex[3], 16) / 255 : null;
      return { space: 'hex', channels: [r, g, b], alpha: a };
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : null;
    return { space: 'hex', channels: [r, g, b], alpha: a };
  }

  return null;
}

function toHex(n: number): string {
  return Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
}

export function alpha(color: string, amount = 0.08): string {
  const parsed = parseColor(color);
  if (!parsed) return color;

  const a = clamp01(amount);
  const { channels, space } = parsed;

  if (space === 'hsl') {
    const [h, s, l] = channels;
    return `hsla(${h}, ${s}%, ${l}%, ${a})`;
  }
  if (space === 'rgb') {
    const [r, g, b] = channels;
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }
  const [r, g, b] = channels;
  return `#${toHex(r)}${toHex(g)}${toHex(b)}${toHex(a * 255)}`;
}

export const ALPHA = {
  subtle: 0.06,
  soft: 0.1,
  tint: 0.16,
  strong: 0.28,
} as const;
