import { FontAwesome6 } from '@expo/vector-icons';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing, useStyles } from '@/styles';
import type { Booking } from '@/lib/api';

export function formatRange(start: string, end: string) {
  const s = new Date(start);
  const e = new Date(end);
  const date = s.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const from = s.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  const to = e.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  return { date, time: `${from} – ${to}` };
}

type Props = {
  booking: Booking | null;
  onClose: () => void;
};

export function BookingDetailModal({ booking, onClose }: Props) {
  const s = useStyles();
  const insets = useSafeAreaInsets();

  if (!booking) return null;

  const { date, time } = formatRange(booking.start_time, booking.end_time);

  return (
    <Modal
      visible
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}>
      <View style={[styles.sheet, s.bg, { paddingBottom: insets.bottom + Spacing.four }]}>
        <View style={styles.handle} />

        <View style={styles.header}>
          <Text style={[s.textSubtitle, styles.title]}>{booking.title}</Text>
          <Pressable onPress={onClose} hitSlop={12} style={({ pressed }) => pressed && styles.pressed}>
            <View style={[styles.closeButton, s.bgElement]}>
              <FontAwesome6 name="xmark" size={14} color={s.theme.text} />
            </View>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          <View style={[styles.section, s.bgElement]}>
            <Row s={s} icon="door-open" label="Rum" value={booking.room_name} />
            <Divider s={s} />
            <Row s={s} icon="calendar" label="Datum" value={date} />
            <Divider s={s} />
            <Row s={s} icon="clock" label="Tid" value={time} />
            {booking.booked_by ? (
              <>
                <Divider s={s} />
                <Row s={s} icon="user" label="Bokad av" value={booking.booked_by} />
              </>
            ) : null}
          </View>

          {booking.attendees?.length > 0 && (
            <View style={[styles.section, s.bgElement]}>
              <View style={styles.attendeesHeader}>
                <FontAwesome6 name="users" size={13} color={s.theme.textSecondary} />
                <Text style={s.textSmallBold}>
                  Deltagare ({booking.attendees.length})
                </Text>
              </View>
              {booking.attendees.map((name, i) => (
                <View key={i} style={styles.attendeeRow}>
                  <View style={[styles.attendeeAvatar, s.bgSelected]}>
                    <FontAwesome6 name="user" size={11} color={s.theme.textSecondary} />
                  </View>
                  <Text style={s.textSmall}>{name}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

type StylesArg = ReturnType<typeof useStyles>;

function Row({ s, icon, label, value }: { s: StylesArg; icon: string; label: string; value: string }) {
  return (
    <View style={styles.row}>
      <FontAwesome6 name={icon as any} size={13} color={s.theme.textSecondary} style={styles.rowIcon} />
      <View style={styles.rowText}>
        <Text style={s.textSecondary}>{label}</Text>
        <Text style={s.textSmall}>{value}</Text>
      </View>
    </View>
  );
}

function Divider({ s }: { s: StylesArg }) {
  return <View style={[styles.divider, s.bgSelected]} />;
}

const styles = StyleSheet.create({
  sheet: {
    flex: 1,
    borderTopLeftRadius: Spacing.four,
    borderTopRightRadius: Spacing.four,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#C0C0C0',
    alignSelf: 'center',
    marginTop: Spacing.two,
    marginBottom: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
    gap: Spacing.three,
  },
  title: {
    flex: 1,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  body: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
    paddingTop: Spacing.one,
  },
  section: {
    borderRadius: Spacing.four,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    gap: Spacing.three,
  },
  rowIcon: {
    width: 16,
    textAlign: 'center',
  },
  rowText: {
    gap: 2,
    flex: 1,
  },
  divider: {
    height: 1,
    marginLeft: Spacing.four + 16 + Spacing.three,
  },
  attendeesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  attendeeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
  },
  attendeeAvatar: {
    width: 28,
    height: 28,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
