import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

export type UserProfile = {
  name: string;
  email: string;
  workingHours: string;
  bio: string;
};

type UserContextType = {
  profile: UserProfile;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  isLoading: boolean;
};

const STORAGE_KEY = '@booking_app_user_profile';

const defaultProfile: UserProfile = {
  name: '',
  email: '',
  workingHours: '9:00 AM – 5:00 PM',
  bio: '',
};

const UserContext = createContext<UserContextType>({
  profile: defaultProfile,
  updateProfile: async () => {},
  isLoading: true,
});

export function UserProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [isLoading, setIsLoading] = useState(true);

  // Load profile from storage on mount
  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setProfile(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function updateProfile(updates: Partial<UserProfile>) {
    try {
      const updated = { ...profile, ...updates };
      setProfile(updated);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to save profile:', error);
      throw error;
    }
  }

  return (
    <UserContext.Provider value={{ profile, updateProfile, isLoading }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);
