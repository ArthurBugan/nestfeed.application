import { useThemeColor } from 'heroui-native/hooks';
import type { ThemeColorKey } from './themeColors';

const TOKENS = [
  'background', 'foreground', 'surface', 'surface-secondary', 'surface-tertiary',
  'overlay', 'separator', 'border', 'accent', 'accent-foreground', 'muted',
  'default', 'default-foreground', 'field-background', 'field-placeholder',
  'field-border', 'success', 'warning', 'danger', 'focus', 'link', 'segment',
] as const satisfies readonly ThemeColorKey[];

export type TokenColorKey = (typeof TOKENS)[number];

export function useTokenColor(key: TokenColorKey): string {
  return useThemeColor(key as never);
}

export function tokenCssVar(key: TokenColorKey): string {
  return `var(--color-${key})`;
}
