import { version } from 'expo/package.json';
import { Image } from 'expo-image';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Spacing, useStyles } from '@/styles';

export function WebBadge() {
  const s = useStyles();
  const scheme = useColorScheme();

  return (
    <View style={[styles.container, s.bg]}>
      <Text style={[s.textCode, { color: s.theme.textSecondary }, styles.versionText]}>
        v{version}
      </Text>
      <Image
        source={
          scheme === 'dark'
            ? require('@/assets/images/expo-badge-white.png')
            : require('@/assets/images/expo-badge.png')
        }
        style={styles.badgeImage}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.five,
    alignItems: 'center',
    gap: Spacing.two,
  },
  versionText: {
    textAlign: 'center',
  },
  badgeImage: {
    width: 123,
    aspectRatio: 123 / 24,
  },
});
