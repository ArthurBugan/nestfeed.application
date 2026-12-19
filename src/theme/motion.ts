import { Easing, type EasingFunction } from 'react-native';

export const springs = {
  snappy: { damping: 18, stiffness: 220, mass: 0.9 },
  gentle: { damping: 26, stiffness: 140, mass: 1 },
  bouncy: { damping: 12, stiffness: 260, mass: 0.8 },
} as const;

export const durations = {
  instant: 100,
  fast: 160,
  normal: 240,
  slow: 360,
} as const;

export const easings: Record<'standard' | 'decelerate' | 'accelerate', EasingFunction> = {
  standard: Easing.out(Easing.cubic),
  decelerate: Easing.out(Easing.quad),
  accelerate: Easing.in(Easing.quad),
};

export function timing(duration: keyof typeof durations | number, reduceMotion: boolean) {
  return {
    duration: reduceMotion ? 0 : typeof duration === 'number' ? duration : durations[duration],
    easing: easings.standard,
  };
}

export const motion = { springs, durations, easings, timing } as const;
