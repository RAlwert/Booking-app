import { FontAwesome6 } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';

type FA6IconName = React.ComponentProps<typeof FontAwesome6>['name'];

function tabIcon(name: FA6IconName) {
  return ({ color, size }: { color: any; size: number }) => (
    <FontAwesome6 name={name} size={size} color={color} />
  );
}

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  const screenOptions = {
    headerShown: false,
    tabBarActiveTintColor: colors.text,
    tabBarInactiveTintColor: colors.textSecondary,
    tabBarStyle: {
      backgroundColor: colors.backgroundElement,
      borderTopColor: colors.backgroundSelected,
    },
  };

  return (
    <Tabs screenOptions={screenOptions}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Bokningar', tabBarIcon: tabIcon('house') }}
      />
      <Tabs.Screen
        name="upcoming"
        options={{ title: 'Kommande', tabBarIcon: tabIcon('calendar') }}
      />
      <Tabs.Screen
        name="history"
        options={{ title: 'Historik', tabBarIcon: tabIcon('clock-rotate-left') }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profil', tabBarIcon: tabIcon('user') }}
      />
    </Tabs>
  );
}
