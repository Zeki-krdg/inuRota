import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing, ThemePalette } from '@/constants/theme';
import { useI18n } from '@/i18n/I18nProvider';
import { LANGS } from '@/i18n/translations';
import { useTheme } from '@/theme/ThemeProvider';

export function LanguageSwitcher() {
  const { lang, setLang } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      {LANGS.map((item) => {
        const selected = item.code === lang;
        return (
          <Pressable
            key={item.code}
            onPress={() => setLang(item.code)}
            style={[styles.pill, selected && styles.pillSelected]}
          >
            <Text style={[styles.label, selected && styles.labelSelected]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      gap: Spacing.sm,
    },
    pill: {
      flex: 1,
      paddingVertical: 9,
      paddingHorizontal: Spacing.md,
      borderRadius: Radius.pill,
      backgroundColor: colors.white,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
    },
    pillSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primaryDark,
    },
    label: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textMuted,
    },
    labelSelected: {
      color: colors.primaryContrast,
      fontWeight: '700',
    },
  });
