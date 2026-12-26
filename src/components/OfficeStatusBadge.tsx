import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Radius, ThemePalette } from '@/constants/theme';
import { useI18n } from '@/i18n/I18nProvider';
import { getLunchRange, getOfficeStatus } from '@/lib/geo';
import { useTheme } from '@/theme/ThemeProvider';

interface OfficeStatusBadgeProps {
  opensAt: string;
  closesAt: string;
}

export function OfficeStatusBadge({ opensAt, closesAt }: OfficeStatusBadgeProps) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const status = getOfficeStatus(opensAt, closesAt);
  const lunchRange = getLunchRange(opensAt, closesAt);

  const label =
    status === 'open'
      ? t('openNow')
      : status === 'lunch'
        ? t('lunchBreak', { range: lunchRange })
        : t('closedNow');

  return (
    <View
      style={[
        styles.badge,
        status === 'open' && styles.open,
        status === 'lunch' && styles.lunch,
        status === 'closed' && styles.closed,
      ]}
    >
      <Text
        style={[
          styles.text,
          status === 'open' && styles.openText,
          status === 'lunch' && styles.lunchText,
          status === 'closed' && styles.closedText,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    badge: {
      paddingHorizontal: 9,
      paddingVertical: 3,
      borderRadius: Radius.pill,
    },
    open: {
      backgroundColor: colors.successLight,
    },
    lunch: {
      backgroundColor: colors.primaryLight,
      borderWidth: 1,
      borderColor: colors.primaryDark,
    },
    closed: {
      backgroundColor: colors.dangerLight,
    },
    text: {
      fontSize: 11,
      fontWeight: '700',
    },
    openText: {
      color: colors.success,
    },
    lunchText: {
      color: colors.text,
    },
    closedText: {
      color: colors.danger,
    },
  });
