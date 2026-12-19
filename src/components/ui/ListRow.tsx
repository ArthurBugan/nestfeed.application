import { type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { Switch } from 'heroui-native';
import { IconifyIcon, type IconifyIconProps } from '@/components/IconifyIcon';
import { PressableScale } from './PressableScale';
import { useTheme } from '@/theme/ThemeProvider';
import { getThemeColor, type ThemeColorKey } from '@/theme/themeColors';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  icon?: IconifyIconProps['name'];
  iconTint?: 'default' | 'accent' | 'danger' | 'success' | 'warning';
  leading?: ReactNode;
  value?: string;
  trailing?: ReactNode;
  onPress?: () => void;
  chevron?: boolean;
  className?: string;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  accessibilityLabel?: string;
  testID?: string;
  destructive?: boolean;
}

const TINTS = {
  default: 'default',
  accent: 'accent',
  danger: 'danger',
  success: 'success',
  warning: 'warning',
} as const;

const TINT_FOREGROUND = {
  default: 'default-foreground',
  accent: 'accent-foreground',
  danger: 'danger-foreground',
  success: 'success-foreground',
  warning: 'warning-foreground',
} as const satisfies Record<keyof typeof TINTS, ThemeColorKey>;

export function ListRow({
  title,
  subtitle,
  icon,
  iconTint = 'default',
  leading,
  value,
  trailing,
  onPress,
  chevron,
  className = '',
  switchValue,
  onSwitchChange,
  accessibilityLabel,
  testID,
  destructive = false,
}: ListRowProps) {
  const { isDark } = useTheme();
  const shownSubtitle =
    subtitle && subtitle.trim().toLowerCase() !== title.trim().toLowerCase() ? subtitle : undefined;
  const showChevron = chevron ?? (!!onPress && !trailing && switchValue === undefined);

  const content = (
    <>
      {leading ??
        (icon ? (
          <View
            className="w-11 h-11 rounded-xl items-center justify-center"
            style={{ backgroundColor: getThemeColor(TINTS[iconTint], isDark) }}
          >
            <IconifyIcon
              name={icon}
              size={20}
              color={getThemeColor(TINT_FOREGROUND[iconTint], isDark)}
            />
          </View>
        ) : null)}

      <View className="flex-1 min-w-0">
        <Text numberOfLines={1} className={`text-base ${destructive ? 'text-danger font-medium' : 'text-foreground'}`}>
          {title}
        </Text>
        {shownSubtitle ? (
          <Text numberOfLines={2} className="text-sm text-muted mt-0.5">
            {shownSubtitle}
          </Text>
        ) : null}
      </View>

      {value ? <Text className="text-sm text-muted">{value}</Text> : null}

      {switchValue !== undefined && onSwitchChange ? (
        <Switch
          isSelected={switchValue}
          onSelectedChange={onSwitchChange}
          accessibilityLabel={accessibilityLabel ?? title}
        />
      ) : (
        trailing
      )}

      {showChevron ? (
        <IconifyIcon name="lucide:chevron-right" size={18} color={getThemeColor('muted', isDark)} />
      ) : null}
    </>
  );

  const rowClass = `flex-row items-center gap-3 px-4 py-3.5 bg-surface border border-border rounded-card ${className}`;

  if (onPress) {
    return (
      <PressableScale
        onPress={onPress}
        className={rowClass}
        accessible
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? title}
        testID={testID}
      >
        {content}
      </PressableScale>
    );
  }

  return (
    <View className={rowClass} testID={testID}>
      {content}
    </View>
  );
}

export function ListGroup({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <View className={`gap-2 ${className}`}>{children}</View>;
}

export default ListRow;
