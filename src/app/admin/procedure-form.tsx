import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AppButton } from '@/components/AppButton';
import { CategoryButton } from '@/components/CategoryButton';
import { EmptyView, ErrorView, LoadingView } from '@/components/StateView';
import { CATEGORIES, CATEGORY_ICONS } from '@/constants/categories';
import { Radius, Spacing, ThemePalette } from '@/constants/theme';
import { useI18n } from '@/i18n/I18nProvider';
import { TKey } from '@/i18n/translations';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/theme/ThemeProvider';
import { Category, Procedure, ProcedureInput } from '@/types/Procedure';

function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export default function AdminProcedureFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const navigation = useNavigation();
  const router = useRouter();
  const { t, row, textAlign } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { isAdmin } = useAuth();

  const editId = id ? Number(id) : null;
  const isEdit = editId !== null && Number.isInteger(editId) && editId > 0;

  const [titleTr, setTitleTr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [descTr, setDescTr] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descAr, setDescAr] = useState('');
  const [category, setCategory] = useState<Category>('belgeler');
  const [keywordsText, setKeywordsText] = useState('');
  const [estimatedTime, setEstimatedTime] = useState('');
  const [fee, setFee] = useState('');
  const [source, setSource] = useState('');
  const [isPopular, setIsPopular] = useState(false);

  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    navigation.setOptions({
      title: isEdit ? t('editProcedure') : t('newProcedure'),
    });
  }, [isEdit, navigation, t]);

  const loadExisting = useCallback(async () => {
    if (!isEdit || editId === null || !isAdmin) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(null);
    try {
      const { data, error } = await supabase
        .from('procedures')
        .select('*')
        .eq('id', editId)
        .maybeSingle();

      if (error || data === null) {
        setLoadError(t('loadError'));
        return;
      }

      const proc = data as Procedure;
      setTitleTr(proc.title_tr);
      setTitleEn(proc.title_en ?? '');
      setTitleAr(proc.title_ar ?? '');
      setDescTr(proc.description_tr ?? '');
      setDescEn(proc.description_en ?? '');
      setDescAr(proc.description_ar ?? '');
      setCategory(proc.category);
      setKeywordsText(proc.keywords.join(', '));
      setEstimatedTime(proc.estimated_time ?? '');
      setFee(proc.fee ?? '');
      setSource(proc.source ?? '');
      setIsPopular(proc.is_popular);
    } catch {
      setLoadError(t('loadError'));
    } finally {
      setLoading(false);
    }
  }, [editId, isAdmin, isEdit, t]);

  useEffect(() => {
    loadExisting();
  }, [loadExisting]);

  const handleSave = async () => {
    setFormError(null);
    if (titleTr.trim().length === 0) {
      setFormError(t('required'));
      return;
    }

    const keywords = keywordsText
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    const payload: ProcedureInput = {
      title_tr: titleTr.trim(),
      title_en: emptyToNull(titleEn),
      title_ar: emptyToNull(titleAr),
      description_tr: emptyToNull(descTr),
      description_en: emptyToNull(descEn),
      description_ar: emptyToNull(descAr),
      category,
      keywords,
      estimated_time: emptyToNull(estimatedTime),
      fee: emptyToNull(fee),
      source: emptyToNull(source),
      is_popular: isPopular,
    };

    setSaving(true);
    try {
      if (isEdit && editId !== null) {
        const { error } = await supabase
          .from('procedures')
          .update(payload)
          .eq('id', editId);

        if (error) {
          setFormError(t('saveError'));
          return;
        }
      } else {
        const { error } = await supabase.from('procedures').insert(payload);
        if (error) {
          setFormError(t('saveError'));
          return;
        }
      }

      Alert.alert(t('appName'), t('saved'), [
        { text: t('ok'), onPress: () => router.back() },
      ]);
    } catch {
      setFormError(t('saveError'));
    } finally {
      setSaving(false);
    }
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

  if (loadError) {
    return <ErrorView message={loadError} onRetry={loadExisting} />;
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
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
          <Text style={[styles.label, { textAlign }]}>{t('category')}</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.catScroll}
            contentContainerStyle={[styles.catRow, { flexDirection: row }]}
          >
            {CATEGORIES.map((cat) => (
              <CategoryButton
                key={cat}
                label={t(`cat_${cat}` as TKey)}
                icon={CATEGORY_ICONS[cat]}
                selected={category === cat}
                onPress={() => setCategory(cat)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { textAlign }]}>{t('descTr')}</Text>
          <TextInput
            value={descTr}
            onChangeText={setDescTr}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            editable={!saving}
            style={[styles.input, styles.multiline, { textAlign }]}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { textAlign }]}>{t('descEn')}</Text>
          <TextInput
            value={descEn}
            onChangeText={setDescEn}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            editable={!saving}
            style={[styles.input, styles.multiline, { textAlign }]}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { textAlign }]}>{t('descAr')}</Text>
          <TextInput
            value={descAr}
            onChangeText={setDescAr}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            editable={!saving}
            style={[styles.input, styles.multiline, { textAlign: 'right' }]}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { textAlign }]}>{t('keywords')}</Text>
          <TextInput
            value={keywordsText}
            onChangeText={setKeywordsText}
            placeholder={t('keywordsHint')}
            placeholderTextColor={colors.textMuted}
            editable={!saving}
            style={[styles.input, { textAlign }]}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { textAlign }]}>{t('estimatedTime')}</Text>
          <TextInput
            value={estimatedTime}
            onChangeText={setEstimatedTime}
            placeholder="1-2 gün"
            placeholderTextColor={colors.textMuted}
            editable={!saving}
            style={[styles.input, { textAlign }]}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { textAlign }]}>{t('fee')}</Text>
          <TextInput
            value={fee}
            onChangeText={setFee}
            placeholder="Ücretsiz"
            placeholderTextColor={colors.textMuted}
            editable={!saving}
            style={[styles.input, { textAlign }]}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { textAlign }]}>{t('source')}</Text>
          <TextInput
            value={source}
            onChangeText={setSource}
            placeholder="Öğrenci İşleri Daire Başkanlığı"
            placeholderTextColor={colors.textMuted}
            editable={!saving}
            style={[styles.input, { textAlign }]}
          />
        </View>

        <View style={[styles.switchRow, { flexDirection: row }]}>
          <Text style={styles.switchLabel}>{t('isPopular')}</Text>
          <Switch
            value={isPopular}
            onValueChange={setIsPopular}
            disabled={saving}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={isPopular ? colors.primaryDark : colors.white}
          />
        </View>

        {formError ? (
          <View style={styles.errorBox}>
            <Text style={[styles.errorText, { textAlign }]}>{formError}</Text>
          </View>
        ) : null}

        <AppButton
          title={saving ? t('saving') : t('save')}
          icon="save-outline"
          loading={saving}
          disabled={saving}
          onPress={handleSave}
        />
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
      gap: Spacing.md,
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
      backgroundColor: colors.surface,
      paddingHorizontal: Spacing.md,
      paddingVertical: 10,
      fontSize: 14,
      color: colors.text,
    },
    multiline: {
      minHeight: 80,
    },
    catScroll: {
      flexGrow: 0,
    },
    catRow: {
      gap: Spacing.sm,
    },
    switchRow: {
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surface,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.md,
    },
    switchLabel: {
      flex: 1,
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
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
