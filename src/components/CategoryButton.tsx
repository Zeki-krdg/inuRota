import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { IconName } from '@/constants/categories';
import { Radius, ThemePalette } from '@/constants/theme';
import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';

interface CategoryButtonProps {
  label: string;
  icon?: IconName;
  selected: boolean;
  onPress: () => void;
}

export function CategoryButton({ label, icon, selected, onPress }: CategoryButtonProps) {
  const { row } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        { flexDirection: row },
        selected && styles.pillSelected,
        pressed && styles.pressed,
      ]}
    >
      {icon ? (
        <Ionicons
          name={icon}
          size={16}
          color={selected ? colors.primaryContrast : colors.textMuted}
        />
      ) : null}
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
    </Pressable>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    pill: {
      alignItems: 'center',
      gap: 6,
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: Radius.pill,
      backgroundColor: colors.white,
      borderWidth: 1,
      borderColor: colors.border,
    },
    pillSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primaryDark,
    },
    pressed: {
      opacity: 0.8,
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
