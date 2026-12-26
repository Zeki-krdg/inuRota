import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useMemo, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing, ThemePalette } from '@/constants/theme';
import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';

import { AppButton } from './AppButton';

interface PhotoSelectorProps {
  imageUri: string | null;
  onSelect: (uri: string | null, base64?: string | null) => void;
  disabled?: boolean;
}

export function PhotoSelector({ imageUri, onSelect, disabled = false }: PhotoSelectorProps) {
  const { t, row, textAlign } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [cameraPermission, requestCameraPermission] = ImagePicker.useCameraPermissions();
  const [cameraDenied, setCameraDenied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const pickFromGallery = async () => {
    setError(null);
    setCameraDenied(false);
    setBusy(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        base64: true,
      });
      if (result.canceled) {
        return;
      }
      const asset = result.assets[0];
      if (asset?.uri) {
        onSelect(asset.uri, asset.base64 ?? null);
      }
    } catch {
      setError(t('photoError'));
    } finally {
      setBusy(false);
    }
  };

  const takePhoto = async () => {
    setError(null);
    if (!cameraPermission) {
      return;
    }

    if (!cameraPermission.granted) {
      const response = await requestCameraPermission();
      if (!response.granted) {
        setCameraDenied(true);
        return;
      }
    }

    setCameraDenied(false);
    setBusy(true);
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        base64: true,
      });
      if (result.canceled) {
        return;
      }
      const asset = result.assets[0];
      if (asset?.uri) {
        onSelect(asset.uri, asset.base64 ?? null);
      }
    } catch {
      setError(t('cameraError'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { textAlign }]}>{t('photo')}</Text>
      <Text style={[styles.hint, { textAlign }]}>{t('photoHint')}</Text>

      <View style={[styles.buttonRow, { flexDirection: row }]}>
        <AppButton
          title={t('takePhoto')}
          icon="camera-outline"
          variant="primary"
          compact
          disabled={disabled || busy || cameraPermission === null}
          onPress={takePhoto}
          style={styles.flexBtn}
        />
        <AppButton
          title={t('pickFromGallery')}
          icon="images-outline"
          variant="secondary"
          compact
          disabled={disabled || busy}
          onPress={pickFromGallery}
          style={styles.flexBtn}
        />
      </View>

      {cameraDenied ? (
        <View style={styles.deniedBox}>
          <Text style={[styles.deniedTitle, { textAlign }]}>{t('cameraDenied')}</Text>
          <Text style={[styles.deniedHint, { textAlign }]}>
            {t('cameraDeniedHint')} {t('orGallery')}
          </Text>
          <View style={[styles.buttonRow, { flexDirection: row }]}>
            <AppButton
              title={t('askAgain')}
              variant="secondary"
              compact
              onPress={takePhoto}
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

      {error ? <Text style={[styles.errorText, { textAlign }]}>{error}</Text> : null}

      {imageUri ? (
        <View style={styles.previewWrap}>
          <Image
            source={{ uri: imageUri }}
            style={styles.previewImage}
            contentFit="cover"
          />
          <AppButton
            title={t('removePhoto')}
            icon="trash-outline"
            variant="ghost"
            compact
            disabled={disabled || busy}
            onPress={() => onSelect(null, null)}
          />
        </View>
      ) : (
        <View style={styles.placeholder}>
          <Ionicons name="image-outline" size={28} color={colors.textMuted} />
          <Text style={styles.placeholderText}>{t('noPhoto')}</Text>
        </View>
      )}
    </View>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    container: {
      gap: Spacing.sm,
    },
    label: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
    },
    hint: {
      fontSize: 12,
      color: colors.textMuted,
      lineHeight: 18,
    },
    buttonRow: {
      gap: Spacing.sm,
    },
    flexBtn: {
      flex: 1,
    },
    deniedBox: {
      backgroundColor: colors.surface,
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
    errorText: {
      fontSize: 13,
      color: colors.danger,
      fontWeight: '600',
    },
    previewWrap: {
      gap: Spacing.sm,
    },
    previewImage: {
      width: '100%',
      height: 210,
      borderRadius: Radius.md,
      backgroundColor: colors.surface,
    },
    placeholder: {
      height: 110,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: colors.border,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
      gap: Spacing.xs,
    },
    placeholderText: {
      fontSize: 13,
      color: colors.textMuted,
    },
  });
