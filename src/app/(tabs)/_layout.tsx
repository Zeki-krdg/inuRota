import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';

import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';

export default function TabsLayout() {
  const { t } = useI18n();
  const { colors, isInonuTheme } = useTheme();
  const activeTabTint = isInonuTheme ? colors.primary : colors.text;

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.primaryContrast,
        headerTitleStyle: { fontWeight: '800', color: colors.primaryContrast },
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: activeTabTint,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarActiveBackgroundColor: colors.primaryLight,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabHome'),
          headerTitle: t('appName'),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={size}
              color={typeof color === 'string' ? color : activeTabTint}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="nearby"
        options={{
          title: t('tabNearby'),
          headerTitle: t('nearbyTitle'),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'location' : 'location-outline'}
              size={size}
              color={typeof color === 'string' ? color : activeTabTint}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="reports"
        options={{
          title: t('tabReports'),
          headerTitle: t('reportsTitle'),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'flag' : 'flag-outline'}
              size={size}
              color={typeof color === 'string' ? color : activeTabTint}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('tabSettings'),
          headerTitle: t('settingsTitle'),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'settings' : 'settings-outline'}
              size={size}
              color={typeof color === 'string' ? color : activeTabTint}
            />
          ),
        }}
      />
    </Tabs>
  );
}
