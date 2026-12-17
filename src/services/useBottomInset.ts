import { Platform } from 'react-native';
import { initialWindowMetrics, useSafeAreaInsets } from 'react-native-safe-area-context';

/** Real bottom inset (Android nav bar / iPhone home bar), even inside tab screens. */
export const useBottomInset = () => {
  const ctx = useSafeAreaInsets().bottom;                    // 0 inside tab screens
  const native = initialWindowMetrics?.insets.bottom ?? 0;   // measured by the OS at launch
  const bottom = Math.max(ctx, native);
  return Platform.OS === 'android' ? Math.max(bottom, 8) : bottom;
};