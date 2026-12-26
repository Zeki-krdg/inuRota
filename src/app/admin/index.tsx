import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { EmptyView, ErrorView, LoadingView } from '@/components/StateView';
import { Radius, Spacing, ThemePalette } from '@/constants/theme';
import { pick, useI18n } from '@/i18n/I18nProvider';
import { TKey } from '@/i18n/translations';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/theme/ThemeProvider';
import { ProcedureListItem } from '@/types/Procedure';

export default function AdminHomeScreen() {
  const router = useRouter();
  const { lang, t, row, textAlign } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { isAdmin } = useAuth();

  const [procedures, setProcedures] = useState<ProcedureListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const hasLoadedRef = useRef(false);

  const fetchProcedures = useCallback(
    async (isRefresh = false) => {
      if (!isAdmin) {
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
          .from('procedures')
          .select('*, steps(count)')
          .order('updated_at', { ascending: false });

        if (fetchError) {
          setError(t('loadError'));
        } else {
          setProcedures((data ?? []) as ProcedureListItem[]);
          hasLoadedRef.current = true;
        }
      } catch {
        setError(t('loadError'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [isAdmin, t]
  );

  useFocusEffect(
    useCallback(() => {
      fetchProcedures(hasLoadedRef.current);
    }, [fetchProcedures])
  );

  const handleDelete = (item: ProcedureListItem) => {
    Alert.alert(t('deleteConfirmTitle'), t('deleteConfirmMsg'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          setDeletingId(item.id);
          try {
            const { error: delError } = await supabase
              .from('procedures')
              .delete()
              .eq('id', item.id);

            if (delError) {
              Alert.alert(t('appName'), t('deleteError'));
              return;
            }
            setProcedures((prev) => prev.filter((p) => p.id !== item.id));
          } catch {
            Alert.alert(t('appName'), t('deleteError'));
          } finally {
            setDeletingId(null);
          }
        },
      },
    ]);
  };

  if (!isAdmin) {
    return (
      <View style={styles.guardWrap}>
        <EmptyView
          icon="lock-closed-outline"
          message={t('notAdmin')}
          actionLabel={t('goBack')}
          onAction={() => router.back()}
        />
      </View>
    );
  }

  if (loading && procedures.length === 0) {
    return <LoadingView />;
  }

  if (error && procedures.length === 0) {
    return <ErrorView message={error} onRetry={() => fetchProcedures(false)} />;
  }

  return (
    <FlatList
      data={procedures}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={styles.listContent}
      refreshing={refreshing}
      onRefresh={() => fetchProcedures(true)}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListHeaderComponent={
        <View style={styles.header}>
          <AppButton
            title={t('newProcedure')}
            icon="add-circle-outline"
            onPress={() => router.push('/admin/procedure-form')}
          />
        </View>
      }
      ListEmptyComponent={
        <EmptyView
          icon="documents-outline"
          message={t('noProcedures')}
          actionLabel={t('newProcedure')}
          onAction={() => router.push('/admin/procedure-form')}
        />
      }
      renderItem={({ item }) => {
        const title = pick(lang, item.title_tr, item.title_en, item.title_ar);
        const stepCount = item.steps[0]?.count ?? 0;
        const categoryKey = `cat_${item.category}` as TKey;
        const isDeleting = deletingId === item.id;

        return (
          <View style={styles.card}>
            <View style={[styles.topRow, { flexDirection: row }]}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{t(categoryKey)}</Text>
              </View>
              {item.is_popular ? (
                <Ionicons name="star" size={18} color={colors.primaryDark} />
              ) : null}
            </View>

            <Text style={[styles.title, { textAlign }]}>{title}</Text>
            <Text style={[styles.meta, { textAlign }]}>
              {t('stepCount', { count: stepCount })}
            </Text>

            <View style={[styles.actions, { flexDirection: row }]}>
              <AppButton
                title={t('manageSteps')}
                icon="list-outline"
                variant="primary"
                compact
                disabled={isDeleting}
                onPress={() =>
                  router.push({
                    pathname: '/admin/steps/[procedureId]',
                    params: { procedureId: String(item.id) },
                  })
                }
                style={styles.flexBtn}
              />
              <AppButton
                title={t('edit')}
                icon="create-outline"
                variant="secondary"
                compact
                disabled={isDeleting}
                onPress={() =>
                  router.push({
                    pathname: '/admin/procedure-form',
                    params: { id: String(item.id) },
                  })
                }
                style={styles.flexBtn}
              />
              <AppButton
                title={t('delete')}
                icon="trash-outline"
                variant="danger"
                compact
                loading={isDeleting}
                disabled={isDeleting}
                onPress={() => handleDelete(item)}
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
    guardWrap: {
      flex: 1,
      padding: Spacing.lg,
      justifyContent: 'center',
      backgroundColor: colors.background,
    },
    listContent: {
      padding: Spacing.lg,
      paddingBottom: Spacing.xl,
      backgroundColor: colors.background,
    },
    header: {
      marginBottom: Spacing.lg,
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
    topRow: {
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    badge: {
      backgroundColor: colors.primaryLight,
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: Radius.pill,
    },
    badgeText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.text,
    },
    title: {
      fontSize: 16,
      fontWeight: '800',
      color: colors.text,
    },
    meta: {
      fontSize: 13,
      color: colors.textMuted,
    },
    actions: {
      gap: Spacing.sm,
      marginTop: Spacing.xs,
    },
    flexBtn: {
      flex: 1,
    },
  });
