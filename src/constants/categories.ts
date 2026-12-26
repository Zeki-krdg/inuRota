import Ionicons from '@expo/vector-icons/Ionicons';
import { ComponentProps } from 'react';

import { Category } from '@/types/Procedure';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export const CATEGORIES: Category[] = ['belgeler', 'kart', 'staj', 'ders_kaydi', 'burs'];

export const CATEGORY_ICONS: Record<Category, IconName> = {
  belgeler: 'document-text-outline',
  kart: 'card-outline',
  staj: 'briefcase-outline',
  ders_kaydi: 'school-outline',
  burs: 'cash-outline',
};
