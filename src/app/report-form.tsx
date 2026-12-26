import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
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
import { LocationPicker } from '@/components/LocationPicker';
import { PhotoSelector } from '@/components/PhotoSelector';
import { ErrorView, LoadingView } from '@/components/StateView';
import { Radius, Spacing, ThemePalette } from '@/constants/theme';
import { pick, useI18n } from '@/i18n/I18nProvider';
import { useAuth } from '@/lib/auth';
import { deleteReportPhoto, getPhotoUrl, isLocalUri, uploadReportPhoto } from '@/lib/photos';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/theme/ThemeProvider';
import { Procedure } from '@/types/Procedure';
import { Coords, Report } from '@/types/Report';

export default function ReportFormScreen() {
  const { procedureId, reportId } = useLocalSearchParams<{
    procedureId?: string;
    reportId?: string;
  }>();
  const navigation = useNavigation();
  const router = useRouter();
  const { lang, t, row, textAlign } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { session } = useAuth();

  const editId = reportId ? Number(reportId) : null;
  const isEdit = editId !== null && Number.isInteger(editId) && editId > 0;

  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [selectedProcedureId, setSelectedProcedureId] = useState<number | null>(
    procedureId && Number.isInteger(Number(procedureId)) ? Number(procedureId) : null
  );
  const [message, setMessage] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [originalPhotoPath, setOriginalPhotoPath] = useState<string | null>(null);
  const [photoRemoved, setPhotoRemoved] = useState(false);
  const [coords, setCoords] = useState<Coords | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    navigation.setOptions({
      title: isEdit ? t('editReport') : t('newReport'),
    });
  }, [isEdit, navigation, t]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const procRes = await supabase
        .from('procedures')
        .select('*')
        .order('title_tr', { ascending: true });

      if (procRes.error) {
        setLoadError(t('loadError'));
        return;
      }
      setProcedures((procRes.data ?? []) as Procedure[]);

      if (isEdit && editId !== null) {
        const { data, error: repError } = await supabase
          .from('reports')
          .select('*')
          .eq('id', editId)
          .maybeSingle();

        if (repError || data === null) {
          setLoadError(t('loadError'));
          return;
        }

        const existing = data as Report;
        setSelectedProcedureId(existing.procedure_id);
        setMessage(existing.message);
        if (existing.latitude !== null && existing.longitude !== null) {
          setCoords({ latitude: existing.latitude, longitude: existing.longitude });
        }
        if (existing.photo_path) {
          setOriginalPhotoPath(existing.photo_path);
          const signedUrl = await getPhotoUrl(existing.photo_path);
          setPhotoUri(signedUrl);
        }
      }
    } catch {
      setLoadError(t('loadError'));
    } finally {
      setLoading(false);
    }
  }, [editId, isEdit, t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePhotoSelect = (uri: string | null, base64?: string | null) => {
    setPhotoUri(uri);
    setPhotoBase64(base64 ?? null);
    if (uri === null) {
      setPhotoRemoved(true);
    } else {
      setPhotoRemoved(false);
    }
  };

  const handleSubmit = async () => {
    setFormError(null);
    const trimmed = message.trim();
    if (trimmed.length === 0) {
      setFormError(t('messageRequired'));
      return;
    }

    const userId = session?.user.id;
    if (!userId) {
      setFormError(t('saveError'));
      return;
    }

    setSaving(true);
    let uploadedNewPath: string | null = null;

    try {
      let finalPhotoPath: string | null = originalPhotoPath;

      if (photoUri && isLocalUri(photoUri)) {
        try {
          uploadedNewPath = await uploadReportPhoto(userId, photoUri, photoBase64);
          finalPhotoPath = uploadedNewPath;
        } catch (err) {
          const detail = err instanceof Error ? err.message : '';
          setFormError(
            detail ? `${t('photoUploadError')} (${detail})` : t('photoUploadError')
          );
          return;
        }
      } else if (photoRemoved || photoUri === null) {
        finalPhotoPath = null;
      }

      if (isEdit && editId !== null) {
        const { error: updateError } = await supabase
          .from('reports')
          .update({
            procedure_id: selectedProcedureId,
            message: trimmed,
            photo_path: finalPhotoPath,
            latitude: coords ? coords.latitude : null,
            longitude: coords ? coords.longitude : null,
          })
          .eq('id', editId);

        if (updateError) {
          if (uploadedNewPath) {
            await deleteReportPhoto(uploadedNewPath).catch(() => {});
          }
          setFormError(t('saveError'));
          return;
        }

        if (originalPhotoPath && originalPhotoPath !== finalPhotoPath) {
          await deleteReportPhoto(originalPhotoPath).catch(() => {});
        }

        Alert.alert(t('appName'), t('reportUpdated'), [
          { text: t('ok'), onPress: () => router.back() },
        ]);
      } else {
        const { error: insertError } = await supabase.from('reports').insert({
          user_id: userId,
          procedure_id: selectedProcedureId,
          message: trimmed,
          photo_path: finalPhotoPath,
          latitude: coords ? coords.latitude : null,
          longitude: coords ? coords.longitude : null,
        });

        if (insertError) {
          if (uploadedNewPath) {
            await deleteReportPhoto(uploadedNewPath).catch(() => {});
          }
          setFormError(t('saveError'));
          return;
        }

        Alert.alert(t('appName'), t('reportSaved'), [
          { text: t('ok'), onPress: () => router.back() },
        ]);
      }
    } catch {
      setFormError(t('saveError'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingView />;
  }

  if (loadError) {
    return <ErrorView message={loadError} onRetry={loadData} />;
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.section}>
          <Text style={[styles.label, { textAlign }]}>{t('relatedProcedure')}</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chipScroll}
            contentContainerStyle={[styles.chipRow, { flexDirection: row }]}
          >
            <Pressable
              disabled={saving}
              onPress={() => setSelectedProcedureId(null)}
              style={[styles.chip, selectedProcedureId === null && styles.chipSelected]}
            >
              <Text
                style={[
                  styles.chipText,
                  selectedProcedureId === null && styles.chipTextSelected,
                ]}
              >
                {t('general')}
              </Text>
            </Pressable>

            {procedures.map((proc) => {
              const selected = selectedProcedureId === proc.id;
              return (
                <Pressable
                  key={proc.id}
                  disabled={saving}
                  onPress={() => setSelectedProcedureId(proc.id)}
                  style={[styles.chip, selected && styles.chipSelected]}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                    {pick(lang, proc.title_tr, proc.title_en, proc.title_ar)}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { textAlign }]}>{t('message')} *</Text>
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder={t('messagePlaceholder')}
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            editable={!saving}
            style={[styles.textarea, { textAlign }]}
          />
        </View>

        <View style={styles.card}>
          <PhotoSelector
            imageUri={photoUri}
            onSelect={handlePhotoSelect}
            disabled={saving}
          />
        </View>

        <View style={styles.card}>
          <LocationPicker
            coords={coords}
            onChange={setCoords}
            disabled={saving}
          />
        </View>

        {formError ? (
          <View style={styles.errorBox}>
            <Text style={[styles.errorText, { textAlign }]}>{formError}</Text>
          </View>
        ) : null}

        <AppButton
          title={saving ? t('saving') : isEdit ? t('update') : t('send')}
          icon={isEdit ? 'save-outline' : 'send-outline'}
          loading={saving}
          disabled={saving}
          onPress={handleSubmit}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    flex: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      padding: Spacing.lg,
      paddingBottom: Spacing.xl,
      gap: Spacing.lg,
    },
    section: {
      gap: Spacing.sm,
    },
    label: {
      fontSize: 14,
      fontWeight: '700',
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
    textarea: {
      minHeight: 105,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: Radius.md,
      backgroundColor: colors.surface,
      padding: Spacing.md,
      fontSize: 15,
      color: colors.text,
    },
    card: {
      backgroundColor: colors.white,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.lg,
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
