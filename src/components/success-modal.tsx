import { FontAwesome6 } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing, useStyles } from '@/styles';

export type SuccessModalConfig = {
  title: string;
  message: string;
  action?: string;
};

export function useSuccessModal() {
  const [visible, setVisible] = useState(false);
  const [config, setConfig] = useState<SuccessModalConfig>({ title: 'Success', message: '' });

  function show(cfg: SuccessModalConfig) {
    setConfig(cfg);
    setVisible(true);
    setTimeout(() => setVisible(false), 2000);
  }

  return { visible, config, show, hide: () => setVisible(false) };
}

export function SuccessModal({
  visible,
  config,
  onDismiss,
}: {
  visible: boolean;
  config: SuccessModalConfig;
  onDismiss: () => void;
}) {
  const s = useStyles();
  const insets = useSafeAreaInsets();

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onDismiss}>
      <Pressable
        onPress={onDismiss}
        style={[styles.overlay, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View
          style={[
            styles.container,
            s.bgElement,
            { borderColor: s.theme.backgroundSelected },
          ]}>
          <FontAwesome6 name="circle-check" size={48} color="#34C759" />
          <Text style={[s.textSmallBold, styles.centered]}>{config.title}</Text>
          {config.message ? (
            <Text style={[s.textSecondary, styles.centered]}>{config.message}</Text>
          ) : null}
          {config.action ? (
            <Text style={[s.textSmall, styles.centered]}>{config.action}</Text>
          ) : null}
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  container: {
    borderRadius: Spacing.four,
    borderWidth: 1,
    padding: Spacing.five,
    width: 280,
    alignItems: 'center',
    gap: Spacing.three,
  },
  centered: {
    textAlign: 'center',
  },
});
