import { Platform } from 'react-native';

import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export { Spacing, BottomTabInset, MaxContentWidth } from '@/constants/theme';

export function useStyles() {
  const theme = useTheme();
  return {
    theme,

    // Text presets
    textDefault:      { color: theme.text,          fontSize: 16, lineHeight: 24, fontWeight: '500' as const },
    textSmall:        { color: theme.text,          fontSize: 14, lineHeight: 20, fontWeight: '500' as const },
    textSmallBold:    { color: theme.text,          fontSize: 14, lineHeight: 20, fontWeight: '700' as const },
    textSubtitle:     { color: theme.text,          fontSize: 32, lineHeight: 44, fontWeight: '600' as const },
    textTitle:        { color: theme.text,          fontSize: 48, lineHeight: 52, fontWeight: '600' as const },
    textSecondary:    { color: theme.textSecondary, fontSize: 14, lineHeight: 20, fontWeight: '500' as const },
    textLink:         { color: theme.text,          fontSize: 14, lineHeight: 30 },
    textLinkPrimary:  { color: '#3c87f7',           fontSize: 14, lineHeight: 30 },
    textCode:         { color: theme.text,          fontSize: 12, fontFamily: Fonts?.mono, fontWeight: (Platform.OS === 'android' ? '700' : '500') as '700' | '500' },

    // Background presets
    bg:         { backgroundColor: theme.background },
    bgElement:  { backgroundColor: theme.backgroundElement },
    bgSelected: { backgroundColor: theme.backgroundSelected },
  };
}
