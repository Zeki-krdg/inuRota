import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { IconName } from '@/constants/categories';
import { Radius, Spacing, ThemePalette } from '@/constants/theme';
import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';

import { AppButton } from './AppButton';

export function LoadingView({ message }: { message?: string }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primaryDark} />
      <Text style={styles.mutedText}>{message ?? t('loading')}</Text>
    </View>
  );
}

interface ErrorViewProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorView({ message, onRetry }: ErrorViewProps) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.center}>
      <View style={[styles.iconCircle, { backgroundColor: colors.dangerLight }]}>
        <Ionicons name="alert-circle-outline" size={32} color={colors.danger} />
      </View>
      <Text style={styles.errorText}>{message ?? t('loadError')}</Text>
      {onRetry ? <AppButton title={t('retry')} icon="refresh-outline" onPress={onRetry} /> : null}
    </View>
  );
}

interface EmptyViewProps {
  icon?: IconName;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyView({ icon = 'folder-open-outline', message, actionLabel, onAction }: EmptyViewProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.emptyCard}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={30} color={colors.primaryDark} />
      </View>
      <Text style={styles.mutedText}>{message}</Text>
      {actionLabel && onAction ? (
        <AppButton title={actionLabel} variant="secondary" compact onPress={onAction} />
      ) : null}
    </View>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: Spacing.xl,
      gap: Spacing.md,
      backgroundColor: colors.background,
    },
    emptyCard: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: Spacing.xl,
      gap: Spacing.md,
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      marginTop: Spacing.md,
    },
    iconCircle: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: colors.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    mutedText: {
      fontSize: 15,
      color: colors.textMuted,
      textAlign: 'center',
      lineHeight: 22,
    },
    errorText: {
      fontSize: 15,
      color: colors.danger,
      textAlign: 'center',
      lineHeight: 22,
      fontWeight: '600',
    },
  });
