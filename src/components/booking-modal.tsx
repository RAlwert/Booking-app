import { FontAwesome6 } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing, useStyles } from '@/styles';
import { useUser } from '@/contexts/user-context';
import {
  BookingAPIBookingsCreate,
  BookingAPIBookingsDelete,
  BookingAPIBookingsGet,
  BookingAPIBookingsUpdate,
  type AvailabilityRoom,
  type AvailabilitySlot,
  type Booking,
} from '@/lib/api';

export type RoomSelection = {
  room: AvailabilityRoom;
  slotIndex: number;
  daySlots: AvailabilitySlot[];
};

type Props = {
  selection: RoomSelection | null;
  onClose: () => void;
  onSuccess: () => void;
};

function fmt(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

export function BookingModal({ selection, onClose, onSuccess }: Props) {
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const { profile } = useUser();

  const [mode, setMode] = useState<'view' | 'form'>('view');
  const [successMessage, setSuccessMessage] = useState('');

  function showSuccess(message: string) {
    setSuccessMessage(message);
    onSuccess();
    setTimeout(() => {
      setSuccessMessage('');
      onClose();
    }, 1500);
  }
  const [fullBooking, setFullBooking] = useState<Booking | null>(null);
  const [bookedBy, setBookedBy] = useState('');
  const [title, setTitle] = useState('');
  const [attendeeInput, setAttendeeInput] = useState('');
  const [attendees, setAttendees] = useState<string[]>([]);
  const [selectedEnd, setSelectedEnd] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const isCreate = selection?.room.status === 'available';
  const booking = selection?.room.booking;
  const slot = selection ? selection.daySlots[selection.slotIndex] : null;

  const availableEnds = useMemo(() => {
    if (!selection || !isCreate) return [];
    const result: string[] = [];
    for (let i = selection.slotIndex; i < selection.daySlots.length; i++) {
      const r = selection.daySlots[i].rooms.find((r) => r.id === selection.room.id);
      if (!r || r.status !== 'available') break;
      result.push(selection.daySlots[i].end_time);
    }
    return result;
  }, [selection, isCreate]);

  useEffect(() => {
    if (!selection) return;
    setError('');
    setSubmitting(false);
    setDeleting(false);
    setAttendeeInput('');
    setFullBooking(null);

    if (selection.room.status === 'available') {
      setMode('form');
      setBookedBy(profile.name);
      setTitle('');
      setAttendees([]);
      setSelectedEnd(selection.daySlots[selection.slotIndex]?.end_time ?? '');
    } else {
      setMode('view');
    }
  }, [selection?.room.id, selection?.slotIndex]);

  async function openEdit() {
    if (!booking) return;
    setMode('form');
    setBookedBy(booking.booked_by);
    setTitle(booking.title);
    setAttendees([...booking.attendees]);
    const full = await BookingAPIBookingsGet(booking.id);
    if (full) {
      setFullBooking(full);
      setSelectedEnd(full.end_time);
    } else {
      setSelectedEnd(slot?.end_time ?? '');
    }
  }

  function addAttendee() {
    const trimmed = attendeeInput.trim();
    if (!trimmed) return;
    setAttendees((prev) => [...prev, trimmed]);
    setAttendeeInput('');
  }

  function removeAttendee(i: number) {
    setAttendees((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function handleSubmit() {
    if (!selection || !slot) return;
    if (!title.trim()) { setError('Ange en bokningstitel.'); return; }
    if (!bookedBy.trim()) { setError('Ange ditt namn.'); return; }
    if (!selectedEnd) { setError('Välj en sluttid.'); return; }

    setSubmitting(true);
    setError('');

    if (isCreate) {
      const result = await BookingAPIBookingsCreate({
        room_id: selection.room.id,
        title: title.trim(),
        booked_by: bookedBy.trim(),
        start_time: slot.start_time,
        end_time: selectedEnd,
        attendees,
      });
      if (!result) {
        setError('Kunde inte skapa bokning. Försök igen.');
        setSubmitting(false);
        return;
      }
      showSuccess('Möte bokat');
    } else {
      if (!fullBooking) {
        setError('Kunde inte ladda bokningsdetaljer.');
        setSubmitting(false);
        return;
      }
      const result = await BookingAPIBookingsUpdate(fullBooking.id, {
        room_id: fullBooking.room_id,
        title: title.trim(),
        booked_by: fullBooking.booked_by,
        start_time: fullBooking.start_time,
        end_time: fullBooking.end_time,
        attendees,
      });
      if (!result) {
        setError('Kunde inte uppdatera bokning. Försök igen.');
        setSubmitting(false);
        return;
      }
      showSuccess('Möte uppdaterat');
    }
  }

  async function handleDelete() {
    if (!booking) return;
    setDeleting(true);
    setError('');
    const result = await BookingAPIBookingsDelete(booking.id);
    if (!result) {
      setError('Kunde inte ta bort bokning. Försök igen.');
      setDeleting(false);
      return;
    }
    showSuccess('Möte borttaget');
  }

  if (!selection) return null;

  const isMyBooking = !!(booking && profile.name && booking.booked_by === profile.name);

  const inputStyle = [
    styles.input,
    { backgroundColor: s.theme.background, color: s.theme.text, borderColor: s.theme.backgroundSelected },
  ];

  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.sheet, s.bg, { paddingBottom: insets.bottom + Spacing.four }]}>
        <View style={styles.handle} />

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerText}>
            <View style={{ flexDirection: "row" }}>
              <Text style={s.textSecondary}>{selection.room.name}</Text>
              <Text style={[s.textSecondary,{marginStart:15,fontSize:10}]}>{`(${selection.room.capacity})`}</Text>
            </View>

            {slot && (
              <Text style={s.textSubtitle}>
                {fmt(slot.start_time)}
                {' – '}
                {isCreate && selectedEnd ? fmt(selectedEnd) : !isCreate ? fmt(slot.end_time) : '…'}
              </Text>
            )}
          </View>
          <Pressable onPress={onClose} hitSlop={12} style={({ pressed }) => pressed && styles.pressed}>
            <View style={[styles.closeButton, s.bgElement]}>
              <FontAwesome6 name="xmark" size={14} color={s.theme.text} />
            </View>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">

          {/* VIEW MODE */}
          {mode === 'view' && booking && (
            <>
              <View style={[styles.section, s.bgElement]}>
                <InfoRow s={s} label="Titel" value={booking.title} />
                <Divider s={s} />
                <InfoRow s={s} label="Bokad av" value={booking.booked_by} />
                {booking.attendees?.length > 0 && (
                  <>
                    <Divider s={s} />
                    <View style={styles.attendeesBlock}>
                      <Text style={[s.textSecondary, styles.attendeesLabel]}>
                        Deltagare ({booking.attendees.length})
                      </Text>
                      {booking.attendees.map((a, i) => (
                        <View key={i} style={styles.attendeeRow}>
                          <View style={[styles.avatar, s.bgSelected]}>
                            <FontAwesome6 name="user" size={10} color={s.theme.textSecondary} />
                          </View>
                          <Text style={s.textSmall}>{a}</Text>
                        </View>
                      ))}
                    </View>
                  </>
                )}
              </View>

              {isMyBooking && (
                <View style={styles.actionRow}>
                  <Pressable
                    onPress={openEdit}
                    style={({ pressed }) => [
                      styles.actionButton,
                      { backgroundColor: s.theme.backgroundElement, opacity: pressed ? 0.7 : 1 },
                    ]}>
                    <FontAwesome6 name="pen" size={13} color={s.theme.text} />
                    <Text style={s.textSmallBold}>Redigera</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleDelete}
                    style={({ pressed }) => [
                      styles.actionButton,
                      { backgroundColor: '#FF453A22', opacity: pressed ? 0.7 : 1 },
                    ]}>
                    {deleting
                      ? <ActivityIndicator size="small" color="#FF453A" />
                      : <FontAwesome6 name="trash" size={13} color="#FF453A" />}
                    <Text style={[s.textSmallBold, { color: '#FF453A' }]}>Ta bort</Text>
                  </Pressable>
                </View>
              )}

              {error ? <Text style={[s.textSmall, styles.error]}>{error}</Text> : null}
            </>
          )}

          {/* FORM MODE */}
          {mode === 'form' && (
            <>
              <View style={[styles.section, s.bgElement]}>
                <Field s={s} label="Ditt namn">
                  <TextInput
                    style={inputStyle}
                    value={bookedBy}
                    onChangeText={setBookedBy}
                    placeholder="Ditt namn"
                    placeholderTextColor={s.theme.textSecondary}
                    editable={isCreate}
                  />
                </Field>
                <Divider s={s} />
                <Field s={s} label="Bokningstitel">
                  <TextInput
                    style={inputStyle}
                    value={title}
                    onChangeText={setTitle}
                    placeholder="t.ex. Teammöte"
                    placeholderTextColor={s.theme.textSecondary}
                  />
                </Field>

                {isCreate && availableEnds.length > 1 && (
                  <>
                    <Divider s={s} />
                    <Field s={s} label="Till">
                      <View style={styles.endTimePicker}>
                        {availableEnds.map((end) => (
                          <Pressable key={end} onPress={() => setSelectedEnd(end)}>
                            <View style={[styles.endTimeChip, selectedEnd === end ? s.bgSelected : s.bg]}>
                              <Text style={selectedEnd === end ? s.textSmall : s.textSecondary}>
                                {fmt(end)}
                              </Text>
                            </View>
                          </Pressable>
                        ))}
                      </View>
                    </Field>
                  </>
                )}
              </View>

              <View style={[styles.section, s.bgElement]}>
                <Text style={[s.textSmallBold, styles.attendeesLabel]}>Deltagare</Text>
                <View style={styles.attendeeInputRow}>
                  <TextInput
                    style={[inputStyle, { flex: 1 }]}
                    value={attendeeInput}
                    onChangeText={setAttendeeInput}
                    placeholder="Lägg till namn"
                    placeholderTextColor={s.theme.textSecondary}
                    onSubmitEditing={addAttendee}
                    returnKeyType="done"
                    blurOnSubmit={false}
                  />
                  <Pressable
                    onPress={addAttendee}
                    style={({ pressed }) => [
                      styles.addButton,
                      { backgroundColor: s.theme.text, opacity: pressed ? 0.7 : 1 },
                    ]}>
                    <FontAwesome6 name="plus" size={13} color={s.theme.background} />
                  </Pressable>
                </View>
                {attendees.map((a, i) => (
                  <View key={i} style={styles.attendeeRow}>
                    <View style={[styles.avatar, s.bgSelected]}>
                      <FontAwesome6 name="user" size={10} color={s.theme.textSecondary} />
                    </View>
                    <Text style={[s.textSmall, { flex: 1 }]}>{a}</Text>
                    <Pressable onPress={() => removeAttendee(i)} hitSlop={8}>
                      <FontAwesome6 name="xmark" size={12} color={s.theme.textSecondary} />
                    </Pressable>
                  </View>
                ))}
              </View>

              {error ? <Text style={[s.textSmall, styles.error]}>{error}</Text> : null}

              <Pressable
                onPress={handleSubmit}
                style={({ pressed }) => [
                  styles.submitButton,
                  { backgroundColor: s.theme.text, opacity: submitting || pressed ? 0.7 : 1 },
                ]}>
                {submitting
                  ? <ActivityIndicator size="small" color={s.theme.background} />
                  : (
                    <>
                      <FontAwesome6
                        name={isCreate ? 'calendar-check' : 'floppy-disk'}
                        size={13}
                        color={s.theme.background}
                      />
                      <Text style={[s.textSmallBold, { color: s.theme.background }]}>
                        {isCreate ? 'Boka rum' : 'Spara ändringar'}
                      </Text>
                    </>
                  )}
              </Pressable>
            </>
          )}
        </ScrollView>

        {successMessage ? (
          <View style={styles.successOverlay}>
            <View style={[styles.successCard, s.bgElement]}>
              <FontAwesome6 name="circle-check" size={44} color="#34C759" />
              <Text style={s.textSmallBold}>{successMessage}</Text>
            </View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

type StylesArg = ReturnType<typeof useStyles>;

function InfoRow({ s, label, value }: { s: StylesArg; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={[s.textSecondary, styles.infoLabel]}>{label}</Text>
      <Text style={s.textSmall}>{value}</Text>
    </View>
  );
}

function Field({ s, label, children }: { s: StylesArg; label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={s.textSecondary}>{label}</Text>
      {children}
    </View>
  );
}

function Divider({ s }: { s: StylesArg }) {
  return <View style={[styles.divider, s.bgSelected]} />;
}

const styles = StyleSheet.create({
  sheet: {
    flex: 1,
  },
  successOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  successCard: {
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.five,
    borderRadius: Spacing.four,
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
  headerText: {
    flex: 1,
    gap: 2,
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
    gap: Spacing.three,
    padding: Spacing.four,
  },
  divider: {
    height: 1,
    marginHorizontal: -Spacing.four,
  },
  infoRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  infoLabel: {
    width: 80,
    flexShrink: 0,
  },
  attendeesBlock: {
    gap: Spacing.two,
  },
  attendeesLabel: {
    marginBottom: Spacing.one,
  },
  attendeeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
  },
  field: {
    gap: Spacing.one,
  },
  input: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
    borderWidth: 1,
    fontSize: 15,
  },
  endTimePicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  endTimeChip: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
  },
  attendeeInputRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'center',
  },
  addButton: {
    width: 38,
    height: 38,
    borderRadius: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
    marginBottom: Spacing.two,
  },
  error: {
    color: '#FF453A',
    textAlign: 'center',
  },
});
