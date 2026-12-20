import { Text, View } from 'react-native';
import Svg, { Circle, G, Rect } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { getThemeColor } from '@/theme/themeColors';

export function LogoMark({ size = 24 }: { size?: number }) {
  const { isDark } = useTheme();
  const tile = getThemeColor('accent', isDark);
  const ink = getThemeColor('accent-foreground', isDark);

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Rect width={24} height={24} rx={6} fill={tile} />
      <G fill={ink}>
        <Rect x={5.5} y={6} width={13} height={2.6} rx={1.3} />
        <Rect x={8.5} y={10.7} width={10} height={2.6} rx={1.3} opacity={0.85} />
        <Rect x={11.5} y={15.4} width={7} height={2.6} rx={1.3} opacity={0.7} />
        <Circle cx={6.8} cy={12} r={1.3} opacity={0.85} />
        <Circle cx={9.8} cy={16.7} r={1.3} opacity={0.7} />
      </G>
    </Svg>
  );
}

export function Logo({ size = 32, showWordmark = true }: { size?: number; showWordmark?: boolean }) {
  return (
    <View className="flex-row items-center gap-2.5" accessible accessibilityRole="header" accessibilityLabel="NestFeed">
      <LogoMark size={size} />
      {showWordmark && (
        <Text className="text-2xl font-semibold tracking-tight text-foreground">NestFeed</Text>
      )}
    </View>
  );
}
