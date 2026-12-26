// Alan adlari Supabase sutun adlariyla birebir aynidir (Hafta 9).
export type Category = 'belgeler' | 'kart' | 'staj' | 'ders_kaydi' | 'burs';

export interface Procedure {
  id: number;
  title_tr: string;
  title_en: string | null;
  title_ar: string | null;
  description_tr: string | null;
  description_en: string | null;
  description_ar: string | null;
  category: Category;
  keywords: string[];
  estimated_time: string | null;
  fee: string | null;
  source: string | null;
  is_popular: boolean;
  updated_at: string;
  created_at: string;
}

// Liste ekraninda adim sayisiyla birlikte gelir: select('*, steps(count)')
export interface ProcedureListItem extends Procedure {
  steps: { count: number }[];
}

// Yeni kayit / guncelleme icin gonderilen alanlar
export type ProcedureInput = Omit<Procedure, 'id' | 'updated_at' | 'created_at'>;
