import { FontAwesome6 } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookingModal, type RoomSelection } from '@/components/booking-modal';
import { PageHeader } from '@/components/page-header';
import { useApi } from '@/hooks/use-api';
import { BookingAPIAvailabilityGet } from '@/lib/api';
import { BottomTabInset, Spacing, useStyles } from '@/styles';

type Filter = 'all' | 'available' | 'booked';

function toDateStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getDayLabel(date: Date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  const diff = Math.round((target.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return 'Idag';
  if (diff === 1) return 'Imorgon';
  if (diff === -1) return 'Igår';
  return date.toLocaleDateString('sv-SE', { weekday: 'short' });
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

const STATUS_FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Alla' },
  { key: 'available', label: 'Tillgängliga' },
  { key: 'booked', label: 'Bokade' },
];

export default function HomeScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const s = useStyles();
  const [windowStart, setWindowStart] = useState(0);
  const [filter, setFilter] = useState<Filter>('all');
  const [roomFilter, setRoomFilter] = useState<number[]>([]);
  const [roomDropdownOpen, setRoomDropdownOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [roomSelection, setRoomSelection] = useState<RoomSelection | null>(null);

  const days = Array.from({ length: 3 }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + windowStart + i);
    return d;
  });

  const from = toDateStr(days[0]);
  const to = toDateStr(days[2]);

  const { data, loading, error } = useApi(
    () => BookingAPIAvailabilityGet(from, to),
    [from, to, refreshKey],
  );

  const firstDay = days[0];
  const lastDay = days[2];
  const sameMonth = firstDay.getMonth() === lastDay.getMonth() && firstDay.getFullYear() === lastDay.getFullYear();
  const sameYear = firstDay.getFullYear() === lastDay.getFullYear();
  const monthLabel = sameMonth
    ? firstDay.toLocaleDateString('sv-SE', { month: 'long', year: 'numeric' })
    : sameYear
      ? `${firstDay.toLocaleDateString('sv-SE', { month: 'long' })} / ${lastDay.toLocaleDateString('sv-SE', { month: 'long', year: 'numeric' })}`
      : `${firstDay.toLocaleDateString('sv-SE', { month: 'long', year: 'numeric' })} / ${lastDay.toLocaleDateString('sv-SE', { month: 'long', year: 'numeric' })}`;

  const allRooms = useMemo(() => {
    if (!data) return [];
    const seen = new Set<number>();
    const rooms: { id: number; name: string }[] = [];
    for (const day of data) {
      for (const slot of day.slots) {
        for (const room of slot.rooms) {
          if (!seen.has(room.id)) {
            seen.add(room.id);
            rooms.push({ id: room.id, name: room.name });
          }
        }
      }
    }
    return rooms.sort((a, b) => a.name.localeCompare(b.name));
  }, [data]);

  const roomFilterLabel =
    roomFilter.length === 0 ? 'Rum'
      : roomFilter.length === 1 ? (allRooms.find((r) => r.id === roomFilter[0])?.name ?? 'Rum')
        : `${roomFilter.length} antal rum`;

  function toggleRoom(id: number) {
    setRoomFilter((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, s.bg]} edges={['top']}>
      <ScrollView
        style={[styles.scrollView, s.bg]}
        contentInset={{ bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.four }}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled">
        <View style={styles.screen}>
          <PageHeader title="Bokningar" />

          {/* Filter bar: status chips + room filter button */}
          <View style={styles.filterBar}>
            <View style={styles.statusChips}>
              {STATUS_FILTERS.map(({ key, label }) => {
                const active = filter === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => setFilter(key)}
                    style={({ pressed }) => pressed && styles.pressed}>
                    <View style={[styles.chip, active ? s.bgSelected : s.bgElement]}>
                      <Text style={active ? s.textSmall : s.textSecondary}>{label}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {/* Room filter button */}

          </View>
          <Pressable
            onPress={() => setRoomDropdownOpen((o) => !o)}
            style={({ pressed }) => [
              { alignSelf: 'flex-start' },
              pressed && styles.pressed,
            ]}>
            <View style={[styles.chip, styles.roomChipBtn, roomFilter.length > 0 ? s.bgSelected : s.bgElement]}>
              <FontAwesome6
                name="door-open"
                size={11}
                color={roomFilter.length > 0 ? s.theme.text : s.theme.textSecondary}
              />
              <Text
                style={roomFilter.length > 0 ? s.textSmall : s.textSecondary}
                numberOfLines={1}>
                {roomFilterLabel}
              </Text>
              <FontAwesome6
                name={roomDropdownOpen ? 'chevron-up' : 'chevron-down'}
                size={9}
                color={s.theme.textSecondary}
              />
            </View>
          </Pressable>

          {/* Room dropdown (inline, slides in below the filter bar) */}
          {roomDropdownOpen && (
            <View style={[styles.dropdown, s.bgElement]}>
              <Pressable onPress={() => setRoomFilter([])}>
                <View style={[styles.dropdownItem, roomFilter.length === 0 && s.bgSelected]}>
                  <FontAwesome6
                    name="list"
                    size={11}
                    color={roomFilter.length === 0 ? s.theme.text : s.theme.textSecondary}
                  />
                  <Text style={roomFilter.length === 0 ? s.textSmall : s.textSecondary}>Alla rum</Text>
                </View>
              </Pressable>
              {allRooms.map((room) => {
                const selected = roomFilter.includes(room.id);
                return (
                  <Pressable key={String(room.id)} onPress={() => toggleRoom(room.id)}>
                    <View style={[styles.dropdownItem, selected && s.bgSelected]}>
                      <FontAwesome6
                        name="door-open"
                        size={11}
                        color={selected ? s.theme.text : s.theme.textSecondary}
                      />
                      <Text style={selected ? s.textSmall : s.textSecondary}>
                        {room.name}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}

          {/* Grid */}
          {loading && <ActivityIndicator color={s.theme.textSecondary} style={styles.loader} />}
          {error && (
            <Text style={[s.textSecondary, styles.errorText]}>
              Could not load availability: {error}
            </Text>
          )}

          {!loading && !error && (
            <View>
              <View style={{ alignItems: 'center', width: '100%',paddingBottom:4
               }}>
                <Text style={[s.textSecondary, styles.monthLabel]}>{monthLabel}</Text>
              </View>

              <View style={styles.gridRow}>

                <View style={styles.grid}>
                  {days.map((day, colIdx) => {
                    const dayData = data?.find((d) => d.date === toDateStr(day));
                    const slots = dayData?.slots ?? [];
                    const visibleSlots = slots
                      .map((slot, idx) => ({
                        slot,
                        idx,
                        rooms: slot.rooms
                          .filter((r) => filter === 'all' || r.status === filter)
                          .filter((r) => roomFilter.length === 0 || roomFilter.includes(r.id)),
                      }))
                      .filter((item) => item.rooms.length > 0);

                    const isFirst = colIdx === 0;
                    const isLast = colIdx === days.length - 1;

                    return (
                      <View
                        key={colIdx}
                        style={[styles.col, isFirst && styles.colFirst, isLast && styles.colLast]}>
                        {isFirst && (
                          <Pressable
                            onPress={() => setWindowStart((w) => w - 1)}
                            hitSlop={8}
                            style={({ pressed }) => [
                              styles.navArrowInGrid,
                              styles.navArrowLeft,
                              pressed && styles.pressed,
                            ]}>
                            <FontAwesome6 name="chevron-left" size={12} color={s.theme.text} />
                          </Pressable>
                        )}
                        {isLast && (
                          <Pressable
                            onPress={() => setWindowStart((w) => w + 1)}
                            hitSlop={8}
                            style={({ pressed }) => [
                              styles.navArrowInGrid,
                              styles.navArrowRight,
                              pressed && styles.pressed,
                            ]}>
                            <FontAwesome6 name="chevron-right" size={12} color={s.theme.text} />
                          </Pressable>
                        )}

                        <View style={[styles.dayHeader, s.bgElement]}>
                          <Text style={styles.dayName}>{getDayLabel(day)}</Text>
                          <Text style={[s.textSmallBold, styles.dayNum]}>{day.getDate()}</Text>
                        </View>

                        {visibleSlots.length === 0 ? (
                          <View style={[styles.emptyCol, s.bgElement]}>
                            <Text style={[s.textSecondary, styles.emptyText]}>–</Text>
                          </View>
                        ) : (
                          visibleSlots.map(({ slot, idx, rooms }) => (
                            <View key={idx} style={[styles.slotBlock, s.bgElement]}>
                              <Text style={[s.textSecondary, styles.slotTime]}>
                                {formatTime(slot.start_time)}
                              </Text>
                              {rooms.map((room) => (
                                <Pressable
                                  key={room.id}
                                  onPress={() => setRoomSelection({ room, slotIndex: idx, daySlots: slots })}
                                  style={({ pressed }) => [styles.roomRow, pressed && styles.pressed]}>
                                  <View
                                    style={[
                                      styles.statusDot,
                                      { backgroundColor: room.status === 'available' ? '#34C759' : '#FF453A' },
                                    ]}
                                  />
                                  <View style={{ flexDirection: 'row', alignItems: 'center', width: '90%', justifyContent: 'space-between' }}>
                                    <Text style={s.textSmall} numberOfLines={1}>
                                      {room.name}
                                    </Text>
                                    <Text style={s.textSecondary}>{`(${room.capacity})`}</Text>
                                  </View>
                                </Pressable>
                              ))}
                            </View>
                          ))
                        )}
                      </View>
                    );
                  })}
                </View>

              </View>

            </View>
          )}
        </View>
      </ScrollView>

      <BookingModal
        selection={roomSelection}
        onClose={() => setRoomSelection(null)}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />
    </SafeAreaView >
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollView: { flex: 1 },
  contentContainer: { alignItems: 'center' },
  screen: {
    width: '100%',
    maxWidth: 800,
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
  gridRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.one,
  },
  navArrowSide: {
    width: 28,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },

  // Filter bar
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  statusChips: {
    flexDirection: 'row',
    gap: Spacing.two,
    flex: 1,
  },
  chip: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
  roomChipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },

  // Dropdown
  dropdown: {
    borderRadius: Spacing.three,
    overflow: 'hidden',
    marginTop: -Spacing.one,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },

  loader: { marginTop: Spacing.four },
  errorText: { marginTop: Spacing.two },

  // Grid
  grid: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  col: {
    flex: 1,
    gap: Spacing.two,
    position: 'relative'
  },
  colFirst: {
    paddingLeft: 10,
  },
  colLast: {
    paddingRight: 10,
  },

  navArrowInGrid: {
    position: 'absolute',
    zIndex: 999,
    top: 5,
    height: 40,
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navArrowLeft: {
    left: -20,
  },
  navArrowRight: {
    right: -20,
  },
  monthLabel: {
    textAlign: 'center',
    fontSize: 12,
  },
  dayHeader: {
    borderRadius: Spacing.three,
    paddingVertical: Spacing.two,
    alignItems: 'center',
    gap: 2,
  },
  dayName: {
    fontSize: 11,
    fontWeight: '500',
    color: '#888',
  },
  dayNum: {
    fontSize: 16,
  },
  emptyCol: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    alignItems: 'center',
    minHeight: 60,
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 18,
  },
  slotBlock: {
    borderRadius: Spacing.three,
    padding: Spacing.two,
    gap: Spacing.one,
  },
  slotTime: {
    fontSize: 10,
    marginBottom: 2,
  },
  roomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: 3,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    flexShrink: 0,
  },
  roomName: {
    fontSize: 10,
    fontWeight: '500',
    flex: 1,
  },
  roomCap: {
    fontSize: 8,
    fontWeight: '500',
  },
});
