import Ionicons from '@expo/vector-icons/Ionicons';
import * as Location from 'expo-location';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { OfficeStatusBadge } from '@/components/OfficeStatusBadge';
import { EmptyView, LoadingView } from '@/components/StateView';
import { INONU_FACULTIES, resolveUnitPhone } from '@/constants/inonuFaculties';
import { Radius, Spacing, ThemePalette } from '@/constants/theme';
import { pick, useI18n } from '@/i18n/I18nProvider';
import { callPhone, distanceMeters, formatDistance, openDirections, openOnMap } from '@/lib/geo';
import { loadMyFacultyId, saveMyFacultyId } from '@/lib/myFaculty';
import { normalize } from '@/lib/search';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useTheme } from '@/theme/ThemeProvider';
import { Coords } from '@/types/Report';
import { Unit } from '@/types/Unit';

type LocationStatus = 'idle' | 'loading' | 'success' | 'denied' | 'error';

export default function FacultiesScreen() {
  const { lat, lng } = useLocalSearchParams<{ lat?: string; lng?: string }>();
  const { lang, t, row, textAlign } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const initialCoords: Coords | null = useMemo(() => {
    const parsedLat = lat ? Number(lat) : Number.NaN;
    const parsedLng = lng ? Number(lng) : Number.NaN;
    if (Number.isFinite(parsedLat) && Number.isFinite(parsedLng)) {
      return { latitude: parsedLat, longitude: parsedLng };
    }
    return null;
  }, [lat, lng]);

  const [faculties, setFaculties] = useState<Unit[]>([]);
  const [myFacultyId, setMyFacultyId] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [locStatus, setLocStatus] = useState<LocationStatus>(
    initialCoords ? 'success' : 'idle'
  );
  const [userCoords, setUserCoords] = useState<Coords | null>(initialCoords);

  const fetchFaculties = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const savedFacultyId = await loadMyFacultyId().catch(() => null);
      setMyFacultyId(savedFacultyId);

      if (!isSupabaseConfigured) {
        setFaculties(INONU_FACULTIES);
        return;
      }

      const { data, error } = await supabase
        .from('units')
        .select('*')
        .eq('is_faculty', true)
        .order('name_tr', { ascending: true });

      if (error || !data || data.length === 0) {
        setFaculties(INONU_FACULTIES);
      } else {
        setFaculties(data as Unit[]);
      }
    } catch {
      setFaculties(INONU_FACULTIES);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchFaculties(false);
  }, [fetchFaculties]);

  const handleToggleMyFaculty = async (facultyId: number) => {
    const nextId = myFacultyId === facultyId ? null : facultyId;
    setMyFacultyId(nextId);
    try {
      await saveMyFacultyId(nextId);
    } catch {
      // telefondan kaydedilemese de ekranda guncellenir
    }
  };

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

  const filteredFaculties = useMemo(() => {
    const trimmed = normalize(query);
    const matching =
      trimmed.length === 0
        ? faculties
        : faculties.filter((item) => {
            const haystack = normalize(
              [
                item.name_tr,
                item.name_en ?? '',
                item.name_ar ?? '',
                item.building,
              ].join(' ')
            );
            return haystack.includes(trimmed);
          });

    const withDistance = matching.map((unit) => ({
      unit,
      distance: userCoords
        ? distanceMeters(userCoords, { latitude: unit.latitude, longitude: unit.longitude })
        : null,
    }));

    withDistance.sort((a, b) => {
      const aMine = a.unit.id === myFacultyId ? 0 : 1;
      const bMine = b.unit.id === myFacultyId ? 0 : 1;
      if (aMine !== bMine) return aMine - bMine;
      if (userCoords !== null) {
        return (a.distance ?? 0) - (b.distance ?? 0);
      }
      return 0;
    });

    return withDistance;
  }, [faculties, myFacultyId, query, userCoords]);

  if (loading && faculties.length === 0) {
    return <LoadingView />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.topSection}>
        <Text style={[styles.subtitle, { textAlign }]}>{t('facultiesSubtitle')}</Text>

        <View style={[styles.searchBox, { flexDirection: row }]}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('facultySearchPlaceholder')}
            placeholderTextColor={colors.textMuted}
            returnKeyType="search"
            style={[styles.searchInput, { textAlign }]}
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>

        <AppButton
          title={
            locStatus === 'loading'
              ? t('gettingLocation')
              : userCoords
                ? t('refreshLocation')
                : t('getLocation')
          }
          icon="navigate-circle-outline"
          variant="secondary"
          compact
          loading={locStatus === 'loading'}
          disabled={locStatus === 'loading'}
          onPress={handleGetLocation}
        />

        {locStatus === 'denied' ? (
          <View style={styles.deniedBox}>
            <Text style={[styles.deniedText, { textAlign }]}>{t('locationDeniedHint')}</Text>
            <View style={[styles.inlineRow, { flexDirection: row }]}>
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
          <Text style={[styles.errorText, { textAlign }]}>{t('locationError')}</Text>
        ) : null}
      </View>

      <FlatList
        data={filteredFaculties}
        keyExtractor={(item) => String(item.unit.id)}
        contentContainerStyle={styles.listContent}
        refreshing={refreshing}
        onRefresh={() => fetchFaculties(true)}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <Text style={[styles.hintText, { textAlign }]}>{t('facultyTapHint')}</Text>
        }
        ListEmptyComponent={
          <EmptyView
            icon="school-outline"
            message={t('noFaculties')}
            actionLabel={query.length > 0 ? t('clearFilters') : undefined}
            onAction={query.length > 0 ? () => setQuery('') : undefined}
          />
        }
        renderItem={({ item }) => {
          const { unit, distance } = item;
          const name = pick(lang, unit.name_tr, unit.name_en, unit.name_ar);
          const phone = resolveUnitPhone(unit);
          const isMine = unit.id === myFacultyId;
          const destination: Coords = { latitude: unit.latitude, longitude: unit.longitude };

          return (
            <Pressable
              onPress={() => openDirections(destination, userCoords)}
              style={({ pressed }) => [
                styles.card,
                isMine && styles.cardMine,
                pressed && styles.cardPressed,
              ]}
            >
              <View style={[styles.cardTop, { flexDirection: row }]}>
                <View style={styles.iconCircle}>
                  <Ionicons name="school-outline" size={20} color={colors.primaryContrast} />
                </View>

                <View style={styles.titleBlock}>
                  <Text style={[styles.facultyName, { textAlign }]}>{name}</Text>
                  <View style={[styles.tagRow, { flexDirection: row }]}>
                    <View style={styles.officeBadge}>
                      <Text style={styles.officeBadgeText}>{t('studentOfficeTag')}</Text>
                    </View>
                    {distance !== null ? (
                      <View style={styles.distanceBadge}>
                        <Text style={styles.distanceText}>{formatDistance(distance)}</Text>
                      </View>
                    ) : null}
                  </View>
                </View>

                <Pressable
                  onPress={() => handleToggleMyFaculty(unit.id)}
                  hitSlop={6}
                  style={[
                    styles.mineBtn,
                    { flexDirection: row },
                    isMine && styles.mineBtnActive,
                  ]}
                >
                  <Ionicons
                    name={isMine ? 'star' : 'star-outline'}
                    size={14}
                    color={isMine ? colors.primaryContrast : colors.text}
                  />
                  <Text style={[styles.mineBtnText, isMine && styles.mineBtnTextActive]}>
                    {isMine ? t('myFacultyBadge') : t('setAsMyFaculty')}
                  </Text>
                </Pressable>
              </View>

              <Text style={[styles.meta, { textAlign }]}>
                {unit.building}
                {unit.floor ? ` • ${t('floor')}: ${unit.floor}` : ''}
              </Text>

              <View style={[styles.hoursRow, { flexDirection: row }]}>
                <Text style={styles.hoursText}>
                  {t('hours')}: {unit.opens_at} - {unit.closes_at}
                </Text>
                <OfficeStatusBadge opensAt={unit.opens_at} closesAt={unit.closes_at} />
              </View>

              <View style={[styles.inlineRow, { flexDirection: row }]}>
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
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    topSection: {
      backgroundColor: colors.surface,
      padding: Spacing.lg,
      gap: Spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    subtitle: {
      fontSize: 13,
      color: colors.textMuted,
      lineHeight: 19,
    },
    searchBox: {
      alignItems: 'center',
      gap: Spacing.sm,
      backgroundColor: colors.white,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: Spacing.md,
      paddingVertical: 10,
    },
    searchInput: {
      flex: 1,
      fontSize: 14,
      color: colors.text,
      padding: 0,
    },
    deniedBox: {
      backgroundColor: colors.white,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: colors.primaryDark,
      padding: Spacing.md,
      gap: Spacing.sm,
    },
    deniedText: {
      fontSize: 12,
      color: colors.textMuted,
      lineHeight: 18,
    },
    errorText: {
      fontSize: 12,
      color: colors.danger,
      fontWeight: '600',
    },
    listContent: {
      padding: Spacing.lg,
      paddingBottom: Spacing.xl,
    },
    hintText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.textMuted,
      marginBottom: Spacing.md,
    },
    separator: {
      height: Spacing.md,
    },
    card: {
      backgroundColor: colors.white,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.lg,
      gap: Spacing.sm,
    },
    cardMine: {
      borderWidth: 2,
      borderColor: colors.primaryDark,
      backgroundColor: colors.surface,
    },
    cardPressed: {
      backgroundColor: colors.surface,
    },
    cardTop: {
      alignItems: 'flex-start',
      gap: Spacing.sm,
    },
    iconCircle: {
      width: 40,
      height: 40,
      borderRadius: Radius.md,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    titleBlock: {
      flex: 1,
      gap: 4,
    },
    facultyName: {
      fontSize: 15,
      fontWeight: '800',
      color: colors.text,
    },
    tagRow: {
      alignItems: 'center',
      gap: Spacing.xs,
      flexWrap: 'wrap',
    },
    officeBadge: {
      backgroundColor: colors.primaryLight,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: Radius.pill,
    },
    officeBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.text,
    },
    distanceBadge: {
      backgroundColor: colors.primary,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: Radius.pill,
    },
    distanceText: {
      fontSize: 11,
      fontWeight: '800',
      color: colors.primaryContrast,
    },
    mineBtn: {
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: Radius.pill,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.white,
    },
    mineBtnActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primaryDark,
    },
    mineBtnText: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.text,
    },
    mineBtnTextActive: {
      color: colors.primaryContrast,
    },
    meta: {
      fontSize: 13,
      color: colors.textMuted,
    },
    hoursRow: {
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: Spacing.sm,
    },
    hoursText: {
      fontSize: 13,
      color: colors.textMuted,
    },
    inlineRow: {
      gap: Spacing.sm,
      marginTop: Spacing.xs,
    },
    flexBtn: {
      flex: 1,
    },
  });
