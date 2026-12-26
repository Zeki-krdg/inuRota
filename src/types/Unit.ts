export interface Unit {
  id: number;
  name_tr: string;
  name_en: string | null;
  name_ar: string | null;
  building: string;
  floor: string | null;
  latitude: number;
  longitude: number;
  opens_at: string; // "08:30"
  closes_at: string; // "17:00"
  phone?: string | null;
  is_faculty?: boolean;
  created_at: string;
}
