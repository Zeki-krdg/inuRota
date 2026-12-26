import Ionicons from '@expo/vector-icons/Ionicons';
import * as Location from 'expo-location';
import { useMemo, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing, ThemePalette } from '@/constants/theme';
import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { Coords } from '@/types/Report';

import { AppButton } from './AppButton';

type LocationStatus = 'idle' | 'loading' | 'success' | 'denied' | 'error';

interface LocationPickerProps {
  coords: Coords | null;
  onChange: (coords: Coords | null) => void;
  disabled?: boolean;
}

export function LocationPicker({ coords, onChange, disabled = false }: LocationPickerProps) {
  const { t, row, textAlign } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [status, setStatus] = useState<LocationStatus>(coords ? 'success' : 'idle');

  const fetchLocation = async () => {
    setStatus('loading');
    try {
      const { status: permission } = await Location.requestForegroundPermissionsAsync();
      if (permission !== 'granted') {
        setStatus('denied');
        return;
      }

      const enabled = await Location.hasServicesEnabledAsync();
      if (!enabled) {
        setStatus('error');
        return;
      }

      const position = await Location.getCurrentPositionAsync({});
      onChange({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { textAlign }]}>{t('locationOptional')}</Text>
      <Text style={[styles.hint, { textAlign }]}>{t('locationOptionalHint')}</Text>

      <AppButton
        title={
          status === 'loading'
            ? t('gettingLocation')
            : coords
              ? t('refreshLocation')
              : t('getLocation')
        }
        icon="location-outline"
        variant="secondary"
        compact
        loading={status === 'loading'}
        disabled={disabled || status === 'loading'}
        onPress={fetchLocation}
      />

      {status === 'denied' ? (
        <View style={styles.deniedBox}>
          <Text style={[styles.deniedTitle, { textAlign }]}>{t('locationDenied')}</Text>
          <Text style={[styles.deniedHint, { textAlign }]}>{t('locationDeniedHint')}</Text>
          <View style={[styles.buttonRow, { flexDirection: row }]}>
            <AppButton
              title={t('askAgain')}
              variant="secondary"
              compact
              onPress={fetchLocation}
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

      {status === 'error' ? (
        <View style={styles.errorBox}>
          <Text style={[styles.errorText, { textAlign }]}>{t('locationError')}</Text>
          <AppButton title={t('retry')} variant="secondary" compact onPress={fetchLocation} />
        </View>
      ) : null}

      {coords ? (
        <View style={styles.coordsCard}>
          <View style={[styles.coordsHeader, { flexDirection: row }]}>
            <Ionicons name="checkmark-circle" size={18} color={colors.success} />
            <Text style={styles.coordsTitle}>{t('yourLocation')}</Text>
          </View>
          <Text style={[styles.coordsValue, { textAlign }]}>
            {coords.latitude.toFixed(6)}, {coords.longitude.toFixed(6)}
          </Text>
          <AppButton
            title={t('removeLocation')}
            icon="close-circle-outline"
            variant="ghost"
            compact
            disabled={disabled}
            onPress={() => {
              onChange(null);
              setStatus('idle');
            }}
          />
        </View>
      ) : null}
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
    coordsCard: {
      backgroundColor: colors.surface,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.md,
      gap: Spacing.xs,
    },
    coordsHeader: {
      alignItems: 'center',
      gap: 6,
    },
    coordsTitle: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.text,
    },
    coordsValue: {
      fontSize: 13,
      color: colors.textMuted,
      fontVariant: ['tabular-nums'],
    },
  });
