import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { INTERNATIONAL_OFFICE_COORDS, resolveUnitPhone } from '@/constants/inonuFaculties';
import { Radius, Spacing, ThemePalette } from '@/constants/theme';
import { pick, useI18n } from '@/i18n/I18nProvider';
import { callPhone, openDirections, openOnMap } from '@/lib/geo';
import { useTheme } from '@/theme/ThemeProvider';
import { StepWithUnit } from '@/types/Step';
import { Unit } from '@/types/Unit';

import { AppButton } from './AppButton';
import { OfficeStatusBadge } from './OfficeStatusBadge';

interface StepItemProps {
  step: StepWithUnit;
  completed: boolean;
  isNext: boolean;
  myFaculty?: Unit | null;
  onToggle: () => void;
  onSelectFaculty?: () => void;
}

export function StepItem({
  step,
  completed,
  isNext,
  myFaculty = null,
  onToggle,
  onSelectFaculty,
}: StepItemProps) {
  const { lang, t, row, textAlign } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const title = pick(lang, step.title_tr, step.title_en, step.title_ar);
  const documents = pick(lang, step.documents_tr, step.documents_en, step.documents_ar);
  const rawUnit = step.units;
  const isFacultyPlaceholder = rawUnit !== null && rawUnit.id === 4;

  const effectiveUnit = isFacultyPlaceholder && myFaculty ? myFaculty : rawUnit;
  const effectiveName = effectiveUnit
    ? pick(lang, effectiveUnit.name_tr, effectiveUnit.name_en, effectiveUnit.name_ar)
    : null;
  const phone = effectiveUnit ? resolveUnitPhone(effectiveUnit) : null;

  const combinedStepText = [
    step.title_tr,
    step.title_en ?? '',
    step.title_ar ?? '',
    step.documents_tr ?? '',
    step.documents_en ?? '',
    step.documents_ar ?? '',
  ].join(' ');
  const mentionsEdevlet =
    /e[\s-]?devlet/i.test(combinedStepText) &&
    !/e[\s-]?devlet\s*gerekmez|no\s+e[\s-]?devlet|لا\s*يتطلب/i.test(combinedStepText);

  return (
    <View
      style={[
        styles.card,
        isNext && !completed && styles.cardNext,
        completed && styles.cardCompleted,
      ]}
    >
      <View style={[styles.headerRow, { flexDirection: row }]}>
        <View style={[styles.orderCircle, completed && styles.orderCircleDone]}>
          {completed ? (
            <Ionicons name="checkmark" size={16} color={colors.white} />
          ) : (
            <Text style={styles.orderText}>{step.step_order}</Text>
          )}
        </View>

        <View style={styles.titleWrap}>
          {isNext && !completed ? (
            <Text style={[styles.nextTag, { textAlign }]}>{t('nextStep')}</Text>
          ) : null}
          <Text
            style={[
              styles.title,
              { textAlign },
              completed && styles.titleCompleted,
            ]}
          >
            {title}
          </Text>
        </View>
      </View>

      {documents.length > 0 ? (
        <View style={styles.infoBox}>
          <Text style={[styles.infoLabel, { textAlign }]}>{t('documents')}</Text>
          <Text style={[styles.infoValue, { textAlign }]}>{documents}</Text>
        </View>
      ) : null}

      {mentionsEdevlet ? (
        <View style={styles.altBox}>
          <View style={[styles.altHeader, { flexDirection: row }]}>
            <Ionicons name="globe-outline" size={16} color={colors.primaryDark} />
            <Text style={[styles.altTitle, { textAlign }]}>{t('noEdevletTitle')}</Text>
          </View>
          <Text style={[styles.altBody, { textAlign }]}>{t('noEdevletBody')}</Text>
          <View style={[styles.mapButtons, { flexDirection: row }]}>
            <AppButton
              title={t('internationalOfficeBtn')}
              icon="navigate-outline"
              variant="secondary"
              compact
              onPress={() => openDirections(INTERNATIONAL_OFFICE_COORDS)}
              style={styles.flexBtn}
            />
            {onSelectFaculty ? (
              <AppButton
                title={t('selectFaculty')}
                icon="school-outline"
                variant="ghost"
                compact
                onPress={onSelectFaculty}
                style={styles.flexBtn}
              />
            ) : null}
          </View>
        </View>
      ) : null}

      {effectiveUnit && effectiveName ? (
        <View style={styles.unitBox}>
          <View style={[styles.unitTop, { flexDirection: row }]}>
            <View style={[styles.unitTitleRow, { flexDirection: row }]}>
              <Ionicons
                name={isFacultyPlaceholder ? 'school-outline' : 'business-outline'}
                size={16}
                color={colors.primaryDark}
              />
              <Text style={[styles.unitName, { textAlign }]}>
                {isFacultyPlaceholder && myFaculty
                  ? `${effectiveName} (${t('studentOfficeTag')})`
                  : effectiveName}
              </Text>
            </View>
            <OfficeStatusBadge
              opensAt={effectiveUnit.opens_at}
              closesAt={effectiveUnit.closes_at}
            />
          </View>

          <Text style={[styles.unitMeta, { textAlign }]}>
            {effectiveUnit.building}
            {effectiveUnit.floor ? ` • ${t('floor')}: ${effectiveUnit.floor}` : ''}
          </Text>
          <Text style={[styles.unitMeta, { textAlign }]}>
            {t('hours')}: {effectiveUnit.opens_at} - {effectiveUnit.closes_at}
          </Text>

          {isFacultyPlaceholder && !myFaculty && onSelectFaculty ? (
            <AppButton
              title={`${t('facultiesTitle')} — ${t('selectFaculty')}`}
              icon="school-outline"
              variant="primary"
              compact
              onPress={onSelectFaculty}
              style={styles.mapButtons}
            />
          ) : (
            <View style={styles.unitActionsStack}>
              <View style={[styles.mapButtons, { flexDirection: row }]}>
                <AppButton
                  title={t('directions')}
                  icon="navigate-outline"
                  variant="primary"
                  compact
                  onPress={() =>
                    openDirections({
                      latitude: effectiveUnit.latitude,
                      longitude: effectiveUnit.longitude,
                    })
                  }
                  style={styles.flexBtn}
                />
                <AppButton
                  title={t('showOnMap')}
                  icon="map-outline"
                  variant="secondary"
                  compact
                  onPress={() =>
                    openOnMap({
                      latitude: effectiveUnit.latitude,
                      longitude: effectiveUnit.longitude,
                    })
                  }
                  style={styles.flexBtn}
                />
                {phone ? (
                  <AppButton
                    title={t('callOffice')}
                    icon="call-outline"
                    variant="ghost"
                    compact
                    onPress={() => callPhone(phone)}
                  />
                ) : null}
              </View>

              {isFacultyPlaceholder && myFaculty && onSelectFaculty ? (
                <AppButton
                  title={t('changeFaculty')}
                  icon="swap-horizontal-outline"
                  variant="ghost"
                  compact
                  onPress={onSelectFaculty}
                />
              ) : null}
            </View>
          )}
        </View>
      ) : (
        <View style={[styles.onlineRow, { flexDirection: row }]}>
          <Ionicons name="globe-outline" size={15} color={colors.textMuted} />
          <Text style={styles.onlineText}>{t('online')}</Text>
        </View>
      )}

      <Pressable
        onPress={onToggle}
        style={[
          styles.checkButton,
          { flexDirection: row },
          completed && styles.checkButtonDone,
        ]}
      >
        <Ionicons
          name={completed ? 'checkbox' : 'square-outline'}
          size={20}
          color={completed ? colors.success : colors.text}
        />
        <Text style={[styles.checkLabel, completed && styles.checkLabelDone]}>
          {completed ? t('completed') : t('markDone')}
        </Text>
      </Pressable>
    </View>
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
      gap: Spacing.md,
    },
    cardNext: {
      borderColor: colors.primaryDark,
      borderWidth: 2,
      backgroundColor: colors.surface,
    },
    cardCompleted: {
      opacity: 0.78,
      backgroundColor: colors.surface,
    },
    headerRow: {
      alignItems: 'flex-start',
      gap: Spacing.md,
    },
    orderCircle: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    orderCircleDone: {
      backgroundColor: colors.success,
    },
    orderText: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.primaryContrast,
    },
    titleWrap: {
      flex: 1,
      gap: 2,
    },
    nextTag: {
      fontSize: 11,
      fontWeight: '800',
      color: colors.primaryDark,
      textTransform: 'uppercase',
    },
    title: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.text,
      lineHeight: 22,
    },
    titleCompleted: {
      textDecorationLine: 'line-through',
      color: colors.textMuted,
    },
    infoBox: {
      backgroundColor: colors.primaryLight,
      borderRadius: Radius.sm,
      padding: Spacing.md,
      gap: 4,
    },
    infoLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.text,
    },
    infoValue: {
      fontSize: 13,
      color: colors.text,
      lineHeight: 19,
    },
    altBox: {
      backgroundColor: colors.surface,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: colors.primaryDark,
      padding: Spacing.md,
      gap: Spacing.xs,
    },
    altHeader: {
      alignItems: 'center',
      gap: 6,
    },
    altTitle: {
      flex: 1,
      fontSize: 13,
      fontWeight: '800',
      color: colors.text,
    },
    altBody: {
      fontSize: 12,
      color: colors.textMuted,
      lineHeight: 18,
    },
    unitBox: {
      backgroundColor: colors.white,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.md,
      gap: Spacing.xs,
    },
    unitTop: {
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: Spacing.sm,
    },
    unitTitleRow: {
      flex: 1,
      alignItems: 'center',
      gap: 6,
    },
    unitName: {
      flex: 1,
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
    },
    unitMeta: {
      fontSize: 13,
      color: colors.textMuted,
    },
    unitActionsStack: {
      gap: Spacing.sm,
    },
    mapButtons: {
      gap: Spacing.sm,
      marginTop: Spacing.sm,
    },
    flexBtn: {
      flex: 1,
    },
    onlineRow: {
      alignItems: 'center',
      gap: 6,
    },
    onlineText: {
      fontSize: 13,
      color: colors.textMuted,
    },
    checkButton: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: Spacing.sm,
      paddingVertical: 10,
      borderRadius: Radius.md,
      backgroundColor: colors.primaryLight,
      borderWidth: 1,
      borderColor: colors.border,
    },
    checkButtonDone: {
      backgroundColor: colors.successLight,
      borderColor: colors.success,
    },
    checkLabel: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
    },
    checkLabelDone: {
      color: colors.success,
    },
  });
