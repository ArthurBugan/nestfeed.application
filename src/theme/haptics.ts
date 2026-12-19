import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

let userEnabled = true;

export function setHapticsEnabled(enabled: boolean) {
  userEnabled = enabled;
}

const safe = async (work: () => Promise<void>) => {
  if (!userEnabled) return;
  try {
    await work();
  } catch {
  }
};

export const tap = () =>
  safe(() =>
    Platform.OS === 'ios'
      ? Haptics.selectionAsync()
      : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
  );

export const impact = () =>
  safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));

export const notify = (type: 'success' | 'warning' | 'error' = 'success') =>
  safe(() =>
    Haptics.notificationAsync(
      type === 'success'
        ? Haptics.NotificationFeedbackType.Success
        : type === 'warning'
          ? Haptics.NotificationFeedbackType.Warning
          : Haptics.NotificationFeedbackType.Error
    )
  );
