import { FontAwesome6 } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageHeader } from '@/components/page-header';
import { SuccessModal, useSuccessModal } from '@/components/success-modal';
import { BottomTabInset, Spacing, useStyles } from '@/styles';
import { UserProfile, useUser } from '@/contexts/user-context';

export default function ProfileScreen() {
  const s = useStyles();
  const { profile, updateProfile, isLoading } = useUser();
  const successModal = useSuccessModal();
  const [form, setForm] = useState<UserProfile>(profile);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  function set(field: keyof UserProfile) {
    return (value: string) => {
      setForm((prev) => ({ ...prev, [field]: value }));
    };
  }

  async function handleSave() {
    try {
      await updateProfile(form);
      successModal.show({
        title: 'Profil sparad',
        message: 'Din profil har blivit sparad.',
      });
    } catch (error) {
      console.error('Failed to save profile:', error);
    }
  }

  if (isLoading) {
    return (
      <View style={[styles.loadingScreen, s.bg]}>
        <Text style={s.textDefault}>Laddar...</Text>
      </View>
    );
  }

  const inputStyle = [
    styles.input,
    {
      backgroundColor: s.theme.backgroundElement,
      color: s.theme.text,
      borderColor: s.theme.backgroundSelected,
    },
  ];

  return (
    <>
      <SafeAreaView style={[styles.safeArea, s.bg]} edges={['top']}>
        <ScrollView
          style={[styles.scrollView, s.bg]}
          contentInset={{
            bottom: BottomTabInset + Spacing.four,
          }}
          contentContainerStyle={styles.contentContainer}>
          <View style={styles.screen}>
            <PageHeader title="Profil" />

            <View style={styles.avatarRow}>
              <View style={[styles.avatar, s.bgElement]}>
                <FontAwesome6 name="user" size={36} color={s.theme.textSecondary} />
              </View>
              <View style={styles.avatarMeta}>
                <Text style={s.textSubtitle}>{form.name || 'Ditt namn'}</Text>
                <Text style={s.textSecondary}>{form.email || 'Email'}</Text>
              </View>
            </View>

            <View style={[styles.section, s.bgElement]}>
              <Text style={s.textSmallBold}>Personlig info</Text>

              <View style={styles.fieldGroup}>
                <Text style={s.textSecondary}>Fullständigt namn</Text>
                <TextInput
                  style={inputStyle}
                  value={form.name}
                  onChangeText={set('name')}
                  placeholder="Ditt Namn"
                  placeholderTextColor={s.theme.textSecondary}
                  autoCapitalize="words"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={s.textSecondary}>Email</Text>
                <TextInput
                  style={inputStyle}
                  value={form.email}
                  onChangeText={set('email')}
                  placeholder="you@example.com"
                  placeholderTextColor={s.theme.textSecondary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={s.textSecondary}>Arbetstid</Text>
                <TextInput
                  style={inputStyle}
                  value={form.workingHours}
                  onChangeText={set('workingHours')}
                  placeholder="9:00 AM – 5:00 PM"
                  placeholderTextColor={s.theme.textSecondary}
                />
              </View>

           
            </View>

            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [
                styles.saveButton,
                { backgroundColor: s.theme.text, opacity: pressed ? 0.8 : 1 },
              ]}>
              <FontAwesome6 name="floppy-disk" size={14} color={s.theme.background} />
              <Text style={[s.textSmallBold, { color: s.theme.background }]}>Spara profil</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>

      <SuccessModal
        visible={successModal.visible}
        config={successModal.config}
        onDismiss={() => (successModal.visible = false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    alignItems: 'center',
  },
  screen: {
    width: '100%',
    maxWidth: 800,
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    marginBottom: Spacing.one,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarMeta: {
    flex: 1,
    gap: 2,
  },
  section: {
    gap: Spacing.three,
    padding: Spacing.four,
    borderRadius: Spacing.four,
  },
  fieldGroup: {
    gap: Spacing.one,
  },
  input: {
    width: '100%',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.three,
    borderWidth: 1,
    fontSize: 15,
  },
  
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.five,
    borderRadius: Spacing.three,
    marginTop: Spacing.one,
    marginBottom: Spacing.four,
  },
});
