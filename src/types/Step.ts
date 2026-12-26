import { Unit } from './Unit';

export interface Step {
  id: number;
  procedure_id: number;
  step_order: number;
  title_tr: string;
  title_en: string | null;
  title_ar: string | null;
  documents_tr: string | null;
  documents_en: string | null;
  documents_ar: string | null;
  unit_id: number | null;
  created_at: string;
}

// select('*, units(*)') ile birimle birlikte gelir
export interface StepWithUnit extends Step {
  units: Unit | null;
}

export type StepInput = Omit<Step, 'id' | 'created_at'>;
