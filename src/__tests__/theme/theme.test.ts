import { colors, statusColors, shadows, borderRadius } from '../../theme/colors';
import {
  themeColors,
  getThemeColor,
  setActiveThemeVariant,
  ThemeColorKey,
} from '../../theme/themeColors';

describe('Theme', () => {
  describe('colors', () => {
    it('should have light and dark schemes', () => {
      expect(colors).toHaveProperty('light');
      expect(colors).toHaveProperty('dark');
    });

    it('should have consistent structure for both schemes', () => {
      const lightKeys = Object.keys(colors.light);
      const darkKeys = Object.keys(colors.dark);
      
      expect(lightKeys).toEqual(darkKeys);
    });

    it('should have all expected color keys', () => {
      const expectedKeys = ['background', 'foreground', 'card', 'primary', 'secondary', 'muted', 'accent', 'destructive', 'border', 'input', 'ring'];
      expectedKeys.forEach((key) => {
        expect(colors.light).toHaveProperty(key);
        expect(colors.dark).toHaveProperty(key);
      });
    });

    it('has no decorative gradient palette', () => {
      expect(colors).not.toHaveProperty('gradient');
    });
  });

  describe('statusColors', () => {
    it('maps status colours onto the NestFeed palette', () => {
      expect(statusColors.success).toBe('#008853');
      expect(statusColors.warning).toBe('#d98b09');
      expect(statusColors.error).toBe('#d02c2a');
    });
  });

  describe('shadows', () => {
    it('should have all shadow sizes', () => {
      expect(shadows.sm).toBeDefined();
      expect(shadows.md).toBeDefined();
      expect(shadows.lg).toBeDefined();
    });

    it('should have shadow properties', () => {
      expect(shadows.sm.shadowColor).toBeDefined();
      expect(shadows.sm.shadowOffset).toBeDefined();
      expect(shadows.sm.shadowOpacity).toBeDefined();
      expect(shadows.sm.shadowRadius).toBeDefined();
      expect(shadows.sm.elevation).toBeDefined();
    });
  });

  describe('borderRadius', () => {
    it('should have all border radius sizes', () => {
      expect(borderRadius.sm).toBe(4);
      expect(borderRadius.default).toBe(6);
      expect(borderRadius.md).toBe(8);
      expect(borderRadius.lg).toBe(12);
      expect(borderRadius.xl).toBe(16);
      expect(borderRadius.full).toBe(9999);
    });
  });

  describe('themeColors', () => {
    it('should export theme colors', () => {
      expect(themeColors).toBeDefined();
    });

    it('returns a defined string for every token in light and dark mode', () => {
      Object.keys(themeColors.light).forEach((key) => {
        const light = getThemeColor(key as ThemeColorKey, false);
        const dark = getThemeColor(key as ThemeColorKey, true);
        expect(typeof light).toBe('string');
        expect(light).not.toBeNull();
        expect(typeof dark).toBe('string');
        expect(dark).not.toBeNull();
      });
    });

    it('defines field background + placeholder tokens (regression for #001)', () => {
      ['field-background', 'field-placeholder'].forEach((key) => {
        expect(getThemeColor(key as ThemeColorKey, false)).toMatch(/^hsl\(/);
        expect(getThemeColor(key as ThemeColorKey, true)).toMatch(/^hsl\(/);
      });
    });

    it('light, dark and groupify token sets are identical', () => {
      expect(Object.keys(themeColors.light).sort()).toEqual(
        Object.keys(themeColors.dark).sort()
      );
      expect(Object.keys(themeColors.light).sort()).toEqual(
        Object.keys(themeColors.groupify).sort()
      );
    });

    it('defines the separator token in every theme (regression for #005)', () => {
      (['light', 'dark', 'groupify'] as const).forEach((variant) => {
        expect(getThemeColor('separator', variant !== 'light', variant)).toMatch(/^hsl\(/);
      });
    });

    it('resolves the groupify brand variant explicitly', () => {
      expect(getThemeColor('accent', true, 'groupify')).toBe(themeColors.groupify.accent);
      expect(getThemeColor('accent', false)).toBe(themeColors.light.accent);
      expect(getThemeColor('accent', true)).toBe(themeColors.dark.accent);
    });

    it('follows the active dark variant when none is passed', () => {
      setActiveThemeVariant('groupify');
      expect(getThemeColor('accent', true)).toBe(themeColors.groupify.accent);
      expect(getThemeColor('accent', false)).toBe(themeColors.light.accent);
      setActiveThemeVariant('light');
      expect(getThemeColor('accent', true)).toBe(themeColors.groupify.accent);
      setActiveThemeVariant('dark');
      expect(getThemeColor('accent', true)).toBe(themeColors.dark.accent);
    });

    it('uses the site accent: green in light/dark, amber in Ember', () => {
      expect(themeColors.light.accent).toMatch(/^hsl\(15\d /);
      expect(themeColors.dark.accent).toMatch(/^hsl\(15\d /);
      expect(themeColors.groupify.accent).toMatch(/^hsl\(29 /);
    });
  });
});
