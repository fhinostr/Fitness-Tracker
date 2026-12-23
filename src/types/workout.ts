export type SplitVariant = 'PPL_UL_5DAY' | 'BENCH_2DAY' | 'UL_UL_4DAY';

export type ProtocolId =
  | 'bench_275'
  | 'optimal_intensity'
  | 'mens_express'
  | 'womens_express'
  | 'home_workout';

export type ProtocolTrack = 'strength' | 'hypertrophy';

export type PhaseId =
  | 'phase_1_accumulation'
  | 'phase_2_intensification'
  | 'phase_3_peaking';

export type ExerciseCategory =
  | 'warmup'
  | 'primary_bench'
  | 'secondary_compound'
  | 'accessory'
  | 'superset'
  | 'pre_exhaust'
  | 'cardio'
  | 'recovery';

export interface ProgramMetadata {
  program_id: string;
  name: string;
  version: string;
  baseline_working_summary: string;
  baseline_1rm_lbs: number;
  target_1rm_lbs: number;
  secondary_target: string;
  unit_preference: 'lbs';
  microcycles_count: number;
  max_session_duration_minutes: number;
  source_doc_url: string;
}

export interface PhaseInfo {
  phase_id: PhaseId;
  program_id: string;
  number: 1 | 2 | 3;
  short_name: string;
  name: string;
  week_range: [number, number];
  objective: string;
}

export interface SetPrescription {
  set_index: number;
  is_warmup?: boolean;
  label?: string;
  target_reps_display: string; // e.g. "4", "5-8", "12-15", "10/leg"
  target_reps_min: number;
  target_reps_max: number;
  target_weight_lbs: number | null; // null when RPE/RIR auto-regulated
  intensity_label: string; // e.g. "80%", "RPE 8 · 1-2 RIR"
  pause_seconds?: number;
}

export interface ExercisePrescription {
  id: string; // unique across week + split + day + exercise
  name: string;
  category: ExerciseCategory;
  is_primary_bench?: boolean;
  is_optional?: boolean;
  superset_badge?: string; // e.g. "Superset A1", "Superset A2"
  pre_exhaust_order?: 1 | 2;
  sets_summary: string; // e.g. "3 sets × 4 reps" or "1 warm-up + 3 working × 5–8 reps"
  working_sets_count: number;
  reps_summary: string; // e.g. "4 reps", "5–8 reps"
  load_summary: string; // e.g. "185 lbs (80%)" or "RPE 8–9 · 1–2 RIR"
  rest_display: string; // e.g. "3–4 min", "60–90 sec"
  rest_seconds: number;
  execution_cue: string;
  sets: SetPrescription[];
}

export interface CardioPrescription {
  id: string;
  title: string;
  zone: 'Zone2' | 'Zone4_5_HIIT';
  placement: 'PostLift' | 'RestDay';
  duration_display: string;
  duration_minutes: number;
  modalities: string;
  hr_target_bpm?: [number, number];
  rule_note: string;
  is_optional: boolean;
}

export interface DayWorkout {
  session_id: string;
  week_number: number;
  day_number: number; // 1..7 (or 1..2 in BENCH_2DAY)
  day_label: string; // e.g. "Day 1"
  title: string; // e.g. "Push · Heavy Bench"
  subtitle: string;
  phase_id: PhaseId;
  is_rest_day: boolean;
  max_duration_minutes?: number;
  recommended_rest_hours_after?: number;
  exercises: ExercisePrescription[];
  cardio?: CardioPrescription;
}

export interface LoggedSetState {
  completed: boolean;
  actual_weight_lbs: string;
  actual_reps: string;
  actual_rpe?: string;
  completed_at?: string;
}

export interface ExerciseVerification {
  verified: boolean;
  skipped?: boolean;
  verified_at?: string;
  sets: Record<number, LoggedSetState>;
  notes?: string;
}

export interface CardioVerification {
  verified: boolean;
  skipped?: boolean;
  verified_at?: string;
  modality: string;
  duration_minutes: string;
  avg_hr_bpm: string;
}

export interface ExerciseSubstitution {
  name: string;
  recommendedWorkingLbs: number | null;
  unitHint?: string; // e.g. "each DB", "cable", "machine", "barbell"
}

export interface WorkoutStoreState {
  protocolVersion?: number;
  protocolId: ProtocolId;
  protocolTrack: ProtocolTrack;
  splitVariant: SplitVariant;
  selectedWeek: number;
  selectedDay: number;
  programStartDate: string; // ISO YYYY-MM-DD (Monday of Week 1)
  lastAutoSyncedDate?: string; // ISO YYYY-MM-DD so each new day auto-opens today's workout
  theme: 'dark' | 'light';
  exercises: Record<string, ExerciseVerification>;
  substitutions: Record<string, ExerciseSubstitution>;
  exerciseOrders?: Record<string, string[]>;
  cardio: Record<string, CardioVerification>;
  sessionNotes: Record<string, string>;
}

export interface ExerciseSetLog {
  set_index: number;
  target_reps: number;
  actual_reps: number;
  target_weight_lbs: number;
  actual_weight_lbs: number;
  actual_rpe?: number;
}

export interface WeeklyProgressionResult {
  week: number;
  phaseName: string;
  primaryExerciseName: string;
  prescribedWeightLbs: number;
  prescribedSets: number;
  prescribedReps: number;
  completedSets: number;
  allSetsVerified: boolean;
  advanceLoad: boolean;
  nextWeightLbs: number;
}

export interface UserAccount {
  id: string;
  name: string;
  username: string;
  pinHash?: string; // optional 4-digit PIN hash
  defaultProtocolId: ProtocolId;
  defaultTrack: ProtocolTrack;
  createdAt: string;
}

export interface AuthStoreState {
  accounts: UserAccount[];
  activeAccountId: string | null;
}
