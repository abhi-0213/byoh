import { TabBar } from '@/components/TabBar';
import { Tabs } from 'expo-router';

/**
 * Nav mirrors byoh-web AppShell:
 * Home · AI Companion · Projects · Inspiration · Categories · Nearby Vendors · Profile
 * Mobile bottom bar shows first 5 (same as web MobileBottomNav).
 */
export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...(props as React.ComponentProps<typeof TabBar>)} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="companion" options={{ title: 'AI Companion' }} />
      <Tabs.Screen name="projects" options={{ title: 'Projects' }} />
      <Tabs.Screen name="inspiration" options={{ title: 'Inspiration' }} />
      <Tabs.Screen name="categories" options={{ title: 'Categories' }} />
      <Tabs.Screen name="vendors" options={{ title: 'Nearby Vendors' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
