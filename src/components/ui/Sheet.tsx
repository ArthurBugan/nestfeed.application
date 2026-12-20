import { useRef, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { BottomSheet, type BottomSheetMethods } from '@expo/ui/community/bottom-sheet';
import { useTheme } from '@/theme/ThemeProvider';
import { getThemeColor } from '@/theme/themeColors';
import { alpha } from '@/theme/alpha';

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  snapPoints?: string[];
  title?: string;
}

export function Sheet({ open, onClose, children, snapPoints = ['65%'], title }: SheetProps) {
  const { isDark } = useTheme();
  const ref = useRef<BottomSheetMethods>(null);

  return (
    <BottomSheet
      ref={ref}
      index={open ? 0 : -1}
      snapPoints={snapPoints}
      onChange={(index: number) => {
        if (index < 0) onClose();
      }}
      backgroundStyle={{
        backgroundColor: alpha(getThemeColor('overlay', isDark), 0.98),
      }}
      handleIndicatorStyle={{ backgroundColor: getThemeColor('muted', isDark) }}
      enablePanDownToClose
    >
      <View className="px-5 pt-1 pb-8">
        {title ? (
          <Text accessibilityRole="header" className="text-xl font-semibold text-foreground mb-3">
            {title}
          </Text>
        ) : null}
        {children}
      </View>
    </BottomSheet>
  );
}

export default Sheet;
