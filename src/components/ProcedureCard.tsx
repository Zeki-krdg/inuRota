import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CATEGORY_ICONS } from '@/constants/categories';
import { Radius, Spacing, ThemePalette } from '@/constants/theme';
import { pick, useI18n } from '@/i18n/I18nProvider';
import { TKey } from '@/i18n/translations';
import { useTheme } from '@/theme/ThemeProvider';
import { ProcedureListItem } from '@/types/Procedure';

interface ProcedureCardProps {
  procedure: ProcedureListItem;
  completedCount: number;
  onPress: () => void;
}

// Kart icinde router kullanilmaz; tiklama olayi prop olarak disaridan gelir.
export function ProcedureCard({ procedure, completedCount, onPress }: ProcedureCardProps) {
  const { lang, t, row, textAlign, isRTL } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const title = pick(lang, procedure.title_tr, procedure.title_en, procedure.title_ar);
  const description = pick(
    lang,
    procedure.description_tr,
    procedure.description_en,
    procedure.description_ar
  );
  const totalSteps = procedure.steps[0]?.count ?? 0;
  const clampedDone = Math.min(completedCount, totalSteps);
  const categoryKey = `cat_${procedure.category}` as TKey;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={[styles.topRow, { flexDirection: row }]}>
        <View style={[styles.badge, { flexDirection: row }]}>
          <Ionicons name={CATEGORY_ICONS[procedure.category]} size={14} color={colors.text} />
          <Text style={styles.badgeText}>{t(categoryKey)}</Text>
        </View>
        {procedure.estimated_time ? (
          <View style={[styles.timeTag, { flexDirection: row }]}>
            <Ionicons name="time-outline" size={13} color={colors.textMuted} />
            <Text style={styles.timeText}>{procedure.estimated_time}</Text>
          </View>
        ) : null}
      </View>

      <View style={[styles.bodyRow, { flexDirection: row }]}>
        <View style={styles.textBlock}>
          <Text style={[styles.title, { textAlign }]} numberOfLines={2}>
            {title}
          </Text>
          {description.length > 0 ? (
            <Text style={[styles.description, { textAlign }]} numberOfLines={2}>
              {description}
            </Text>
          ) : null}
        </View>
        <Ionicons
          name={isRTL ? 'chevron-back' : 'chevron-forward'}
          size={20}
          color={colors.primaryDark}
        />
      </View>

      <View style={[styles.footer, { flexDirection: row }]}>
        <Text style={styles.stepText}>{t('stepCount', { count: totalSteps })}</Text>
        {totalSteps > 0 && clampedDone > 0 ? (
          <View
            style={[
              styles.progressPill,
              clampedDone === totalSteps && styles.progressPillDone,
            ]}
          >
            <Text
              style={[
                styles.progressText,
                clampedDone === totalSteps && styles.progressTextDone,
              ]}
            >
              {t('progressShort', { done: clampedDone, total: totalSteps })}
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.white,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.lg,
      gap: Spacing.sm,
    },
    cardPressed: {
      backgroundColor: colors.surface,
    },
    topRow: {
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: Spacing.sm,
    },
    badge: {
      alignItems: 'center',
      gap: 5,
      backgroundColor: colors.primaryLight,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: Radius.pill,
    },
    badgeText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.text,
    },
    timeTag: {
      alignItems: 'center',
      gap: 4,
    },
    timeText: {
      fontSize: 12,
      color: colors.textMuted,
    },
    bodyRow: {
      alignItems: 'center',
      gap: Spacing.sm,
    },
    textBlock: {
      flex: 1,
      gap: 4,
    },
    title: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    description: {
      fontSize: 13,
      color: colors.textMuted,
      lineHeight: 19,
    },
    footer: {
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: Spacing.xs,
      borderTopWidth: 1,
      borderTopColor: colors.surface,
    },
    stepText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textMuted,
    },
    progressPill: {
      backgroundColor: colors.primaryLight,
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: Radius.pill,
    },
    progressPillDone: {
      backgroundColor: colors.successLight,
    },
    progressText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.text,
    },
    progressTextDone: {
      color: colors.success,
    },
  });
