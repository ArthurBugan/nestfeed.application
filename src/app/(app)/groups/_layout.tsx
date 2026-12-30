import { Platform } from 'react-native';
import { Stack } from 'expo-router';
import { useTheme } from '@/theme/ThemeProvider';
import { getThemeColor } from '@/theme/themeColors';

export default function GroupsStack() {
  const { isDark } = useTheme();
  const accent = getThemeColor('accent', isDark);
  const foreground = getThemeColor('foreground', isDark);
  const background = getThemeColor('background', isDark);

  const modal = {
    headerShown: true,
    presentation: 'modal' as const,
    headerTintColor: accent,
    headerTitleStyle: { color: foreground },
    headerShadowVisible: false,
    ...(Platform.OS === 'ios'
      ? { headerTransparent: true }
      : { headerStyle: { backgroundColor: background }, contentStyle: { backgroundColor: background } }),
  };

  const picker = {
    ...modal,
    headerTransparent: false,
    headerStyle: { backgroundColor: background },
    contentStyle: { backgroundColor: background },
  };

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="new" options={modal} />
      <Stack.Screen
        name="[id]/(tabs)"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen name="[id]/edit" options={modal} />
      <Stack.Screen name="choose-icon" options={picker} />
      <Stack.Screen name="choose-parent" options={picker} />
      <Stack.Screen name="[id]/share" />
      <Stack.Screen name="[id]/add-channel" options={picker} />
    </Stack>
  );
}
