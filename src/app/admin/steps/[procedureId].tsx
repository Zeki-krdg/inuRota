import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AppButton } from '@/components/AppButton';
import { EmptyView, ErrorView, LoadingView } from '@/components/StateView';
import { Radius, Spacing, ThemePalette } from '@/constants/theme';
import { pick, useI18n } from '@/i18n/I18nProvider';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/theme/ThemeProvider';
import { Procedure } from '@/types/Procedure';
import { StepInput, StepWithUnit } from '@/types/Step';
import { Unit } from '@/types/Unit';

function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export default function AdminStepsScreen() {
  const { procedureId } = useLocalSearchParams<{ procedureId: string }>();
  const router = useRouter();
  const { lang, t, row, textAlign } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { isAdmin } = useAuth();

  const procId = Number(procedureId);

  const [procedure, setProcedure] = useState<Procedure | null>(null);
  const [steps, setSteps] = useState<StepWithUnit[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingStepId, setEditingStepId] = useState<number | null>(null);
  const [stepOrder, setStepOrder] = useState('1');
  const [titleTr, setTitleTr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [docsTr, setDocsTr] = useState('');
  const [docsEn, setDocsEn] = useState('');
  const [docsAr, setDocsAr] = useState('');
  const [unitId, setUnitId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const resetForm = useCallback((nextOrder: number) => {
    setEditingStepId(null);
    setStepOrder(String(nextOrder));
    setTitleTr('');
    setTitleEn('');
    setTitleAr('');
    setDocsTr('');
    setDocsEn('');
    setDocsAr('');
    setUnitId(null);
    setFormError(null);
  }, []);

  const loadAll = useCallback(async (): Promise<number | null> => {
    if (!isAdmin) {
      setLoading(false);
      return null;
    }
    if (!Number.isInteger(procId) || procId <= 0) {
      setError(t('notFound'));
      setLoading(false);
      return null;
    }

    setLoading(true);
    setError(null);
    try {
      const [procRes, stepsRes, unitsRes] = await Promise.all([
        supabase.from('procedures').select('*').eq('id', procId).maybeSingle(),
        supabase
          .from('steps')
          .select('*, units(*)')
          .eq('procedure_id', procId)
          .order('step_order', { ascending: true }),
        supabase.from('units').select('*').order('name_tr', { ascending: true }),
      ]);

      if (procRes.error || stepsRes.error || unitsRes.error || procRes.data === null) {
        setError(t('loadError'));
        return null;
      }

      const loadedSteps = (stepsRes.data ?? []) as StepWithUnit[];
      setProcedure(procRes.data as Procedure);
      setSteps(loadedSteps);
      setUnits((unitsRes.data ?? []) as Unit[]);
      setStepOrder(String(loadedSteps.length + 1));
      return loadedSteps.length;
    } catch {
      setError(t('loadError'));
      return null;
    } finally {
      setLoading(false);
    }
  }, [isAdmin, procId, t]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const startEdit = (step: StepWithUnit) => {
    setEditingStepId(step.id);
    setStepOrder(String(step.step_order));
    setTitleTr(step.title_tr);
    setTitleEn(step.title_en ?? '');
    setTitleAr(step.title_ar ?? '');
    setDocsTr(step.documents_tr ?? '');
    setDocsEn(step.documents_en ?? '');
    setDocsAr(step.documents_ar ?? '');
    setUnitId(step.unit_id);
    setFormError(null);
  };

  const handleSaveStep = async () => {
    setFormError(null);
    const parsedOrder = Number.parseInt(stepOrder.trim(), 10);
    if (!Number.isInteger(parsedOrder) || parsedOrder <= 0) {
      setFormError(t('orderInvalid'));
      return;
    }
    if (titleTr.trim().length === 0) {
      setFormError(t('required'));
      return;
    }

    const payload: StepInput = {
      procedure_id: procId,
      step_order: parsedOrder,
      title_tr: titleTr.trim(),
      title_en: emptyToNull(titleEn),
      title_ar: emptyToNull(titleAr),
      documents_tr: emptyToNull(docsTr),
      documents_en: emptyToNull(docsEn),
      documents_ar: emptyToNull(docsAr),
      unit_id: unitId,
    };

    setSaving(true);
    try {
      if (editingStepId !== null) {
        const { error: updateError } = await supabase
          .from('steps')
          .update(payload)
          .eq('id', editingStepId);

        if (updateError) {
          setFormError(t('saveError'));
          return;
        }
      } else {
        const { error: insertError } = await supabase.from('steps').insert(payload);
        if (insertError) {
          setFormError(t('saveError'));
          return;
        }
      }

      const count = await loadAll();
      resetForm((count ?? steps.length) + 1);
    } catch {
      setFormError(t('saveError'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStep = (step: StepWithUnit) => {
    Alert.alert(t('deleteConfirmTitle'), t('deleteConfirmMsg'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          setDeletingId(step.id);
          try {
            const { error: delError } = await supabase
              .from('steps')
              .delete()
              .eq('id', step.id);

            if (delError) {
              Alert.alert(t('appName'), t('deleteError'));
              return;
            }

            if (editingStepId === step.id) {
              resetForm(Math.max(1, steps.length));
            }
            setSteps((prev) => prev.filter((item) => item.id !== step.id));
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

  if (loading) {
    return <LoadingView />;
  }

  if (error || procedure === null) {
    return <ErrorView message={error ?? t('notFound')} onRetry={loadAll} />;
  }

  const procTitle = pick(lang, procedure.title_tr, procedure.title_en, procedure.title_ar);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.procBanner}>
          <Text style={[styles.procTitle, { textAlign }]}>{procTitle}</Text>
          <Text style={[styles.procMeta, { textAlign }]}>
            {t('stepCount', { count: steps.length })}
          </Text>
        </View>

        {steps.length === 0 ? (
          <EmptyView icon="list-outline" message={t('noSteps')} />
        ) : (
          <View style={styles.stepList}>
            {steps.map((step) => {
              const title = pick(lang, step.title_tr, step.title_en, step.title_ar);
              const unitName = step.units
                ? pick(lang, step.units.name_tr, step.units.name_en, step.units.name_ar)
                : t('online');
              const isDeleting = deletingId === step.id;

              return (
                <View key={step.id} style={styles.stepCard}>
                  <View style={[styles.stepTop, { flexDirection: row }]}>
                    <View style={styles.orderBadge}>
                      <Text style={styles.orderText}>{step.step_order}</Text>
                    </View>
                    <View style={styles.stepBody}>
                      <Text style={[styles.stepTitle, { textAlign }]}>{title}</Text>
                      <Text style={[styles.stepUnit, { textAlign }]}>{unitName}</Text>
                    </View>
                  </View>

                  <View style={[styles.actions, { flexDirection: row }]}>
                    <AppButton
                      title={t('edit')}
                      icon="create-outline"
                      variant="secondary"
                      compact
                      disabled={isDeleting || saving}
                      onPress={() => startEdit(step)}
                      style={styles.flexBtn}
                    />
                    <AppButton
                      title={t('delete')}
                      icon="trash-outline"
                      variant="danger"
                      compact
                      loading={isDeleting}
                      disabled={isDeleting || saving}
                      onPress={() => handleDeleteStep(step)}
                      style={styles.flexBtn}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.formCard}>
          <Text style={[styles.formTitle, { textAlign }]}>
            {editingStepId !== null ? t('editStep') : t('newStep')}
          </Text>

          <View style={styles.field}>
            <Text style={[styles.label, { textAlign }]}>{t('stepOrder')}</Text>
            <TextInput
              value={stepOrder}
              onChangeText={setStepOrder}
              keyboardType="number-pad"
              editable={!saving}
              style={[styles.input, { textAlign }]}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { textAlign }]}>{t('titleTr')}</Text>
            <TextInput
              value={titleTr}
              onChangeText={setTitleTr}
              editable={!saving}
              style={[styles.input, { textAlign }]}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { textAlign }]}>{t('titleEn')}</Text>
            <TextInput
              value={titleEn}
              onChangeText={setTitleEn}
              editable={!saving}
              style={[styles.input, { textAlign }]}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { textAlign }]}>{t('titleAr')}</Text>
            <TextInput
              value={titleAr}
              onChangeText={setTitleAr}
              editable={!saving}
              style={[styles.input, { textAlign: 'right' }]}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { textAlign }]}>{t('docsTr')}</Text>
            <TextInput
              value={docsTr}
              onChangeText={setDocsTr}
              editable={!saving}
              style={[styles.input, { textAlign }]}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { textAlign }]}>{t('docsEn')}</Text>
            <TextInput
              value={docsEn}
              onChangeText={setDocsEn}
              editable={!saving}
              style={[styles.input, { textAlign }]}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { textAlign }]}>{t('docsAr')}</Text>
            <TextInput
              value={docsAr}
              onChangeText={setDocsAr}
              editable={!saving}
              style={[styles.input, { textAlign: 'right' }]}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { textAlign }]}>{t('unit')}</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipScroll}
              contentContainerStyle={[styles.chipRow, { flexDirection: row }]}
            >
              <Pressable
                disabled={saving}
                onPress={() => setUnitId(null)}
                style={[styles.chip, unitId === null && styles.chipSelected]}
              >
                <Text style={[styles.chipText, unitId === null && styles.chipTextSelected]}>
                  {t('noUnitOption')}
                </Text>
              </Pressable>

              {units.map((u) => {
                const selected = unitId === u.id;
                return (
                  <Pressable
                    key={u.id}
                    disabled={saving}
                    onPress={() => setUnitId(u.id)}
                    style={[styles.chip, selected && styles.chipSelected]}
                  >
                    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                      {pick(lang, u.name_tr, u.name_en, u.name_ar)}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {formError ? (
            <View style={styles.errorBox}>
              <Text style={[styles.errorText, { textAlign }]}>{formError}</Text>
            </View>
          ) : null}

          <View style={[styles.actions, { flexDirection: row }]}>
            <AppButton
              title={saving ? t('saving') : editingStepId !== null ? t('update') : t('add')}
              icon={editingStepId !== null ? 'save-outline' : 'add-outline'}
              loading={saving}
              disabled={saving}
              onPress={handleSaveStep}
              style={styles.flexBtn}
            />
            {editingStepId !== null ? (
              <AppButton
                title={t('cancel')}
                variant="secondary"
                disabled={saving}
                onPress={() => resetForm(steps.length + 1)}
              />
            ) : null}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
    flex: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      padding: Spacing.lg,
      paddingBottom: Spacing.xl,
      gap: Spacing.lg,
    },
    procBanner: {
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.lg,
      gap: 4,
    },
    procTitle: {
      fontSize: 17,
      fontWeight: '800',
      color: colors.text,
    },
    procMeta: {
      fontSize: 13,
      color: colors.textMuted,
    },
    stepList: {
      gap: Spacing.md,
    },
    stepCard: {
      backgroundColor: colors.white,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.md,
      gap: Spacing.sm,
    },
    stepTop: {
      alignItems: 'center',
      gap: Spacing.md,
    },
    orderBadge: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    orderText: {
      fontSize: 13,
      fontWeight: '800',
      color: colors.primaryContrast,
    },
    stepBody: {
      flex: 1,
      gap: 2,
    },
    stepTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
    },
    stepUnit: {
      fontSize: 12,
      color: colors.textMuted,
    },
    formCard: {
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.primaryDark,
      padding: Spacing.lg,
      gap: Spacing.md,
    },
    formTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: colors.text,
    },
    field: {
      gap: 6,
    },
    label: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.text,
    },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: Radius.md,
      backgroundColor: colors.white,
      paddingHorizontal: Spacing.md,
      paddingVertical: 10,
      fontSize: 14,
      color: colors.text,
    },
    chipScroll: {
      flexGrow: 0,
    },
    chipRow: {
      gap: Spacing.sm,
    },
    chip: {
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: Radius.pill,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.white,
    },
    chipSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primaryDark,
    },
    chipText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textMuted,
    },
    chipTextSelected: {
      color: colors.primaryContrast,
      fontWeight: '700',
    },
    actions: {
      gap: Spacing.sm,
    },
    flexBtn: {
      flex: 1,
    },
    errorBox: {
      backgroundColor: colors.dangerLight,
      borderRadius: Radius.sm,
      padding: Spacing.md,
    },
    errorText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.danger,
    },
  });
