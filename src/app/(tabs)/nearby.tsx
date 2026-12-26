import Ionicons from '@expo/vector-icons/Ionicons';
import * as Location from 'expo-location';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { EmptyView, ErrorView, LoadingView } from '@/components/StateView';
import { UnitCard } from '@/components/UnitCard';
import { findFacultyById, INONU_FACULTIES } from '@/constants/inonuFaculties';
import { Radius, Spacing, ThemePalette } from '@/constants/theme';
import { pick, useI18n } from '@/i18n/I18nProvider';
import { distanceMeters } from '@/lib/geo';
import { loadMyFacultyId } from '@/lib/myFaculty';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useTheme } from '@/theme/ThemeProvider';
import { Coords } from '@/types/Report';
import { Unit } from '@/types/Unit';

type LocationStatus = 'idle' | 'loading' | 'success' | 'denied' | 'error';

export default function NearbyScreen() {
  const router = useRouter();
  const { lang, t, row, textAlign, isRTL } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [units, setUnits] = useState<Unit[]>([]);
  const [myFacultyId, setMyFacultyId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [locStatus, setLocStatus] = useState<LocationStatus>('idle');
  const [userCoords, setUserCoords] = useState<Coords | null>(null);

  const fetchUnits = useCallback(async (isRefresh = false) => {
    if (!isSupabaseConfigured) {
      setError(t('notConfigured'));
      setLoading(false);
      setRefreshing(false);
      return;
    }

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('units')
        .select('*')
        .order('name_tr', { ascending: true });

      if (fetchError) {
        setError(`${t('loadError')} (${fetchError.message})`);
      } else {
        setUnits((data ?? []) as Unit[]);
      }
    } catch (err) {
      const detail = err instanceof Error ? err.message : '';
      setError(detail ? `${t('loadError')} (${detail})` : t('loadError'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);

  useEffect(() => {
    fetchUnits(false);
  }, [fetchUnits]);

  useFocusEffect(
    useCallback(() => {
      loadMyFacultyId()
        .then(setMyFacultyId)
        .catch(() => {});
    }, [])
  );

  const handleGetLocation = async () => {
    setLocStatus('loading');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocStatus('denied');
        return;
      }

      const enabled = await Location.hasServicesEnabledAsync();
      if (!enabled) {
        setLocStatus('error');
        return;
      }

      const position = await Location.getCurrentPositionAsync({});
      setUserCoords({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      setLocStatus('success');
    } catch {
      setLocStatus('error');
    }
  };

  const facultyCount = useMemo(() => {
    const dbCount = units.filter((u) => u.is_faculty === true).length;
    return dbCount > 0 ? dbCount : INONU_FACULTIES.length;
  }, [units]);

  const myFaculty = useMemo(
    () => findFacultyById(myFacultyId, units),
    [myFacultyId, units]
  );

  const sortedUnits = useMemo(() => {
    const campusUnits = units.filter((u) => u.is_faculty !== true && u.id !== 4);
    const withDistance = campusUnits.map((unit) => ({
      unit,
      distance: userCoords
        ? distanceMeters(userCoords, { latitude: unit.latitude, longitude: unit.longitude })
        : null,
    }));

    if (userCoords !== null) {
      withDistance.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
    }
    return withDistance;
  }, [units, userCoords]);

  const openFaculties = () => {
    if (userCoords) {
      router.push({
        pathname: '/faculties',
        params: {
          lat: String(userCoords.latitude),
          lng: String(userCoords.longitude),
        },
      });
    } else {
      router.push('/faculties');
    }
  };

  if (loading && units.length === 0) {
    return <LoadingView />;
  }

  if (error && units.length === 0) {
    return <ErrorView message={error} onRetry={() => fetchUnits(false)} />;
  }

  return (
    <FlatList
      data={sortedUnits}
      keyExtractor={(item) => String(item.unit.id)}
      contentContainerStyle={styles.listContent}
      refreshing={refreshing}
      onRefresh={() => fetchUnits(true)}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListHeaderComponent={
        <View style={styles.headerStack}>
          <View style={styles.locationCard}>
            <View style={[styles.cardHeader, { flexDirection: row }]}>
              <Ionicons name="locate-outline" size={20} color={colors.primaryDark} />
              <Text style={[styles.cardTitle, { textAlign }]}>{t('tabNearby')}</Text>
            </View>
            <Text style={[styles.hint, { textAlign }]}>{t('nearbyHint')}</Text>

            <AppButton
              title={
                locStatus === 'loading'
                  ? t('gettingLocation')
                  : userCoords
                    ? t('refreshLocation')
                    : t('getLocation')
              }
              icon="navigate-circle-outline"
              loading={locStatus === 'loading'}
              disabled={locStatus === 'loading'}
              onPress={handleGetLocation}
            />

            {locStatus === 'success' && userCoords ? (
              <View style={[styles.coordsPill, { flexDirection: row }]}>
                <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                <Text style={styles.coordsText}>
                  {t('yourLocation')}: {userCoords.latitude.toFixed(6)}, {userCoords.longitude.toFixed(6)}
                </Text>
              </View>
            ) : null}

            {locStatus === 'denied' ? (
              <View style={styles.deniedBox}>
                <Text style={[styles.deniedTitle, { textAlign }]}>{t('locationDenied')}</Text>
                <Text style={[styles.deniedHint, { textAlign }]}>{t('locationDeniedHint')}</Text>
                <View style={[styles.actionRow, { flexDirection: row }]}>
                  <AppButton
                    title={t('askAgain')}
                    variant="secondary"
                    compact
                    onPress={handleGetLocation}
                    style={styles.flexBtn}
                  />
                  <AppButton
                    title={t('openSettings')}
                    icon="settings-outline"
                    variant="secondary"
                    compact
                    onPress={() => Linking.openSettings()}
                    style={styles.flexBtn}
                  />
                </View>
              </View>
            ) : null}

            {locStatus === 'error' ? (
              <View style={styles.errorBox}>
                <Text style={[styles.errorText, { textAlign }]}>{t('locationError')}</Text>
                <AppButton title={t('retry')} variant="secondary" compact onPress={handleGetLocation} />
              </View>
            ) : null}
          </View>

          <Pressable
            onPress={openFaculties}
            style={({ pressed }) => [
              styles.facultyBanner,
              { flexDirection: row },
              pressed && styles.facultyBannerPressed,
            ]}
          >
            <View style={styles.facultyIcon}>
              <Ionicons name="school" size={22} color={colors.text} />
            </View>
            <View style={styles.facultyTextWrap}>
              <Text style={[styles.facultyTitle, { textAlign }]}>{t('facultiesTitle')}</Text>
              <Text style={[styles.facultySub, { textAlign }]}>
                {myFaculty
                  ? `${t('myFaculty')}: ${pick(lang, myFaculty.name_tr, myFaculty.name_en, myFaculty.name_ar)}`
                  : t('facultiesCount', { count: facultyCount })}
              </Text>
            </View>
            <Ionicons
              name={isRTL ? 'chevron-back' : 'chevron-forward'}
              size={22}
              color={colors.primaryContrast}
            />
          </Pressable>
        </View>
      }
      ListEmptyComponent={<EmptyView icon="business-outline" message={t('noUnits')} />}
      renderItem={({ item }) => (
        <UnitCard
          unit={item.unit}
          distance={item.distance}
          userCoords={userCoords}
        />
      )}
    />
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    listContent: {
      padding: Spacing.lg,
      paddingBottom: Spacing.xl,
      backgroundColor: colors.background,
    },
    headerStack: {
      gap: Spacing.md,
      marginBottom: Spacing.lg,
    },
    locationCard: {
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.lg,
      gap: Spacing.md,
    },
    facultyBanner: {
      alignItems: 'center',
      gap: Spacing.md,
      backgroundColor: colors.primary,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.primaryDark,
      padding: Spacing.lg,
    },
    facultyBannerPressed: {
      opacity: 0.85,
    },
    facultyIcon: {
      width: 44,
      height: 44,
      borderRadius: Radius.md,
      backgroundColor: colors.white,
      alignItems: 'center',
      justifyContent: 'center',
    },
    facultyTextWrap: {
      flex: 1,
      gap: 2,
    },
    facultyTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: colors.primaryContrast,
    },
    facultySub: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.primaryContrast,
      opacity: 0.88,
    },
    cardHeader: {
      alignItems: 'center',
      gap: Spacing.sm,
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: colors.text,
    },
    hint: {
      fontSize: 13,
      color: colors.textMuted,
      lineHeight: 19,
    },
    coordsPill: {
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.successLight,
      borderRadius: Radius.sm,
      padding: Spacing.sm,
    },
    coordsText: {
      flex: 1,
      fontSize: 12,
      fontWeight: '700',
      color: colors.success,
      fontVariant: ['tabular-nums'],
    },
    deniedBox: {
      backgroundColor: colors.white,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: colors.primaryDark,
      padding: Spacing.md,
      gap: Spacing.sm,
    },
    deniedTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
    },
    deniedHint: {
      fontSize: 12,
      color: colors.textMuted,
      lineHeight: 18,
    },
    actionRow: {
      gap: Spacing.sm,
    },
    flexBtn: {
      flex: 1,
    },
    errorBox: {
      backgroundColor: colors.dangerLight,
      borderRadius: Radius.md,
      padding: Spacing.md,
      gap: Spacing.sm,
    },
    errorText: {
      fontSize: 13,
      color: colors.danger,
      fontWeight: '600',
    },
    separator: {
      height: Spacing.md,
    },
  });
