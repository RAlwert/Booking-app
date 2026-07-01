import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookingDetailModal, formatRange } from '@/components/booking-detail-modal';
import { PageHeader } from '@/components/page-header';
import { BottomTabInset, Spacing, useStyles } from '@/styles';
import { useApi } from '@/hooks/use-api';
import { BookingAPIBookingsList, type Booking } from '@/lib/api';

export default function HistoryScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const s = useStyles();
  const { data: bookings, loading, error } = useApi(BookingAPIBookingsList);
  const [selected, setSelected] = useState<Booking | null>(null);

  const now = new Date();
  const past = bookings?.filter((b) => new Date(b.end_time) < now) ?? [];

  return (
    <>
      <ScrollView
        style={[styles.scrollView, s.bg]}
        contentInset={{
          top: safeAreaInsets.top + Spacing.four,
          bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.four,
        }}
        contentContainerStyle={styles.contentContainer}>
        <View style={styles.screen}>
          <PageHeader title="Historik" />
          <View style={[styles.section, s.bgElement]}>
            <Text style={s.textSmallBold}>Tidigare bokningar</Text>
            {loading && <ActivityIndicator color={s.theme.textSecondary} />}
            {error && (
              <Text style={s.textSecondary}>Kunde inte ladda historik: {error}</Text>
            )}
            {past.map((b) => {
              const { date, time } = formatRange(b.start_time, b.end_time);
              return (
                <Pressable key={b.id} onPress={() => setSelected(b)} style={({ pressed }) => pressed && styles.pressed}>
                  <View style={[styles.item, s.bg]}>
                    <View style={styles.itemTop}>
                      <Text style={[s.textSmallBold, styles.itemTitle]}>{b.title}</Text>
                      <Text style={s.textSecondary}>{b.room_name}</Text>
                    </View>
                    <Text style={s.textSecondary}>{date}</Text>
                    <Text style={s.textSecondary}>{time}</Text>
                  </View>
                </Pressable>
              );
            })}
            {!loading && !error && past.length === 0 && (
              <Text style={s.textSecondary}>Inga tidigare bokningar.</Text>
            )}
          </View>
        </View>
      </ScrollView>

      <BookingDetailModal booking={selected} onClose={() => setSelected(null)} />
    </>
  );
}

const styles = StyleSheet.create({
  scrollView: { flex: 1 },
  contentContainer: { alignItems: 'center' },
  screen: {
    width: '100%',
    maxWidth: 800,
    paddingHorizontal: Spacing.four,
  },
  section: {
    gap: Spacing.three,
    padding: Spacing.four,
    borderRadius: Spacing.four,
  },
  item: {
    gap: Spacing.one,
    padding: Spacing.four,
    borderRadius: Spacing.three,
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  itemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: Spacing.two,
  },
  itemTitle: {
    flex: 1,
  },
  pressed: {
    opacity: 0.7,
  },
});
