import { type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { IconifyIcon } from '@/components/IconifyIcon';
import { PressableScale } from './PressableScale';
import { useTheme } from '@/theme/ThemeProvider';
import { getThemeColor } from '@/theme/themeColors';

export interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  leading?: 'back' | 'close' | 'none';
  onBack?: () => void;
  right?: ReactNode;
  size?: 'large' | 'compact';
  className?: string;
}

const ICONS = { back: 'lucide:arrow-left', close: 'lucide:x' } as const;

export function ScreenHeader({
  title,
  subtitle,
  leading = 'back',
  onBack,
  right,
  size = 'large',
  className = '',
}: ScreenHeaderProps) {
  const router = useRouter();
  const { isDark } = useTheme();
  const icon = leading === 'none' ? null : ICONS[leading];

  return (
    <View className={`flex-row items-center gap-3 pb-2 min-h-11 ${className}`}>
      {icon ? (
        <PressableScale
          onPress={() => (onBack ? onBack() : router.back())}
          className="w-11 h-11 rounded-full items-center justify-center bg-surface border border-border"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: isDark ? 0.3 : 0.05,
            shadowRadius: 2,
            elevation: 2,
          }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessible
          accessibilityRole="button"
          accessibilityLabel={leading === 'back' ? 'Go back' : 'Close'}
        >
          <IconifyIcon name={icon} size={20} color={getThemeColor('foreground', isDark)} />
        </PressableScale>
      ) : null}

      <View className="flex-1 min-w-0">
        <Text
          numberOfLines={size === 'large' ? 2 : 1}
          maxFontSizeMultiplier={1.4}
          accessibilityRole="header"
          className={`font-semibold text-foreground ${
            size === 'large' ? 'text-2xl' : 'text-lg'
          }`}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text numberOfLines={2} className="text-sm text-muted mt-0.5">
            {subtitle}
          </Text>
        ) : null}
      </View>

      {right}
    </View>
  );
}

export interface HeaderActionProps {
  icon: string;
  accessibilityLabel: string;
  onPress: () => void;
}

export function HeaderAction({ icon, accessibilityLabel, onPress }: HeaderActionProps) {
  const { isDark } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      className="w-11 h-11 rounded-full bg-accent-soft items-center justify-center"
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessible
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <IconifyIcon name={icon} size={20} color={getThemeColor('accent', isDark)} />
    </PressableScale>
  );
}

export default ScreenHeader;
