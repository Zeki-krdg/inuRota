export type ReportStatus = 'open' | 'reviewing' | 'resolved';

export interface Report {
  id: number;
  user_id: string;
  procedure_id: number | null;
  message: string;
  photo_path: string | null;
  latitude: number | null;
  longitude: number | null;
  status: ReportStatus;
  created_at: string;
}

export interface ReportWithProcedure extends Report {
  procedures: { title_tr: string; title_en: string | null; title_ar: string | null } | null;
}

export interface Coords {
  latitude: number;
  longitude: number;
}
