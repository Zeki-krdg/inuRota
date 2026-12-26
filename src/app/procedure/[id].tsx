import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { EmptyView, ErrorView, LoadingView } from '@/components/StateView';
import { StepItem } from '@/components/StepItem';
import { CATEGORY_ICONS } from '@/constants/categories';
import { findFacultyById } from '@/constants/inonuFaculties';
import { pickLinkLabel, pickLocal, PROCEDURE_EXTRAS } from '@/constants/procedureExtras';
import { Radius, Spacing, ThemePalette } from '@/constants/theme';
import { pick, useI18n } from '@/i18n/I18nProvider';
import { TKey } from '@/i18n/translations';
import { useAuth } from '@/lib/auth';
import { openExternalUrl } from '@/lib/geo';
import { loadMyFacultyId } from '@/lib/myFaculty';
import { loadProgress, ProgressMap, saveProgress } from '@/lib/progress';
import { supabase } from '@/lib/supabase';
import { loadVoteSummary, submitVote, VoteSummary } from '@/lib/votes';
import { useTheme } from '@/theme/ThemeProvider';
import { Procedure } from '@/types/Procedure';
import { StepWithUnit } from '@/types/Step';

export default function ProcedureDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { lang, t, row, textAlign, dateLocale } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { session } = useAuth();

  const procedureId = Number(id);
  const procedureKey = String(procedureId);
  const userId = session?.user.id ?? null;

  const [procedure, setProcedure] = useState<Procedure | null>(null);
  const [steps, setSteps] = useState<StepWithUnit[]>([]);
  const [progressMap, setProgressMap] = useState<ProgressMap>({});
  const [myFacultyId, setMyFacultyId] = useState<number | null>(null);
  const [showPetition, setShowPetition] = useState(false);
  const [votes, setVotes] = useState<VoteSummary>({
    helpful: 0,
    notHelpful: 0,
    userVote: null,
  });
  const [voting, setVoting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!Number.isInteger(procedureId) || procedureId <= 0) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setNotFound(false);

    try {
      const [procRes, stepsRes, savedProgress, savedFaculty, voteSummary] =
        await Promise.all([
          supabase.from('procedures').select('*').eq('id', procedureId).maybeSingle(),
          supabase
            .from('steps')
            .select('*, units(*)')
            .eq('procedure_id', procedureId)
            .order('step_order', { ascending: true }),
          loadProgress().catch(() => ({} as ProgressMap)),
          loadMyFacultyId().catch(() => null),
          loadVoteSummary(procedureId, userId).catch(() => ({
            helpful: 0,
            notHelpful: 0,
            userVote: null,
          })),
        ]);

      if (procRes.error || stepsRes.error) {
        const msg = procRes.error?.message ?? stepsRes.error?.message ?? '';
        setError(msg ? `${t('loadError')} (${msg})` : t('loadError'));
        return;
      }

      if (procRes.data === null) {
        setNotFound(true);
        return;
      }

      setProcedure(procRes.data as Procedure);
      setSteps((stepsRes.data ?? []) as StepWithUnit[]);
      setProgressMap(savedProgress);
      setMyFacultyId(savedFaculty);
      setVotes(voteSummary);
    } catch {
      setError(t('loadError'));
    } finally {
      setLoading(false);
    }
  }, [procedureId, t, userId]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  useFocusEffect(
    useCallback(() => {
      loadMyFacultyId()
        .then(setMyFacultyId)
        .catch(() => {});
    }, [])
  );

  const myFaculty = findFacultyById(myFacultyId);

  const completedIds = progressMap[procedureKey] ?? [];
  const validStepIds = new Set(steps.map((s) => s.id));
  const doneCount = completedIds.filter((stepId) => validStepIds.has(stepId)).length;
  const totalCount = steps.length;
  const progressRatio = totalCount > 0 ? doneCount / totalCount : 0;
  const nextStepId = steps.find((s) => !completedIds.includes(s.id))?.id ?? null;

  const toggleStep = async (stepId: number) => {
    const exists = completedIds.includes(stepId);
    const updatedIds = exists
      ? completedIds.filter((item) => item !== stepId)
      : [...completedIds, stepId];

    const updatedMap: ProgressMap = {
      ...progressMap,
      [procedureKey]: updatedIds,
    };
    setProgressMap(updatedMap);
    try {
      await saveProgress(updatedMap);
    } catch {
      // sessiz gecis
    }
  };

  const resetProcedureProgress = () => {
    Alert.alert(t('resetProgress'), t('deleteConfirmMsg'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('ok'),
        style: 'destructive',
        onPress: async () => {
          const updatedMap: ProgressMap = { ...progressMap };
          delete updatedMap[procedureKey];
          setProgressMap(updatedMap);
          try {
            await saveProgress(updatedMap);
          } catch {
            // sessiz gecis
          }
        },
      },
    ]);
  };

  const handleVote = async (isHelpful: boolean) => {
    if (voting || !procedure) return;
    setVoting(true);
    try {
      const next = await submitVote(procedure.id, userId, isHelpful, votes.userVote);
      setVotes(next);
    } finally {
      setVoting(false);
    }
  };

  if (loading) {
    return <LoadingView />;
  }

  if (error) {
    return <ErrorView message={error} onRetry={loadDetail} />;
  }

  if (notFound || procedure === null) {
    return (
      <View style={styles.notFoundWrap}>
        <EmptyView
          icon="help-circle-outline"
          message={t('notFound')}
          actionLabel={t('goBack')}
          onAction={() => router.back()}
        />
      </View>
    );
  }

  const title = pick(lang, procedure.title_tr, procedure.title_en, procedure.title_ar);
  const description = pick(
    lang,
    procedure.description_tr,
    procedure.description_en,
    procedure.description_ar
  );
  const updatedText = new Date(procedure.updated_at).toLocaleDateString(dateLocale);
  const categoryKey = `cat_${procedure.category}` as TKey;
  const extra = PROCEDURE_EXTRAS[procedure.id];
  const petitionText = extra?.petition ? pickLocal(extra.petition, lang) : null;

  return (
    <FlatList
      data={steps}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={styles.listContent}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListHeaderComponent={
        <View style={styles.header}>
          <View style={styles.summaryCard}>
            <View style={[styles.badgeRow, { flexDirection: row }]}>
              <View style={[styles.badge, { flexDirection: row }]}>
                <Ionicons
                  name={CATEGORY_ICONS[procedure.category]}
                  size={14}
                  color={colors.primaryContrast}
                />
                <Text style={styles.badgeText}>{t(categoryKey)}</Text>
              </View>
            </View>

            <Text style={[styles.title, { textAlign }]}>{title}</Text>
            {description.length > 0 ? (
              <Text style={[styles.description, { textAlign }]}>{description}</Text>
            ) : null}

            <View style={styles.metaGrid}>
              <View style={[styles.metaRow, { flexDirection: row }]}>
                <Text style={styles.metaLabel}>{t('totalSteps')}</Text>
                <Text style={styles.metaValue}>{totalCount}</Text>
              </View>
              {procedure.estimated_time ? (
                <View style={[styles.metaRow, { flexDirection: row }]}>
                  <Text style={styles.metaLabel}>{t('estimatedTime')}</Text>
                  <Text style={styles.metaValue}>{procedure.estimated_time}</Text>
                </View>
              ) : null}
              {procedure.fee ? (
                <View style={[styles.metaRow, { flexDirection: row }]}>
                  <Text style={styles.metaLabel}>{t('fee')}</Text>
                  <Text style={styles.metaValue}>{procedure.fee}</Text>
                </View>
              ) : null}
              <View style={[styles.metaRow, { flexDirection: row }]}>
                <Text style={styles.metaLabel}>{t('lastUpdated')}</Text>
                <Text style={styles.metaValue}>{updatedText}</Text>
              </View>
              {procedure.source ? (
                <View style={[styles.metaRow, { flexDirection: row }]}>
                  <Text style={styles.metaLabel}>{t('source')}</Text>
                  <Text style={styles.metaValue}>{procedure.source}</Text>
                </View>
              ) : null}
            </View>
          </View>

          {extra?.tip ? (
            <View style={styles.tipCard}>
              <View style={[styles.tipHeader, { flexDirection: row }]}>
                <Ionicons name="bulb-outline" size={18} color={colors.primaryDark} />
                <Text style={[styles.tipTitle, { textAlign }]}>{t('tipLabel')}</Text>
              </View>
              <Text style={[styles.tipText, { textAlign }]}>{pickLocal(extra.tip, lang)}</Text>
            </View>
          ) : null}

          {extra?.links && extra.links.length > 0 ? (
            <View style={styles.linksCard}>
              <Text style={[styles.cardSubTitle, { textAlign }]}>{t('quickLinks')}</Text>
              <View style={[styles.linksWrap, { flexDirection: row }]}>
                {extra.links.map((link) => (
                  <Pressable
                    key={link.url}
                    onPress={() => openExternalUrl(link.url)}
                    style={({ pressed }) => [
                      styles.linkChip,
                      { flexDirection: row },
                      pressed && styles.linkChipPressed,
                    ]}
                  >
                    <Ionicons name="open-outline" size={14} color={colors.text} />
                    <Text style={styles.linkChipText}>{pickLinkLabel(link, lang)}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {petitionText ? (
            <View style={styles.petitionCard}>
              <View style={[styles.petitionHeader, { flexDirection: row }]}>
                <Ionicons name="document-text-outline" size={18} color={colors.primaryDark} />
                <Text style={[styles.cardSubTitle, { textAlign }]}>{t('petitionTitle')}</Text>
              </View>

              <AppButton
                title={showPetition ? t('petitionHide') : t('petitionShow')}
                icon={showPetition ? 'chevron-up-outline' : 'chevron-down-outline'}
                variant="secondary"
                compact
                onPress={() => setShowPetition((prev) => !prev)}
              />

              {showPetition ? (
                <View style={styles.petitionBody}>
                  <Text selectable style={[styles.petitionText, { textAlign }]}>
                    {petitionText}
                  </Text>
                  <AppButton
                    title={t('petitionShare')}
                    icon="share-outline"
                    variant="primary"
                    compact
                    onPress={() => Share.share({ message: petitionText })}
                  />
                </View>
              ) : null}
            </View>
          ) : null}

          {totalCount > 0 ? (
            <View style={styles.progressCard}>
              <View style={[styles.progressTop, { flexDirection: row }]}>
                <Text style={styles.progressLabel}>{t('progress')}</Text>
                <Text style={styles.progressCount}>
                  {doneCount} / {totalCount}
                </Text>
              </View>

              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    { width: `${Math.round(progressRatio * 100)}%` },
                    doneCount === totalCount && styles.barFillDone,
                  ]}
                />
              </View>

              {doneCount === totalCount ? (
                <View style={[styles.allDoneRow, { flexDirection: row }]}>
                  <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                  <Text style={[styles.allDoneText, { textAlign }]}>{t('allDone')}</Text>
                </View>
              ) : null}

              {doneCount > 0 ? (
                <AppButton
                  title={t('resetProgress')}
                  icon="refresh-outline"
                  variant="ghost"
                  compact
                  onPress={resetProcedureProgress}
                />
              ) : null}
            </View>
          ) : null}
        </View>
      }
      ListEmptyComponent={<EmptyView icon="list-outline" message={t('noSteps')} />}
      renderItem={({ item }) => (
        <StepItem
          step={item}
          completed={completedIds.includes(item.id)}
          isNext={item.id === nextStepId}
          myFaculty={myFaculty}
          onToggle={() => toggleStep(item.id)}
          onSelectFaculty={() => router.push('/faculties')}
        />
      )}
      ListFooterComponent={
        <View style={styles.footer}>
          <View style={styles.voteCard}>
            <Text style={[styles.voteTitle, { textAlign }]}>{t('wasHelpful')}</Text>
            <View style={[styles.voteRow, { flexDirection: row }]}>
              <Pressable
                disabled={voting}
                onPress={() => handleVote(true)}
                style={[
                  styles.voteBtn,
                  { flexDirection: row },
                  votes.userVote === true && styles.voteBtnYes,
                ]}
              >
                <Ionicons
                  name={votes.userVote === true ? 'thumbs-up' : 'thumbs-up-outline'}
                  size={18}
                  color={votes.userVote === true ? colors.success : colors.text}
                />
                <Text
                  style={[
                    styles.voteBtnText,
                    votes.userVote === true && styles.voteBtnYesText,
                  ]}
                >
                  {t('yesHelpful')} ({votes.helpful})
                </Text>
              </Pressable>

              <Pressable
                disabled={voting}
                onPress={() => handleVote(false)}
                style={[
                  styles.voteBtn,
                  { flexDirection: row },
                  votes.userVote === false && styles.voteBtnNo,
                ]}
              >
                <Ionicons
                  name={votes.userVote === false ? 'thumbs-down' : 'thumbs-down-outline'}
                  size={18}
                  color={votes.userVote === false ? colors.danger : colors.text}
                />
                <Text
                  style={[
                    styles.voteBtnText,
                    votes.userVote === false && styles.voteBtnNoText,
                  ]}
                >
                  {t('noHelpful')} ({votes.notHelpful})
                </Text>
              </Pressable>
            </View>

            {votes.userVote === true ? (
              <Text style={[styles.voteThanks, { textAlign }]}>{t('voteThanks')}</Text>
            ) : votes.userVote === false ? (
              <Text style={[styles.voteHint, { textAlign }]}>{t('voteImproveHint')}</Text>
            ) : null}
          </View>

          <AppButton
            title={t('reportWrong')}
            icon="flag-outline"
            variant={votes.userVote === false ? 'primary' : 'secondary'}
            onPress={() =>
              router.push({
                pathname: '/report-form',
                params: { procedureId: String(procedure.id) },
              })
            }
          />
          <Text style={styles.disclaimer}>{t('disclaimer')}</Text>
        </View>
      }
    />
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    notFoundWrap: {
      flex: 1,
      padding: Spacing.lg,
      backgroundColor: colors.background,
      justifyContent: 'center',
    },
    listContent: {
      padding: Spacing.lg,
      paddingBottom: Spacing.xl,
      backgroundColor: colors.background,
    },
    header: {
      gap: Spacing.md,
      marginBottom: Spacing.md,
    },
    summaryCard: {
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.lg,
      gap: Spacing.sm,
    },
    badgeRow: {
      alignItems: 'center',
    },
    badge: {
      alignItems: 'center',
      gap: 5,
      backgroundColor: colors.primary,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: Radius.pill,
    },
    badgeText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primaryContrast,
    },
    title: {
      fontSize: 21,
      fontWeight: '800',
      color: colors.text,
    },
    description: {
      fontSize: 14,
      color: colors.textMuted,
      lineHeight: 21,
    },
    metaGrid: {
      marginTop: Spacing.xs,
      backgroundColor: colors.white,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.md,
      gap: Spacing.sm,
    },
    metaRow: {
      justifyContent: 'space-between',
      gap: Spacing.md,
    },
    metaLabel: {
      fontSize: 13,
      color: colors.textMuted,
      fontWeight: '600',
    },
    metaValue: {
      fontSize: 13,
      color: colors.text,
      fontWeight: '700',
      flexShrink: 1,
      textAlign: 'right',
    },
    tipCard: {
      backgroundColor: colors.primaryLight,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.primaryDark,
      padding: Spacing.md,
      gap: Spacing.xs,
    },
    tipHeader: {
      alignItems: 'center',
      gap: 6,
    },
    tipTitle: {
      fontSize: 13,
      fontWeight: '800',
      color: colors.text,
    },
    tipText: {
      fontSize: 13,
      color: colors.text,
      lineHeight: 19,
    },
    linksCard: {
      backgroundColor: colors.white,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.md,
      gap: Spacing.sm,
    },
    cardSubTitle: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.text,
    },
    linksWrap: {
      flexWrap: 'wrap',
      gap: Spacing.sm,
    },
    linkChip: {
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: Radius.pill,
      paddingHorizontal: 12,
      paddingVertical: 7,
    },
    linkChipPressed: {
      backgroundColor: colors.primaryLight,
    },
    linkChipText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.text,
    },
    petitionCard: {
      backgroundColor: colors.white,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.md,
      gap: Spacing.sm,
    },
    petitionHeader: {
      alignItems: 'center',
      gap: 6,
    },
    petitionBody: {
      gap: Spacing.sm,
    },
    petitionText: {
      backgroundColor: colors.surface,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.md,
      fontSize: 12,
      color: colors.text,
      lineHeight: 19,
    },
    progressCard: {
      backgroundColor: colors.white,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.lg,
      gap: Spacing.sm,
    },
    progressTop: {
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    progressLabel: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
    },
    progressCount: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.primaryDark,
    },
    barTrack: {
      height: 10,
      borderRadius: Radius.pill,
      backgroundColor: colors.primaryLight,
      overflow: 'hidden',
    },
    barFill: {
      height: '100%',
      backgroundColor: colors.primary,
      borderRadius: Radius.pill,
    },
    barFillDone: {
      backgroundColor: colors.success,
    },
    allDoneRow: {
      alignItems: 'center',
      gap: Spacing.sm,
      backgroundColor: colors.successLight,
      padding: Spacing.sm,
      borderRadius: Radius.sm,
    },
    allDoneText: {
      flex: 1,
      fontSize: 13,
      fontWeight: '700',
      color: colors.success,
    },
    separator: {
      height: Spacing.md,
    },
    footer: {
      marginTop: Spacing.xl,
      gap: Spacing.md,
    },
    voteCard: {
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.lg,
      gap: Spacing.sm,
    },
    voteTitle: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.text,
    },
    voteRow: {
      gap: Spacing.sm,
    },
    voteBtn: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 10,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.white,
    },
    voteBtnYes: {
      backgroundColor: colors.successLight,
      borderColor: colors.success,
    },
    voteBtnNo: {
      backgroundColor: colors.dangerLight,
      borderColor: colors.danger,
    },
    voteBtnText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.text,
    },
    voteBtnYesText: {
      color: colors.success,
    },
    voteBtnNoText: {
      color: colors.danger,
    },
    voteThanks: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.success,
    },
    voteHint: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textMuted,
    },
    disclaimer: {
      fontSize: 12,
      color: colors.textMuted,
      textAlign: 'center',
      lineHeight: 18,
    },
  });
