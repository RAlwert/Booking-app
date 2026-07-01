import { StyleSheet, Text, View } from 'react-native';

import { Spacing, useStyles } from '@/styles';

export function PageHeader({ title }: { title: string }) {
  const s = useStyles();
  return (
    <View style={styles.container}>
      <Text style={s.textSubtitle}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: Spacing.four,
  },
});
