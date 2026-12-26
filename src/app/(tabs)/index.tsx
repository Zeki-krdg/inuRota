import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { CategoryButton } from '@/components/CategoryButton';
import { ProcedureCard } from '@/components/ProcedureCard';
import { EmptyView, ErrorView, LoadingView } from '@/components/StateView';
import { CATEGORIES, CATEGORY_ICONS } from '@/constants/categories';
import { Radius, Spacing, ThemePalette } from '@/constants/theme';
import { pick, useI18n } from '@/i18n/I18nProvider';
import { TKey } from '@/i18n/translations';
import { loadProgress, ProgressMap } from '@/lib/progress';
import { scoreProcedure } from '@/lib/search';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useTheme } from '@/theme/ThemeProvider';
import { Category, ProcedureListItem } from '@/types/Procedure';

export default function HomeScreen() {
  const router = useRouter();
  const { lang, t, row, textAlign, isRTL } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [procedures, setProcedures] = useState<ProcedureListItem[]>([]);
  const [progress, setProgress] = useState<ProgressMap>({});
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasLoadedRef = useRef(false);

  const fetchProcedures = useCallback(async (isRefresh = false) => {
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
        .from('procedures')
        .select('*, steps(count)')
        .order('is_popular', { ascending: false })
        .order('title_tr', { ascending: true });

      if (fetchError) {
        setError(`${t('loadError')} (${fetchError.message})`);
      } else {
        setProcedures((data ?? []) as ProcedureListItem[]);
        hasLoadedRef.current = true;
      }
    } catch (err) {
      const detail = err instanceof Error ? err.message : '';
      setError(detail ? `${t('loadError')} (${detail})` : t('loadError'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);

  useFocusEffect(
    useCallback(() => {
      fetchProcedures(hasLoadedRef.current);
      loadProgress()
        .then(setProgress)
        .catch(() => {});
    }, [fetchProcedures])
  );

  const filteredProcedures = useMemo(() => {
    const trimmed = query.trim();
    const byCategory =
      selectedCategory === 'all'
        ? procedures
        : procedures.filter((p) => p.category === selectedCategory);

    if (trimmed.length === 0) {
      return byCategory;
    }

    return byCategory
      .map((item) => ({ item, score: scoreProcedure(item, trimmed) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);
  }, [procedures, query, selectedCategory]);

  const hasFilter = query.trim().length > 0 || selectedCategory !== 'all';

  const inProgressProcedures = useMemo(() => {
    return procedures
      .map((proc) => {
        const total = proc.steps[0]?.count ?? 0;
        const done = Math.min(progress[String(proc.id)]?.length ?? 0, total);
        return { proc, done, total };
      })
      .filter((entry) => entry.total > 0 && entry.done > 0 && entry.done < entry.total);
  }, [procedures, progress]);

  if (loading && procedures.length === 0) {
    return <LoadingView />;
  }

  if (error && procedures.length === 0) {
    return <ErrorView message={error} onRetry={() => fetchProcedures(false)} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.topSection}>
        <View style={[styles.disclaimerBanner, { flexDirection: row }]}>
          <Ionicons name="information-circle-outline" size={16} color={colors.text} />
          <Text style={[styles.disclaimerText, { textAlign }]}>{t('disclaimer')}</Text>
        </View>

        <Text style={[styles.heading, { textAlign }]}>{t('whatToDo')}</Text>

        <View style={[styles.searchBox, { flexDirection: row }]}>
          <Ionicons name="search-outline" size={19} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('searchPlaceholder')}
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

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={[styles.categoryRow, { flexDirection: row }]}
        >
          <CategoryButton
            label={t('all')}
            icon="apps-outline"
            selected={selectedCategory === 'all'}
            onPress={() => setSelectedCategory('all')}
          />
          {CATEGORIES.map((cat) => (
            <CategoryButton
              key={cat}
              label={t(`cat_${cat}` as TKey)}
              icon={CATEGORY_ICONS[cat]}
              selected={selectedCategory === cat}
              onPress={() => setSelectedCategory(cat)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredProcedures}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        refreshing={refreshing}
        onRefresh={() => fetchProcedures(true)}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            {!hasFilter && inProgressProcedures.length > 0 ? (
              <View style={styles.continueSection}>
                <View style={[styles.continueHeader, { flexDirection: row }]}>
                  <Ionicons name="play-circle-outline" size={18} color={colors.primaryDark} />
                  <Text style={[styles.continueHeading, { textAlign }]}>
                    {t('inProgressTitle')}
                  </Text>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.continueScroll}
                  contentContainerStyle={[styles.continueRow, { flexDirection: row }]}
                >
                  {inProgressProcedures.map(({ proc, done, total }) => {
                    const pct = Math.round((done / total) * 100);
                    return (
                      <Pressable
                        key={proc.id}
                        onPress={() =>
                          router.push({
                            pathname: '/procedure/[id]',
                            params: { id: String(proc.id) },
                          })
                        }
                        style={({ pressed }) => [
                          styles.continueCard,
                          pressed && styles.continueCardPressed,
                        ]}
                      >
                        <Text style={[styles.continueTitle, { textAlign }]} numberOfLines={2}>
                          {pick(lang, proc.title_tr, proc.title_en, proc.title_ar)}
                        </Text>
                        <View style={styles.miniTrack}>
                          <View style={[styles.miniFill, { width: `${pct}%` }]} />
                        </View>
                        <View style={[styles.continueFooter, { flexDirection: row }]}>
                          <Text style={styles.continueMeta}>
                            {t('progressShort', { done, total })}
                          </Text>
                          <View style={[styles.continueCta, { flexDirection: row }]}>
                            <Text style={styles.continueCtaText}>{t('continueBtn')}</Text>
                            <Ionicons
                              name={isRTL ? 'chevron-back' : 'chevron-forward'}
                              size={14}
                              color={colors.primaryDark}
                            />
                          </View>
                        </View>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            ) : null}

            <View style={[styles.sectionHeader, { flexDirection: row }]}>
              <Text style={[styles.sectionTitle, { textAlign }]}>
                {hasFilter
                  ? t('results', { count: filteredProcedures.length })
                  : t('popular')}
              </Text>
              {hasFilter ? (
                <Pressable
                  onPress={() => {
                    setQuery('');
                    setSelectedCategory('all');
                  }}
                >
                  <Text style={styles.clearText}>{t('clearFilters')}</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyView
            icon={hasFilter ? 'search-outline' : 'documents-outline'}
            message={hasFilter ? t('noResults') : t('noProcedures')}
            actionLabel={hasFilter ? t('clearFilters') : undefined}
            onAction={
              hasFilter
                ? () => {
                    setQuery('');
                    setSelectedCategory('all');
                  }
                : undefined
            }
          />
        }
        renderItem={({ item }) => (
          <ProcedureCard
            procedure={item}
            completedCount={progress[String(item.id)]?.length ?? 0}
            onPress={() =>
              router.push({
                pathname: '/procedure/[id]',
                params: { id: String(item.id) },
              })
            }
          />
        )}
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
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.md,
      paddingBottom: Spacing.md,
      gap: Spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    disclaimerBanner: {
      alignItems: 'center',
      gap: Spacing.sm,
      backgroundColor: colors.primaryLight,
      borderRadius: Radius.sm,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
    },
    disclaimerText: {
      flex: 1,
      fontSize: 11,
      color: colors.text,
      lineHeight: 16,
    },
    heading: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.text,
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
    categoryScroll: {
      flexGrow: 0,
    },
    categoryRow: {
      gap: Spacing.sm,
      paddingVertical: 2,
    },
    listContent: {
      padding: Spacing.lg,
      paddingBottom: Spacing.xl,
    },
    listHeader: {
      gap: Spacing.md,
      marginBottom: Spacing.md,
    },
    continueSection: {
      gap: Spacing.sm,
    },
    continueHeader: {
      alignItems: 'center',
      gap: 6,
    },
    continueHeading: {
      fontSize: 15,
      fontWeight: '800',
      color: colors.text,
    },
    continueScroll: {
      flexGrow: 0,
    },
    continueRow: {
      gap: Spacing.md,
    },
    continueCard: {
      width: 235,
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: 1.5,
      borderColor: colors.primaryDark,
      padding: Spacing.md,
      gap: Spacing.sm,
    },
    continueCardPressed: {
      opacity: 0.85,
    },
    continueTitle: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.text,
      minHeight: 38,
    },
    miniTrack: {
      height: 7,
      borderRadius: Radius.pill,
      backgroundColor: colors.primaryLight,
      overflow: 'hidden',
    },
    miniFill: {
      height: '100%',
      borderRadius: Radius.pill,
      backgroundColor: colors.primary,
    },
    continueFooter: {
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: Spacing.xs,
    },
    continueMeta: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.textMuted,
    },
    continueCta: {
      alignItems: 'center',
      gap: 2,
    },
    continueCtaText: {
      fontSize: 12,
      fontWeight: '800',
      color: colors.primaryDark,
    },
    sectionHeader: {
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.textMuted,
    },
    clearText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.primaryDark,
    },
    separator: {
      height: Spacing.md,
    },
  });
