import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { EmptyView, ErrorView, LoadingView } from '@/components/StateView';
import { Radius, Spacing, ThemePalette } from '@/constants/theme';
import { pick, useI18n } from '@/i18n/I18nProvider';
import { TKey } from '@/i18n/translations';
import { useAuth } from '@/lib/auth';
import { openOnMap } from '@/lib/geo';
import { deleteReportPhoto, getPhotoUrl } from '@/lib/photos';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useTheme } from '@/theme/ThemeProvider';
import { ReportStatus, ReportWithProcedure } from '@/types/Report';

const STATUSES: ReportStatus[] = ['open', 'reviewing', 'resolved'];

export default function ReportsScreen() {
  const router = useRouter();
  const { lang, t, row, textAlign, dateLocale } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { isAdmin } = useAuth();

  const [reports, setReports] = useState<ReportWithProcedure[]>([]);
  const [photoUrls, setPhotoUrls] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const hasLoadedRef = useRef(false);

  const fetchReports = useCallback(
    async (isRefresh = false) => {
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
          .from('reports')
          .select('*, procedures(title_tr, title_en, title_ar)')
          .order('created_at', { ascending: false });

        if (fetchError) {
          setError(`${t('loadError')} (${fetchError.message})`);
          return;
        }

        const list = (data ?? []) as ReportWithProcedure[];
        setReports(list);
        hasLoadedRef.current = true;

        const withPhoto = list.filter((r) => r.photo_path !== null);
        if (withPhoto.length > 0) {
          const resolved = await Promise.all(
            withPhoto.map(async (r) => {
              const url = r.photo_path ? await getPhotoUrl(r.photo_path) : null;
              return [r.id, url] as const;
            })
          );
          const nextUrls: Record<number, string> = {};
          for (const [id, url] of resolved) {
            if (url) nextUrls[id] = url;
          }
          setPhotoUrls(nextUrls);
        } else {
          setPhotoUrls({});
        }
      } catch {
        setError(t('loadError'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [t]
  );

  useFocusEffect(
    useCallback(() => {
      fetchReports(hasLoadedRef.current);
    }, [fetchReports])
  );

  const handleDelete = (report: ReportWithProcedure) => {
    Alert.alert(t('deleteConfirmTitle'), t('deleteConfirmMsg'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          setBusyId(report.id);
          try {
            const { error: delError } = await supabase
              .from('reports')
              .delete()
              .eq('id', report.id);

            if (delError) {
              Alert.alert(t('appName'), t('deleteError'));
              return;
            }

            if (report.photo_path) {
              await deleteReportPhoto(report.photo_path).catch(() => {});
            }

            setReports((prev) => prev.filter((item) => item.id !== report.id));
          } catch {
            Alert.alert(t('appName'), t('deleteError'));
          } finally {
            setBusyId(null);
          }
        },
      },
    ]);
  };

  const handleStatusChange = async (reportId: number, status: ReportStatus) => {
    setBusyId(reportId);
    try {
      const { error: updateError } = await supabase
        .from('reports')
        .update({ status })
        .eq('id', reportId);

      if (updateError) {
        Alert.alert(t('appName'), t('saveError'));
        return;
      }

      setReports((prev) =>
        prev.map((item) => (item.id === reportId ? { ...item, status } : item))
      );
    } catch {
      Alert.alert(t('appName'), t('saveError'));
    } finally {
      setBusyId(null);
    }
  };

  if (loading && reports.length === 0) {
    return <LoadingView />;
  }

  if (error && reports.length === 0) {
    return <ErrorView message={error} onRetry={() => fetchReports(false)} />;
  }

  return (
    <FlatList
      data={reports}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={styles.listContent}
      refreshing={refreshing}
      onRefresh={() => fetchReports(true)}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={[styles.heading, { textAlign }]}>
            {isAdmin ? t('reportsTitleAdmin') : t('reportsTitle')}
          </Text>
          <AppButton
            title={t('newReport')}
            icon="add-circle-outline"
            onPress={() => router.push('/report-form')}
          />
        </View>
      }
      ListEmptyComponent={
        <EmptyView
          icon="flag-outline"
          message={t('noReports')}
          actionLabel={t('newReport')}
          onAction={() => router.push('/report-form')}
        />
      }
      renderItem={({ item }) => {
        const procTitle = item.procedures
          ? pick(
              lang,
              item.procedures.title_tr,
              item.procedures.title_en,
              item.procedures.title_ar
            )
          : t('general');
        const dateText = new Date(item.created_at).toLocaleDateString(dateLocale);
        const photoUrl = photoUrls[item.id];
        const statusKey = `status_${item.status}` as TKey;
        const isBusy = busyId === item.id;

        return (
          <View style={styles.card}>
            <View style={[styles.cardTop, { flexDirection: row }]}>
              <Text style={[styles.procTitle, { textAlign }]} numberOfLines={2}>
                {procTitle}
              </Text>
              <View
                style={[
                  styles.statusBadge,
                  item.status === 'resolved' && styles.statusResolved,
                  item.status === 'reviewing' && styles.statusReviewing,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    item.status === 'reviewing' && styles.statusReviewingText,
                    item.status === 'resolved' && styles.statusResolvedText,
                  ]}
                >
                  {t(statusKey)}
                </Text>
              </View>
            </View>

            <Text style={[styles.message, { textAlign }]}>{item.message}</Text>

            {photoUrl ? (
              <Image
                source={{ uri: photoUrl }}
                style={styles.photo}
                contentFit="cover"
              />
            ) : null}

            {item.latitude !== null && item.longitude !== null ? (
              <Pressable
                onPress={() =>
                  openOnMap({
                    latitude: item.latitude as number,
                    longitude: item.longitude as number,
                  })
                }
                style={[styles.coordRow, { flexDirection: row }]}
              >
                <Ionicons name="location-outline" size={15} color={colors.primaryDark} />
                <Text style={styles.coordText}>
                  {item.latitude.toFixed(6)}, {item.longitude.toFixed(6)}
                </Text>
                <Text style={styles.coordLink}>{t('showOnMap')}</Text>
              </Pressable>
            ) : null}

            <Text style={[styles.dateText, { textAlign }]}>{dateText}</Text>

            {isAdmin ? (
              <View style={[styles.statusRow, { flexDirection: row }]}>
                {STATUSES.map((st) => {
                  const active = item.status === st;
                  return (
                    <Pressable
                      key={st}
                      disabled={isBusy || active}
                      onPress={() => handleStatusChange(item.id, st)}
                      style={[styles.statusChip, active && styles.statusChipActive]}
                    >
                      <Text
                        style={[
                          styles.statusChipText,
                          active && styles.statusChipTextActive,
                        ]}
                      >
                        {t(`status_${st}` as TKey)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}

            <View style={[styles.actions, { flexDirection: row }]}>
              <AppButton
                title={t('edit')}
                icon="create-outline"
                variant="secondary"
                compact
                disabled={isBusy}
                onPress={() =>
                  router.push({
                    pathname: '/report-form',
                    params: { reportId: String(item.id) },
                  })
                }
                style={styles.flexBtn}
              />
              <AppButton
                title={t('delete')}
                icon="trash-outline"
                variant="danger"
                compact
                loading={isBusy}
                disabled={isBusy}
                onPress={() => handleDelete(item)}
                style={styles.flexBtn}
              />
            </View>
          </View>
        );
      }}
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
    header: {
      gap: Spacing.md,
      marginBottom: Spacing.lg,
    },
    heading: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.text,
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
    cardTop: {
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: Spacing.sm,
    },
    procTitle: {
      flex: 1,
      fontSize: 15,
      fontWeight: '800',
      color: colors.text,
    },
    statusBadge: {
      backgroundColor: colors.primaryLight,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: Radius.pill,
    },
    statusReviewing: {
      backgroundColor: colors.primary,
    },
    statusResolved: {
      backgroundColor: colors.successLight,
    },
    statusText: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.text,
    },
    statusReviewingText: {
      color: colors.primaryContrast,
    },
    statusResolvedText: {
      color: colors.success,
    },
    message: {
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
    photo: {
      width: '100%',
      height: 185,
      borderRadius: Radius.md,
      backgroundColor: colors.surface,
      marginTop: Spacing.xs,
    },
    coordRow: {
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.surface,
      borderRadius: Radius.sm,
      padding: Spacing.sm,
    },
    coordText: {
      flex: 1,
      fontSize: 12,
      color: colors.textMuted,
      fontVariant: ['tabular-nums'],
    },
    coordLink: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primaryDark,
    },
    dateText: {
      fontSize: 12,
      color: colors.textMuted,
    },
    statusRow: {
      gap: Spacing.xs,
      paddingTop: Spacing.xs,
    },
    statusChip: {
      flex: 1,
      paddingVertical: 6,
      borderRadius: Radius.sm,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      alignItems: 'center',
    },
    statusChipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primaryDark,
    },
    statusChipText: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.textMuted,
    },
    statusChipTextActive: {
      color: colors.primaryContrast,
      fontWeight: '800',
    },
    actions: {
      gap: Spacing.sm,
      marginTop: Spacing.xs,
    },
    flexBtn: {
      flex: 1,
    },
  });
