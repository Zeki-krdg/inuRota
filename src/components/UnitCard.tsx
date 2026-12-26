import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { resolveUnitPhone } from '@/constants/inonuFaculties';
import { Radius, Spacing, ThemePalette } from '@/constants/theme';
import { pick, useI18n } from '@/i18n/I18nProvider';
import { callPhone, formatDistance, openDirections, openOnMap } from '@/lib/geo';
import { useTheme } from '@/theme/ThemeProvider';
import { Coords } from '@/types/Report';
import { Unit } from '@/types/Unit';

import { AppButton } from './AppButton';
import { OfficeStatusBadge } from './OfficeStatusBadge';

interface UnitCardProps {
  unit: Unit;
  distance: number | null;
  userCoords: Coords | null;
}

export function UnitCard({ unit, distance, userCoords }: UnitCardProps) {
  const { lang, t, row, textAlign } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const name = pick(lang, unit.name_tr, unit.name_en, unit.name_ar);
  const phone = resolveUnitPhone(unit);
  const destination: Coords = { latitude: unit.latitude, longitude: unit.longitude };

  return (
    <View style={styles.card}>
      <View style={[styles.topRow, { flexDirection: row }]}>
        <View style={[styles.titleRow, { flexDirection: row }]}>
          <View style={styles.iconBox}>
            <Ionicons name="business-outline" size={20} color={colors.text} />
          </View>
          <View style={styles.titleBlock}>
            <Text style={[styles.name, { textAlign }]}>{name}</Text>
            <Text style={[styles.building, { textAlign }]}>
              {unit.building}
              {unit.floor ? ` • ${t('floor')}: ${unit.floor}` : ''}
            </Text>
          </View>
        </View>

        {distance !== null ? (
          <View style={styles.distanceBadge}>
            <Text style={styles.distanceText}>{formatDistance(distance)}</Text>
          </View>
        ) : null}
      </View>

      <View style={[styles.metaRow, { flexDirection: row }]}>
        <Text style={styles.hours}>
          {t('hours')}: {unit.opens_at} - {unit.closes_at}
        </Text>
        <OfficeStatusBadge opensAt={unit.opens_at} closesAt={unit.closes_at} />
      </View>

      <View style={[styles.actions, { flexDirection: row }]}>
        <AppButton
          title={t('directions')}
          icon="navigate-outline"
          compact
          onPress={() => openDirections(destination, userCoords)}
          style={styles.flexBtn}
        />
        <AppButton
          title={t('showOnMap')}
          icon="map-outline"
          variant="secondary"
          compact
          onPress={() => openOnMap(destination)}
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
    topRow: {
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: Spacing.sm,
    },
    titleRow: {
      flex: 1,
      alignItems: 'center',
      gap: Spacing.md,
    },
    iconBox: {
      width: 40,
      height: 40,
      borderRadius: Radius.md,
      backgroundColor: colors.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    titleBlock: {
      flex: 1,
      gap: 2,
    },
    name: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    building: {
      fontSize: 13,
      color: colors.textMuted,
    },
    distanceBadge: {
      backgroundColor: colors.primary,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: Radius.pill,
    },
    distanceText: {
      fontSize: 12,
      fontWeight: '800',
      color: colors.primaryContrast,
    },
    metaRow: {
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: Spacing.sm,
    },
    hours: {
      fontSize: 13,
      color: colors.textMuted,
    },
    actions: {
      gap: Spacing.sm,
    },
    flexBtn: {
      flex: 1,
    },
  });
