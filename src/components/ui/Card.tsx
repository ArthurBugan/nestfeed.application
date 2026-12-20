import { type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

export interface CardProps {
  children: ReactNode;
  variant?: 'elevated' | 'filled' | 'outline';
  className?: string;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}

const VARIANTS = {
  elevated: 'bg-surface border border-border',
  filled: 'bg-surface-secondary',
  outline: 'bg-surface border border-border',
} as const;

export function Card({
  children,
  variant = 'elevated',
  className = '',
  style,
}: CardProps) {
  return (
    <View
      className={`rounded-card p-4 ${VARIANTS[variant]} ${className}`}
      style={[
        variant === 'elevated' && {
          shadowColor: '#201e18',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 2,
          elevation: 1,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
