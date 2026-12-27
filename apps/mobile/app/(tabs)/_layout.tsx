import { Tabs } from 'expo-router';
import { designTokens } from '@campus/ui';

export default function MobileTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: designTokens.colors.accent,
        tabBarInactiveTintColor: designTokens.colors.secondary,
        headerStyle: { backgroundColor: designTokens.colors.surface },
        headerTintColor: designTokens.colors.primary,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="browse" options={{ title: 'Browse' }} />
      <Tabs.Screen name="report" options={{ title: 'Report' }} />
      <Tabs.Screen name="claims" options={{ title: 'Claims' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
