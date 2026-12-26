import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthScreen } from '@/components/AuthScreen';
import { LoadingView } from '@/components/StateView';
import { I18nProvider, useI18n } from '@/i18n/I18nProvider';
import { AuthProvider, useAuth } from '@/lib/auth';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { ready: i18nReady, t } = useI18n();
  const { ready: themeReady, colors } = useTheme();
  const { session, loading } = useAuth();

  const ready = i18nReady && themeReady;

  useEffect(() => {
    if (ready && !loading) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [ready, loading]);

  if (!ready || loading) {
    return (
      <>
        <StatusBar style="dark" />
        <LoadingView />
      </>
    );
  }

  if (session === null) {
    return (
      <>
        <StatusBar style="dark" />
        <AuthScreen />
      </>
    );
  }

  return (
    <>
      <StatusBar style={colors.statusBarStyle} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.primaryContrast,
          headerTitleStyle: { fontWeight: '700', color: colors.primaryContrast },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="procedure/[id]" options={{ title: t('procedureDetail') }} />
        <Stack.Screen name="faculties" options={{ title: t('facultiesTitle') }} />
        <Stack.Screen name="report-form" options={{ title: t('newReport') }} />
        <Stack.Screen name="admin/index" options={{ title: t('adminPanel') }} />
        <Stack.Screen name="admin/procedure-form" options={{ title: t('newProcedure') }} />
        <Stack.Screen name="admin/steps/[procedureId]" options={{ title: t('manageSteps') }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider>
            <RootNavigator />
          </AuthProvider>
        </I18nProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
