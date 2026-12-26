import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Radius, Spacing, ThemePalette } from '@/constants/theme';
import { useI18n } from '@/i18n/I18nProvider';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useTheme } from '@/theme/ThemeProvider';

import { AppButton } from './AppButton';
import { LanguageSwitcher } from './LanguageSwitcher';

export function AuthScreen() {
  const { t, textAlign } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const toggleMode = () => {
    setMode((prev) => (prev === 'login' ? 'register' : 'login'));
    setError(null);
    setInfo(null);
    setPasswordConfirm('');
  };

  const handleSubmit = async () => {
    setError(null);
    setInfo(null);

    if (!isSupabaseConfigured) {
      setError(t('notConfigured'));
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setError(t('emailInvalid'));
      return;
    }

    if (password.length < 6) {
      setError(t('passwordShort'));
      return;
    }

    if (mode === 'register' && password !== passwordConfirm) {
      setError(t('passwordMismatch'));
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (authError) {
          const msg = authError.message.toLowerCase();
          if (msg.includes('network') || msg.includes('fetch')) {
            setError(t('networkError'));
          } else if (msg.includes('email not confirmed')) {
            setError(t('verifyEmail'));
          } else if (msg.includes('invalid login') || msg.includes('invalid credentials')) {
            setError(t('loginFailed'));
          } else {
            setError(`${t('loginFailed')} (${authError.message})`);
          }
        }
      } else {
        const { data, error: authError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        });
        if (authError) {
          const msg = authError.message.toLowerCase();
          if (msg.includes('already registered') || msg.includes('already exists')) {
            setError(t('alreadyRegistered'));
          } else if (msg.includes('network') || msg.includes('fetch')) {
            setError(t('networkError'));
          } else {
            setError(`${t('registerFailed')} (${authError.message})`);
          }
        } else if (data.session === null) {
          setInfo(t('verifyEmail'));
          setMode('login');
          setPassword('');
          setPasswordConfirm('');
        }
      }
    } catch (err) {
      const detail = err instanceof Error ? err.message : '';
      setError(detail ? `${t('networkError')} (${detail})` : t('networkError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.brandHeader}>
            <Image
              source={require('../../assets/images/icon.png')}
              style={styles.logoImage}
              contentFit="cover"
            />
            <Text style={styles.appName}>{t('appName')}</Text>
            <Text style={styles.tagline}>{t('tagline')}</Text>
          </View>

          <LanguageSwitcher />

          {!isSupabaseConfigured ? (
            <View style={styles.warningBox}>
              <Text style={[styles.warningText, { textAlign }]}>{t('notConfigured')}</Text>
            </View>
          ) : null}

          <View style={styles.card}>
            <Text style={[styles.cardTitle, { textAlign }]}>
              {mode === 'login' ? t('login') : t('register')}
            </Text>

            <View style={styles.field}>
              <Text style={[styles.label, { textAlign }]}>{t('email')}</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder={t('emailPlaceholder')}
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                textContentType="emailAddress"
                editable={!loading}
                style={[styles.input, { textAlign }]}
              />
              <Text style={[styles.fieldHint, { textAlign }]}>{t('emailHint')}</Text>
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { textAlign }]}>{t('password')}</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••"
                placeholderTextColor={colors.textMuted}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="password"
                editable={!loading}
                style={[styles.input, { textAlign }]}
              />
            </View>

            {mode === 'register' ? (
              <View style={styles.field}>
                <Text style={[styles.label, { textAlign }]}>{t('passwordConfirm')}</Text>
                <TextInput
                  value={passwordConfirm}
                  onChangeText={setPasswordConfirm}
                  placeholder="••••••"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                  style={[styles.input, { textAlign }]}
                />
              </View>
            ) : null}

            {error ? (
              <View style={styles.errorBox}>
                <Text style={[styles.errorText, { textAlign }]}>{error}</Text>
              </View>
            ) : null}

            {info ? (
              <View style={styles.infoBox}>
                <Text style={[styles.infoText, { textAlign }]}>{info}</Text>
              </View>
            ) : null}

            <AppButton
              title={mode === 'login' ? t('login') : t('register')}
              icon={mode === 'login' ? 'log-in-outline' : 'person-add-outline'}
              loading={loading}
              disabled={loading}
              onPress={handleSubmit}
            />

            <Pressable onPress={toggleMode} disabled={loading} style={styles.switchBtn}>
              <Text style={styles.switchText}>
                {mode === 'login' ? t('noAccount') : t('haveAccount')}
              </Text>
            </Pressable>
          </View>

          <Text style={styles.disclaimer}>{t('disclaimer')}</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: colors.surface,
    },
    flex: {
      flex: 1,
    },
    scroll: {
      flexGrow: 1,
      padding: Spacing.xl,
      justifyContent: 'center',
      gap: Spacing.lg,
    },
    brandHeader: {
      alignItems: 'center',
      gap: Spacing.xs,
    },
    logoImage: {
      width: 84,
      height: 84,
      borderRadius: 22,
      borderWidth: 2,
      borderColor: colors.primaryDark,
      marginBottom: Spacing.xs,
    },
    appName: {
      fontSize: 28,
      fontWeight: '800',
      color: colors.text,
    },
    tagline: {
      fontSize: 15,
      color: colors.textMuted,
      textAlign: 'center',
    },
    warningBox: {
      backgroundColor: colors.dangerLight,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: colors.danger,
      padding: Spacing.md,
    },
    warningText: {
      fontSize: 13,
      color: colors.danger,
      fontWeight: '600',
      lineHeight: 19,
    },
    card: {
      backgroundColor: colors.white,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.xl,
      gap: Spacing.md,
    },
    cardTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,
    },
    field: {
      gap: 6,
    },
    label: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.text,
    },
    fieldHint: {
      fontSize: 11,
      color: colors.textMuted,
    },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: Radius.md,
      backgroundColor: colors.surface,
      paddingHorizontal: Spacing.md,
      paddingVertical: 11,
      fontSize: 15,
      color: colors.text,
    },
    errorBox: {
      backgroundColor: colors.dangerLight,
      borderRadius: Radius.sm,
      padding: Spacing.md,
    },
    errorText: {
      fontSize: 13,
      color: colors.danger,
      fontWeight: '600',
    },
    infoBox: {
      backgroundColor: colors.successLight,
      borderRadius: Radius.sm,
      padding: Spacing.md,
    },
    infoText: {
      fontSize: 13,
      color: colors.success,
      fontWeight: '600',
    },
    switchBtn: {
      alignItems: 'center',
      paddingVertical: Spacing.xs,
    },
    switchText: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.primaryDark,
    },
    disclaimer: {
      fontSize: 12,
      color: colors.textMuted,
      textAlign: 'center',
      lineHeight: 18,
    },
  });
