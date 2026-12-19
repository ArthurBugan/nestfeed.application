import { useWindowDimensions } from 'react-native';

export const TWO_PANE_MIN_WIDTH = 900;

export function useTwoPane(): boolean {
  const { width } = useWindowDimensions();
  return width >= TWO_PANE_MIN_WIDTH;
}
