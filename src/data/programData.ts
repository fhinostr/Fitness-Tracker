import {
  DayWorkout,
  ExerciseCategory,
  ExercisePrescription,
  ExerciseSetLog,
  PhaseId,
  PhaseInfo,
  ProgramMetadata,
  SetPrescription,
  SplitVariant,
} from '../types/workout';

export const PROGRAM_METADATA: ProgramMetadata = {
  program_id: 'bench_peaking_8wk',
  name: '8-Week Bench Press Peaking Protocol',
  version: '1.0.0',
  baseline_working_summary: '225 lbs × 2 reps | 205 lbs × 3 × 5–6 reps',
  baseline_1rm_lbs: 235,
  target_1rm_lbs: 275,
  secondary_target: 'Sustainable 225 lbs × 5+ rep capacity',
  unit_preference: 'lbs',
  microcycles_count: 8,
  max_session_duration_minutes: 45,
  source_doc_url:
    'https://docs.google.com/document/d/1BOfCOAHzlXkSCCFhpNVAD4DX0VfDAaelEm9QENjncKs/edit',
};

export const PHASES: PhaseInfo[] = [
  {
    phase_id: 'phase_1_accumulation',
    program_id: 'bench_peaking_8wk',
    number: 1,
    short_name: 'Accumulation',
    name: 'Phase 1: Accumulation & Technique',
    week_range: [1, 4],
    objective:
      'Reinforce technical trajectory under fatigue, expand motor unit synchronization, and build supporting mass in the triceps and upper back.',
  },
  {
    phase_id: 'phase_2_intensification',
    program_id: 'bench_peaking_8wk',
    number: 2,
    short_name: 'Intensification',
    name: 'Phase 2: Intensification',
    week_range: [5, 7],
    objective:
      'Transition to near-maximal loads, eliminate mid-range deceleration, and elevate central nervous system (CNS) rate of force development.',
  },
  {
    phase_id: 'phase_3_peaking',
    program_id: 'bench_peaking_8wk',
    number: 3,
    short_name: 'Peak & Max Test',
    name: 'Phase 3: Peak & Max Test',
    week_range: [8, 8],
    objective:
      'Systematic dissipation of systemic and neuromuscular fatigue while preserving motor cortex readiness for maximal 275 lbs attempt execution.',
  },
];

export function getPhaseForWeek(week: number): PhaseInfo {
  if (week <= 4) return PHASES[0];
  if (week <= 7) return PHASES[1];
  return PHASES[2];
}

export interface MasterScheduleRow {
  id: string;
  week: number;
  phase: string;
  session: 'Day 1' | 'Day 2';
  exercise: string;
  sets: number;
  reps: string;
  intensity: string;
  loadDisplay: string;
  loadLbs: number | null;
  rest: string;
  restSeconds: number;
  notes: string;
  linkedPplDay: number;
}

export const MASTER_SCHEDULE_ROWS: MasterScheduleRow[] = [
  // WEEK 1
  { id: 'ms_w1_1', week: 1, phase: 'Accumulation', session: 'Day 1', exercise: 'Flat Barbell Bench Press', sets: 3, reps: '4', intensity: '80%', loadDisplay: '185 lbs', loadLbs: 185, rest: '3–4m', restSeconds: 210, notes: 'Strict bar path, tuck elbows', linkedPplDay: 1 },
  { id: 'ms_w1_2', week: 1, phase: 'Accumulation', session: 'Day 1', exercise: 'Close-Grip Bench Press', sets: 3, reps: '8', intensity: '65%', loadDisplay: '150 lbs', loadLbs: 150, rest: '2–3m', restSeconds: 150, notes: 'Hands shoulder-width apart', linkedPplDay: 1 },
  { id: 'ms_w1_3', week: 1, phase: 'Accumulation', session: 'Day 1', exercise: 'Dumbbell Overhead Press', sets: 3, reps: '10', intensity: 'RPE 8', loadDisplay: '55 lbs DBs', loadLbs: 55, rest: '2m', restSeconds: 120, notes: 'Full ROM, avoid hyperextension', linkedPplDay: 1 },
  { id: 'ms_w1_4', week: 1, phase: 'Accumulation', session: 'Day 1', exercise: 'Chest Flies (Cable or DB)', sets: 3, reps: '12', intensity: 'RPE 8', loadDisplay: '35 lbs', loadLbs: 35, rest: '90s', restSeconds: 90, notes: 'Deep stretch, controlled tempo', linkedPplDay: 1 },
  { id: 'ms_w1_5', week: 1, phase: 'Accumulation', session: 'Day 1', exercise: 'Barbell Rows', sets: 4, reps: '8', intensity: 'RPE 8', loadDisplay: '165 lbs', loadLbs: 165, rest: '2–3m', restSeconds: 150, notes: 'Torso stationary at 45 deg', linkedPplDay: 2 },
  { id: 'ms_w1_6', week: 1, phase: 'Accumulation', session: 'Day 2', exercise: 'Paused Flat Barbell Bench Press', sets: 5, reps: '5', intensity: '70%', loadDisplay: '155 lbs', loadLbs: 155, rest: '2.5–3m', restSeconds: 165, notes: 'Full 2-second dead pause', linkedPplDay: 5 },
  { id: 'ms_w1_7', week: 1, phase: 'Accumulation', session: 'Day 2', exercise: 'Face Pulls', sets: 3, reps: '15', intensity: 'RPE 8', loadDisplay: '55 lbs', loadLbs: 55, rest: '60–90s', restSeconds: 75, notes: 'External rotation emphasis', linkedPplDay: 5 },
  { id: 'ms_w1_8', week: 1, phase: 'Accumulation', session: 'Day 2', exercise: 'Triceps Rope Pushdowns', sets: 3, reps: '12', intensity: 'RPE 8', loadDisplay: '60 lbs', loadLbs: 60, rest: '60–90s', restSeconds: 75, notes: 'Locked elbows, peak contraction', linkedPplDay: 5 },

  // WEEK 2
  { id: 'ms_w2_1', week: 2, phase: 'Accumulation', session: 'Day 1', exercise: 'Flat Barbell Bench Press', sets: 3, reps: '4', intensity: '82%', loadDisplay: '190 lbs', loadLbs: 190, rest: '3–4m', restSeconds: 210, notes: 'Maintain arch and shoulder tuck', linkedPplDay: 1 },
  { id: 'ms_w2_2', week: 2, phase: 'Accumulation', session: 'Day 1', exercise: 'Close-Grip Bench Press', sets: 3, reps: '8', intensity: '67%', loadDisplay: '155 lbs', loadLbs: 155, rest: '2–3m', restSeconds: 150, notes: 'Controlled eccentric', linkedPplDay: 1 },
  { id: 'ms_w2_3', week: 2, phase: 'Accumulation', session: 'Day 1', exercise: 'Dumbbell Overhead Press', sets: 3, reps: '10', intensity: 'RPE 8', loadDisplay: '55 lbs DBs', loadLbs: 55, rest: '2m', restSeconds: 120, notes: 'Solid base, bracing core', linkedPplDay: 1 },
  { id: 'ms_w2_4', week: 2, phase: 'Accumulation', session: 'Day 1', exercise: 'Chest Flies (Cable or DB)', sets: 3, reps: '12', intensity: 'RPE 8', loadDisplay: '35 lbs', loadLbs: 35, rest: '90s', restSeconds: 90, notes: 'Strict form, squeeze chest', linkedPplDay: 1 },
  { id: 'ms_w2_5', week: 2, phase: 'Accumulation', session: 'Day 1', exercise: 'Barbell Rows', sets: 4, reps: '8', intensity: 'RPE 8', loadDisplay: '165 lbs', loadLbs: 165, rest: '2–3m', restSeconds: 150, notes: 'Drive elbows back', linkedPplDay: 2 },
  { id: 'ms_w2_6', week: 2, phase: 'Accumulation', session: 'Day 2', exercise: 'Paused Flat Barbell Bench Press', sets: 5, reps: '5', intensity: '72%', loadDisplay: '160 lbs', loadLbs: 160, rest: '2.5–3m', restSeconds: 165, notes: '2-second pause, explosive drive', linkedPplDay: 5 },
  { id: 'ms_w2_7', week: 2, phase: 'Accumulation', session: 'Day 2', exercise: 'Face Pulls', sets: 3, reps: '15', intensity: 'RPE 8', loadDisplay: '55 lbs', loadLbs: 55, rest: '60–90s', restSeconds: 75, notes: 'High elbow pull', linkedPplDay: 5 },
  { id: 'ms_w2_8', week: 2, phase: 'Accumulation', session: 'Day 2', exercise: 'Triceps Rope Pushdowns', sets: 3, reps: '12', intensity: 'RPE 8', loadDisplay: '60 lbs', loadLbs: 60, rest: '60–90s', restSeconds: 75, notes: 'Flare rope outward at bottom', linkedPplDay: 5 },

  // WEEK 3
  { id: 'ms_w3_1', week: 3, phase: 'Accumulation', session: 'Day 1', exercise: 'Flat Barbell Bench Press', sets: 3, reps: '4', intensity: '84%', loadDisplay: '195 lbs', loadLbs: 195, rest: '3–4m', restSeconds: 210, notes: 'High motor engagement', linkedPplDay: 1 },
  { id: 'ms_w3_2', week: 3, phase: 'Accumulation', session: 'Day 1', exercise: 'Close-Grip Bench Press', sets: 3, reps: '8', intensity: '69%', loadDisplay: '160 lbs', loadLbs: 160, rest: '2–3m', restSeconds: 150, notes: 'No bar bounce off sternum', linkedPplDay: 1 },
  { id: 'ms_w3_3', week: 3, phase: 'Accumulation', session: 'Day 1', exercise: 'Dumbbell Overhead Press', sets: 3, reps: '10', intensity: 'RPE 8.5', loadDisplay: '60 lbs DBs', loadLbs: 60, rest: '2m', restSeconds: 120, notes: 'Maintain wrist stack', linkedPplDay: 1 },
  { id: 'ms_w3_4', week: 3, phase: 'Accumulation', session: 'Day 1', exercise: 'Chest Flies (Cable or DB)', sets: 3, reps: '12', intensity: 'RPE 8.5', loadDisplay: '40 lbs', loadLbs: 40, rest: '90s', restSeconds: 90, notes: 'Constant tension curve', linkedPplDay: 1 },
  { id: 'ms_w3_5', week: 3, phase: 'Accumulation', session: 'Day 1', exercise: 'Barbell Rows', sets: 4, reps: '8', intensity: 'RPE 8.5', loadDisplay: '170 lbs', loadLbs: 170, rest: '2–3m', restSeconds: 150, notes: 'Explode up, 2s lower', linkedPplDay: 2 },
  { id: 'ms_w3_6', week: 3, phase: 'Accumulation', session: 'Day 2', exercise: 'Paused Flat Barbell Bench Press', sets: 5, reps: '5', intensity: '74%', loadDisplay: '165 lbs', loadLbs: 165, rest: '2.5–3m', restSeconds: 165, notes: 'Zero bounce; strict pause count', linkedPplDay: 5 },
  { id: 'ms_w3_7', week: 3, phase: 'Accumulation', session: 'Day 2', exercise: 'Face Pulls', sets: 3, reps: '15', intensity: 'RPE 8', loadDisplay: '55 lbs', loadLbs: 55, rest: '60–90s', restSeconds: 75, notes: 'Quality over loading', linkedPplDay: 5 },
  { id: 'ms_w3_8', week: 3, phase: 'Accumulation', session: 'Day 2', exercise: 'Triceps Rope Pushdowns', sets: 3, reps: '12', intensity: 'RPE 8', loadDisplay: '65 lbs', loadLbs: 65, rest: '60–90s', restSeconds: 75, notes: 'Maximize elbow lockout', linkedPplDay: 5 },

  // WEEK 4
  { id: 'ms_w4_1', week: 4, phase: 'Accumulation', session: 'Day 1', exercise: 'Flat Barbell Bench Press', sets: 3, reps: '4', intensity: '86%', loadDisplay: '200 lbs', loadLbs: 200, rest: '3–4m', restSeconds: 210, notes: 'Phase peak; lock all 4 reps clean', linkedPplDay: 1 },
  { id: 'ms_w4_2', week: 4, phase: 'Accumulation', session: 'Day 1', exercise: 'Close-Grip Bench Press', sets: 3, reps: '8', intensity: '71%', loadDisplay: '165 lbs', loadLbs: 165, rest: '2–3m', restSeconds: 150, notes: 'Smooth reversal, tight grip', linkedPplDay: 1 },
  { id: 'ms_w4_3', week: 4, phase: 'Accumulation', session: 'Day 1', exercise: 'Dumbbell Overhead Press', sets: 3, reps: '10', intensity: 'RPE 8.5', loadDisplay: '60 lbs DBs', loadLbs: 60, rest: '2m', restSeconds: 120, notes: 'Finish ears past biceps', linkedPplDay: 1 },
  { id: 'ms_w4_4', week: 4, phase: 'Accumulation', session: 'Day 1', exercise: 'Chest Flies (Cable or DB)', sets: 3, reps: '12', intensity: 'RPE 8.5', loadDisplay: '40 lbs', loadLbs: 40, rest: '90s', restSeconds: 90, notes: 'Constant tension', linkedPplDay: 1 },
  { id: 'ms_w4_5', week: 4, phase: 'Accumulation', session: 'Day 1', exercise: 'Barbell Rows', sets: 4, reps: '8', intensity: 'RPE 8.5', loadDisplay: '170 lbs', loadLbs: 170, rest: '2–3m', restSeconds: 150, notes: 'Strict, no momentum', linkedPplDay: 2 },
  { id: 'ms_w4_6', week: 4, phase: 'Accumulation', session: 'Day 2', exercise: 'Paused Flat Barbell Bench Press', sets: 5, reps: '5', intensity: '76%', loadDisplay: '170 lbs', loadLbs: 170, rest: '2.5–3m', restSeconds: 165, notes: 'Maintain chest elevation', linkedPplDay: 5 },
  { id: 'ms_w4_7', week: 4, phase: 'Accumulation', session: 'Day 2', exercise: 'Face Pulls', sets: 3, reps: '15', intensity: 'RPE 8', loadDisplay: '60 lbs', loadLbs: 60, rest: '60–90s', restSeconds: 75, notes: 'Hold contraction 1 sec', linkedPplDay: 5 },
  { id: 'ms_w4_8', week: 4, phase: 'Accumulation', session: 'Day 2', exercise: 'Triceps Rope Pushdowns', sets: 3, reps: '12', intensity: 'RPE 8', loadDisplay: '65 lbs', loadLbs: 65, rest: '60–90s', restSeconds: 75, notes: 'Squeeze lateral heads', linkedPplDay: 5 },

  // WEEK 5
  { id: 'ms_w5_1', week: 5, phase: 'Intensification', session: 'Day 1', exercise: 'Flat Barbell Bench Press (Working)', sets: 3, reps: '2', intensity: '87%', loadDisplay: '205 lbs', loadLbs: 205, rest: '4–5m', restSeconds: 270, notes: 'Rapid leg drive integration', linkedPplDay: 1 },
  { id: 'ms_w5_2', week: 5, phase: 'Intensification', session: 'Day 1', exercise: 'Flat Barbell Bench (Heavy Singles)', sets: 2, reps: '1', intensity: '92%', loadDisplay: '215 lbs', loadLbs: 215, rest: '4–5m', restSeconds: 270, notes: 'Opener simulation; crisp lockout', linkedPplDay: 1 },
  { id: 'ms_w5_3', week: 5, phase: 'Intensification', session: 'Day 1', exercise: 'Barbell Rows (Reduced Volume)', sets: 3, reps: '6–8', intensity: 'RPE 8', loadDisplay: '175 lbs', loadLbs: 175, rest: '2–3m', restSeconds: 150, notes: 'Heavy pull, minimal swing', linkedPplDay: 2 },
  { id: 'ms_w5_4', week: 5, phase: 'Intensification', session: 'Day 1', exercise: 'Dumbbell Overhead Press', sets: 2, reps: '8', intensity: 'RPE 8', loadDisplay: '60 lbs DBs', loadLbs: 60, rest: '2m', restSeconds: 120, notes: 'Shoulder joint maintenance', linkedPplDay: 1 },
  { id: 'ms_w5_5', week: 5, phase: 'Intensification', session: 'Day 2', exercise: 'Speed Flat Barbell Bench Press', sets: 6, reps: '3', intensity: '65%', loadDisplay: '150 lbs', loadLbs: 150, rest: '60–90s', restSeconds: 75, notes: 'Max concentric velocity; reverse without floating', linkedPplDay: 5 },
  { id: 'ms_w5_6', week: 5, phase: 'Intensification', session: 'Day 2', exercise: 'Face Pulls', sets: 3, reps: '12', intensity: 'RPE 7–8', loadDisplay: '55 lbs', loadLbs: 55, rest: '60s', restSeconds: 60, notes: 'Posterior deltoid isolation', linkedPplDay: 5 },

  // WEEK 6
  { id: 'ms_w6_1', week: 6, phase: 'Intensification', session: 'Day 1', exercise: 'Flat Barbell Bench Press (Working)', sets: 3, reps: '2', intensity: '90%', loadDisplay: '210 lbs', loadLbs: 210, rest: '4–5m', restSeconds: 270, notes: 'Maximum tightness; no shelf drop', linkedPplDay: 1 },
  { id: 'ms_w6_2', week: 6, phase: 'Intensification', session: 'Day 1', exercise: 'Flat Barbell Bench (Heavy Singles)', sets: 2, reps: '1', intensity: '94%', loadDisplay: '220 lbs', loadLbs: 220, rest: '4–5m', restSeconds: 270, notes: 'Competition tempo, solid command', linkedPplDay: 1 },
  { id: 'ms_w6_3', week: 6, phase: 'Intensification', session: 'Day 1', exercise: 'Barbell Rows (Reduced Volume)', sets: 3, reps: '6–8', intensity: 'RPE 8', loadDisplay: '175 lbs', loadLbs: 175, rest: '2–3m', restSeconds: 150, notes: 'Torso locked at 45 deg', linkedPplDay: 2 },
  { id: 'ms_w6_4', week: 6, phase: 'Intensification', session: 'Day 1', exercise: 'Dumbbell Overhead Press', sets: 2, reps: '8', intensity: 'RPE 8', loadDisplay: '60 lbs DBs', loadLbs: 60, rest: '2m', restSeconds: 120, notes: 'Vertical pressing groove', linkedPplDay: 1 },
  { id: 'ms_w6_5', week: 6, phase: 'Intensification', session: 'Day 2', exercise: 'Speed Flat Barbell Bench Press', sets: 6, reps: '3', intensity: '67%', loadDisplay: '155 lbs', loadLbs: 155, rest: '60–90s', restSeconds: 75, notes: 'Accelerated bar release feel', linkedPplDay: 5 },
  { id: 'ms_w6_6', week: 6, phase: 'Intensification', session: 'Day 2', exercise: 'Face Pulls', sets: 3, reps: '12', intensity: 'RPE 7–8', loadDisplay: '55 lbs', loadLbs: 55, rest: '60s', restSeconds: 60, notes: 'Scapular retraction focus', linkedPplDay: 5 },

  // WEEK 7
  { id: 'ms_w7_1', week: 7, phase: 'Intensification', session: 'Day 1', exercise: 'Flat Barbell Bench Press (Working)', sets: 3, reps: '2', intensity: '92%', loadDisplay: '215 lbs', loadLbs: 215, rest: '4–5m', restSeconds: 270, notes: 'Peak working weight', linkedPplDay: 1 },
  { id: 'ms_w7_2', week: 7, phase: 'Intensification', session: 'Day 1', exercise: 'Flat Barbell Bench (Heavy Singles)', sets: 2, reps: '1', intensity: '96%', loadDisplay: '225 lbs', loadLbs: 225, rest: '4–5m', restSeconds: 270, notes: 'Target baseline 1RM single', linkedPplDay: 1 },
  { id: 'ms_w7_3', week: 7, phase: 'Intensification', session: 'Day 1', exercise: 'Barbell Rows (Reduced Volume)', sets: 3, reps: '6', intensity: 'RPE 7.5', loadDisplay: '160 lbs', loadLbs: 160, rest: '2m', restSeconds: 120, notes: 'Moderate load, protect lower back', linkedPplDay: 2 },
  { id: 'ms_w7_4', week: 7, phase: 'Intensification', session: 'Day 1', exercise: 'Dumbbell Overhead Press', sets: 2, reps: '8', intensity: 'RPE 7.5', loadDisplay: '55 lbs DBs', loadLbs: 55, rest: '2m', restSeconds: 120, notes: 'Maintain upper stabilization', linkedPplDay: 1 },
  { id: 'ms_w7_5', week: 7, phase: 'Intensification', session: 'Day 2', exercise: 'Speed Flat Barbell Bench Press', sets: 6, reps: '3', intensity: '68%', loadDisplay: '160 lbs', loadLbs: 160, rest: '60–90s', restSeconds: 75, notes: 'Explode off chest immediately', linkedPplDay: 5 },
  { id: 'ms_w7_6', week: 7, phase: 'Intensification', session: 'Day 2', exercise: 'Face Pulls', sets: 3, reps: '12', intensity: 'RPE 7', loadDisplay: '50 lbs', loadLbs: 50, rest: '60s', restSeconds: 60, notes: 'Joint health pump', linkedPplDay: 5 },

  // WEEK 8
  { id: 'ms_w8_1', week: 8, phase: 'Peak / Max Test', session: 'Day 1', exercise: 'Flat Barbell Bench Press (Taper)', sets: 3, reps: '3', intensity: '60%', loadDisplay: '140 lbs', loadLbs: 140, rest: '2–3m', restSeconds: 150, notes: 'Deload speed; absolute recovery, zero grind', linkedPplDay: 1 },
  { id: 'ms_w8_2', week: 8, phase: 'Peak / Max Test', session: 'Day 1', exercise: 'Cable Lat Row', sets: 2, reps: '12', intensity: 'RPE 6', loadDisplay: '110 lbs', loadLbs: 110, rest: '90s', restSeconds: 90, notes: 'Flushing blood, zero fatigue', linkedPplDay: 1 },
  { id: 'ms_w8_3', week: 8, phase: 'Peak / Max Test', session: 'Day 2', exercise: 'Dynamic 1RM Warm-Up Ramp', sets: 6, reps: 'Var', intensity: 'Progressive', loadDisplay: '45–215 lbs', loadLbs: 215, rest: '3–5m', restSeconds: 240, notes: 'Bar×10, 95×6, 135×5, 165×3, 195×1, 215×1', linkedPplDay: 5 },
  { id: 'ms_w8_4', week: 8, phase: 'Peak / Max Test', session: 'Day 2', exercise: 'Attempt 1 (Opener)', sets: 1, reps: '1', intensity: '~88%', loadDisplay: '235 lbs', loadLbs: 235, rest: '4–5m', restSeconds: 270, notes: 'Establish platform confidence & smooth groove', linkedPplDay: 5 },
  { id: 'ms_w8_5', week: 8, phase: 'Peak / Max Test', session: 'Day 2', exercise: 'Attempt 2 (PR Target)', sets: 1, reps: '1', intensity: '~95%', loadDisplay: '255 lbs', loadLbs: 255, rest: '5m', restSeconds: 300, notes: 'Aggressive leg drive; clean, committed bar drive', linkedPplDay: 5 },
  { id: 'ms_w8_6', week: 8, phase: 'Peak / Max Test', session: 'Day 2', exercise: 'Attempt 3 (Peak Max Goal)', sets: 1, reps: '1', intensity: '100%', loadDisplay: '265–275 lbs', loadLbs: 275, rest: '5–7m', restSeconds: 360, notes: 'Send 275 lbs if Attempt 2 moved smoothly without mechanical drift', linkedPplDay: 5 },
];

/**
 * Exact Auto-Progression Algorithm specified in Section 4 of the Google Doc.
 */
export function evaluateWeeklyProgression(
  logs: ExerciseSetLog[],
  currentWeek: number,
  phaseEndWeek: number
): { advanceLoad: boolean; nextWeightLbs: number } {
  if (logs.length === 0) {
    return { advanceLoad: false, nextWeightLbs: 0 };
  }
  if (currentWeek >= phaseEndWeek) {
    return { advanceLoad: false, nextWeightLbs: logs[0].target_weight_lbs };
  }

  const isAllSetsPassed = logs.every(
    (set) =>
      set.actual_reps >= set.target_reps &&
      set.actual_weight_lbs >= set.target_weight_lbs
  );

  const baselineWeight = logs[0].target_weight_lbs;

  if (isAllSetsPassed) {
    return {
      advanceLoad: true,
      nextWeightLbs: baselineWeight + 5.0,
    };
  }

  return {
    advanceLoad: false,
    nextWeightLbs: baselineWeight,
  };
}

// Helper to build uniform working sets (+ optional warm-up set)
function makeSets(opts: {
  warmupCount?: number;
  warmupRepsDisplay?: string;
  warmupWeightLbs?: number | null;
  workingCount: number;
  repsDisplay: string;
  repsMin: number;
  repsMax: number;
  weightLbs: number | null;
  intensityLabel: string;
  pauseSeconds?: number;
}): SetPrescription[] {
  const result: SetPrescription[] = [];
  const warmups = opts.warmupCount ?? 0;
  for (let i = 1; i <= warmups; i++) {
    const wuWeight =
      opts.warmupWeightLbs !== undefined
        ? opts.warmupWeightLbs
        : opts.weightLbs != null
        ? Math.round((opts.weightLbs * 0.65) / 5) * 5
        : null;
    result.push({
      set_index: result.length + 1,
      is_warmup: true,
      label: `Warm-up ${warmups > 1 ? i : ''}`.trim(),
      target_reps_display: opts.warmupRepsDisplay ?? '8–10',
      target_reps_min: 8,
      target_reps_max: 10,
      target_weight_lbs: wuWeight,
      intensity_label: 'Warm-up · RPE 5',
    });
  }
  for (let i = 1; i <= opts.workingCount; i++) {
    result.push({
      set_index: result.length + 1,
      is_warmup: false,
      label: `Set ${i}`,
      target_reps_display: opts.repsDisplay,
      target_reps_min: opts.repsMin,
      target_reps_max: opts.repsMax,
      target_weight_lbs: opts.weightLbs,
      intensity_label: opts.intensityLabel,
      pause_seconds: opts.pauseSeconds,
    });
  }
  return result;
}

function buildBenchWarmupExercise(id: string, isPhase2: boolean): ExercisePrescription {
  const ramp: Array<{ w: number; r: number; note: string }> = [
    { w: 45, r: 10, note: 'Empty Bar · Groove & scapular depression' },
    { w: 95, r: 8, note: 'Smooth tempo' },
    { w: 135, r: 5, note: 'Controlled leg drive' },
    { w: 165, r: 3, note: 'Crisp bar speed' },
  ];
  if (isPhase2) {
    ramp.push({ w: 185, r: 1, note: 'Last warm-up single' });
  }
  return {
    id,
    name: 'Dynamic Shoulder Mobility + Bench Warm-Up Ramp',
    category: 'warmup',
    sets_summary: `${ramp.length} ramp sets`,
    working_sets_count: ramp.length,
    reps_summary: isPhase2 ? '10, 8, 5, 3, 1' : '10, 8, 5, 3',
    load_summary: isPhase2 ? '45 → 185 lbs' : '45 → 165 lbs',
    rest_display: '60–90 sec',
    rest_seconds: 75,
    execution_cue:
      'Dynamic rotator cuff & thoracic mobility first, then progressive bar ramp with competition arch & tucked elbows.',
    sets: ramp.map((step, idx) => ({
      set_index: idx + 1,
      is_warmup: true,
      label: `Ramp ${idx + 1}`,
      target_reps_display: String(step.r),
      target_reps_min: step.r,
      target_reps_max: step.r,
      target_weight_lbs: step.w,
      intensity_label: step.note,
    })),
  };
}

function buildMaxTestWarmupExercise(id: string): ExercisePrescription {
  const ramp = [
    { w: 45, r: 10, note: 'Empty Bar' },
    { w: 95, r: 6, note: 'Smooth groove' },
    { w: 135, r: 5, note: 'Arch & leg drive check' },
    { w: 165, r: 3, note: 'Fast concentric' },
    { w: 195, r: 1, note: 'Crisp single' },
    { w: 215, r: 1, note: 'Last warm-up · Rest 3–5m before Opener' },
  ];
  return {
    id,
    name: 'Dynamic 1RM Warm-Up Ramp',
    category: 'warmup',
    sets_summary: '6 progressive ramp sets',
    working_sets_count: 6,
    reps_summary: '10, 6, 5, 3, 1, 1',
    load_summary: '45 → 215 lbs',
    rest_display: '3–5 min before opener',
    rest_seconds: 240,
    execution_cue:
      'Bar×10, 95×6, 135×5, 165×3, 195×1, 215×1. Rest 3–5 full minutes before Attempt 1 (235 lbs).',
    sets: ramp.map((step, idx) => ({
      set_index: idx + 1,
      is_warmup: true,
      label: `Ramp ${idx + 1}`,
      target_reps_display: String(step.r),
      target_reps_min: step.r,
      target_reps_max: step.r,
      target_weight_lbs: step.w,
      intensity_label: step.note,
    })),
  };
}

// Primary Bench Day 1 exercise(s) for a given week
function getDay1PrimaryBenchExercises(prefix: string, week: number): ExercisePrescription[] {
  const rowPrimary = MASTER_SCHEDULE_ROWS.find(
    (r) => r.week === week && r.session === 'Day 1' && r.id.endsWith('_1')
  )!;

  if (week <= 4) {
    return [
      buildBenchWarmupExercise(`${prefix}_warmup`, false),
      {
        // Share ID with primary bench key so progression & completion link cleanly
        id: `bench_primary_w${week}_d1`,
        name: 'Flat Barbell Bench Press',
        category: 'primary_bench',
        is_primary_bench: true,
        sets_summary: '3 sets × 4 reps',
        working_sets_count: 3,
        reps_summary: '4 reps',
        load_summary: `${rowPrimary.loadLbs} lbs (${rowPrimary.intensity} 1RM)`,
        rest_display: '3–4 min',
        rest_seconds: 210,
        execution_cue: `${rowPrimary.notes}. Rigid bar stability and explosive reversal (+5 lbs/wk progression).`,
        sets: makeSets({
          workingCount: 3,
          repsDisplay: '4',
          repsMin: 4,
          repsMax: 4,
          weightLbs: rowPrimary.loadLbs,
          intensityLabel: `${rowPrimary.intensity} · ~RPE 8`,
        }),
      },
    ];
  }

  if (week <= 7) {
    const rowSingles = MASTER_SCHEDULE_ROWS.find(
      (r) => r.week === week && r.session === 'Day 1' && r.id.endsWith('_2')
    )!;
    return [
      buildBenchWarmupExercise(`${prefix}_warmup`, true),
      {
        id: `bench_primary_w${week}_d1`,
        name: 'Flat Barbell Bench Press (Working Sets)',
        category: 'primary_bench',
        is_primary_bench: true,
        sets_summary: '3 sets × 2 reps',
        working_sets_count: 3,
        reps_summary: '2 reps',
        load_summary: `${rowPrimary.loadLbs} lbs (${rowPrimary.intensity} 1RM)`,
        rest_display: '4–5 min',
        rest_seconds: 270,
        execution_cue: `${rowPrimary.notes}. Near-maximal force output; full 4–5 min CNS recovery between sets.`,
        sets: makeSets({
          workingCount: 3,
          repsDisplay: '2',
          repsMin: 2,
          repsMax: 2,
          weightLbs: rowPrimary.loadLbs,
          intensityLabel: `${rowPrimary.intensity} · Heavy Doubles`,
        }),
      },
      {
        id: `bench_singles_w${week}_d1`,
        name: 'Flat Barbell Bench Press (Heavy Singles)',
        category: 'primary_bench',
        is_primary_bench: true,
        sets_summary: '2 sets × 1 rep',
        working_sets_count: 2,
        reps_summary: '1 rep',
        load_summary: `${rowSingles.loadLbs} lbs (${rowSingles.intensity} 1RM)`,
        rest_display: '4–5 min',
        rest_seconds: 270,
        execution_cue: rowSingles.notes,
        sets: makeSets({
          workingCount: 2,
          repsDisplay: '1',
          repsMin: 1,
          repsMax: 1,
          weightLbs: rowSingles.loadLbs,
          intensityLabel: `${rowSingles.intensity} · Heavy Single`,
        }),
      },
    ];
  }

  // Week 8 Taper Day 1
  return [
    {
      id: `bench_primary_w8_d1`,
      name: 'Flat Barbell Bench Press (Active Taper)',
      category: 'primary_bench',
      is_primary_bench: true,
      sets_summary: '3 sets × 3 reps',
      working_sets_count: 3,
      reps_summary: '3 reps',
      load_summary: '140 lbs (60% 1RM)',
      rest_display: '2–3 min',
      rest_seconds: 150,
      execution_cue:
        'Absolute technical crispness, fast bar velocity, zero grind. Dissipate fatigue while preserving motor readiness.',
      sets: makeSets({
        workingCount: 3,
        repsDisplay: '3',
        repsMin: 3,
        repsMax: 3,
        weightLbs: 140,
        intensityLabel: '60% · Speed Taper',
      }),
    },
  ];
}

// Primary Bench Day 2 exercise(s) for a given week (used on PPL Day 5 / UL Day 4 / Bench Day 2)
function getDay2PrimaryBenchExercises(week: number): ExercisePrescription[] {
  if (week <= 4) {
    const rowPause = MASTER_SCHEDULE_ROWS.find(
      (r) => r.week === week && r.session === 'Day 2' && r.id.endsWith('_6')
    )!;
    return [
      {
        id: `bench_secondary_w${week}_d2`,
        name: 'Paused Flat Barbell Bench Press (2s Pause)',
        category: 'primary_bench',
        is_primary_bench: true,
        sets_summary: '5 sets × 5 reps',
        working_sets_count: 5,
        reps_summary: '5 reps (2s pause)',
        load_summary: `${rowPause.loadLbs} lbs (${rowPause.intensity} 1RM)`,
        rest_display: '2.5–3 min',
        rest_seconds: 165,
        execution_cue: `Full 2-second motionless chest pause — ${rowPause.notes.toLowerCase()}.`,
        sets: makeSets({
          workingCount: 5,
          repsDisplay: '5',
          repsMin: 5,
          repsMax: 5,
          weightLbs: rowPause.loadLbs,
          intensityLabel: `${rowPause.intensity} · 2s Chest Pause`,
          pauseSeconds: 2,
        }),
      },
    ];
  }

  if (week <= 7) {
    const rowSpeed = MASTER_SCHEDULE_ROWS.find(
      (r) => r.week === week && r.session === 'Day 2' && r.id.endsWith('_5')
    )!;
    return [
      {
        id: `bench_secondary_w${week}_d2`,
        name: 'Speed Flat Barbell Bench Press (Dynamic Effort)',
        category: 'primary_bench',
        is_primary_bench: true,
        sets_summary: '6 sets × 3 reps',
        working_sets_count: 6,
        reps_summary: '3 speed reps',
        load_summary: `${rowSpeed.loadLbs} lbs (${rowSpeed.intensity} 1RM)`,
        rest_display: '60–90 sec strictly',
        rest_seconds: 75,
        execution_cue: `Maximum concentric acceleration; lower under controlled tempo, reverse immediately without floating. (${rowSpeed.notes})`,
        sets: makeSets({
          workingCount: 6,
          repsDisplay: '3',
          repsMin: 3,
          repsMax: 3,
          weightLbs: rowSpeed.loadLbs,
          intensityLabel: `${rowSpeed.intensity} · Dynamic Effort`,
        }),
      },
    ];
  }

  // Week 8: 1RM Max Test Execution!
  return [
    buildMaxTestWarmupExercise('bench_w8_max_warmup'),
    {
      id: 'bench_w8_attempt_1',
      name: 'Attempt 1 — Opener',
      category: 'primary_bench',
      is_primary_bench: true,
      sets_summary: '1 set × 1 rep',
      working_sets_count: 1,
      reps_summary: '1 rep',
      load_summary: '235 lbs (~88%)',
      rest_display: '4–5 min',
      rest_seconds: 270,
      execution_cue: 'Confidence verification; smooth technical groove off the chest.',
      sets: makeSets({
        workingCount: 1,
        repsDisplay: '1',
        repsMin: 1,
        repsMax: 1,
        weightLbs: 235,
        intensityLabel: '~88% · Opener',
      }),
    },
    {
      id: 'bench_w8_attempt_2',
      name: 'Attempt 2 — PR Target',
      category: 'primary_bench',
      is_primary_bench: true,
      sets_summary: '1 set × 1 rep',
      working_sets_count: 1,
      reps_summary: '1 rep',
      load_summary: '255 lbs (~95%)',
      rest_display: '5 min',
      rest_seconds: 300,
      execution_cue: 'Aggressive leg drive; clean, committed bar drive. Rest a full 5 minutes after.',
      sets: makeSets({
        workingCount: 1,
        repsDisplay: '1',
        repsMin: 1,
        repsMax: 1,
        weightLbs: 255,
        intensityLabel: '~95% · PR Attempt',
      }),
    },
    {
      id: 'bench_w8_attempt_3',
      name: 'Attempt 3 — Peak Max Goal (275 lbs)',
      category: 'primary_bench',
      is_primary_bench: true,
      sets_summary: '1 set × 1 rep',
      working_sets_count: 1,
      reps_summary: '1 rep',
      load_summary: '275 lbs (265–275 lbs · 100%)',
      rest_display: '5–7 min',
      rest_seconds: 360,
      execution_cue:
        'Select 275 lbs if Attempt 2 moved smoothly without mechanical drift (or 265 lbs if bar speed slowed). Rest 5–7 minutes prior!',
      sets: makeSets({
        workingCount: 1,
        repsDisplay: '1',
        repsMin: 1,
        repsMax: 1,
        weightLbs: 275,
        intensityLabel: '100% · Goal 1RM',
      }),
    },
  ];
}

// ============================================================================
// 1. PRIMARY 5-DAY PPL + UPPER/LOWER SPLIT (7-Day Calendar Week)
// ============================================================================
function buildPplWeek(week: number): DayWorkout[] {
  const phase = getPhaseForWeek(week);
  const phaseId: PhaseId = phase.phase_id;
  const isPeakWeek = week === 8;

  // DAY 1: Push
  // - Week 1: Heavy Bench (3×4 @ 185 lbs) + Push Accessories
  // - Weeks 2–7 (Rolling Cadence): Week w Day 2 (Paused 5×5 / Speed 6×3) + Face Pulls + Triceps Rope Pushdowns
  // - Week 8: Final Pre-Max Mobility & Upper Taper Rest (72–96h before Friday 1RM Test)
  const day1Exercises: ExercisePrescription[] = isPeakWeek
    ? [
        {
          id: `ppl_w8_d1_lat_row`,
          name: 'Lat Cable Rows (Light Pump)',
          category: 'accessory',
          sets_summary: '2 sets × 12 reps',
          working_sets_count: 2,
          reps_summary: '12 reps',
          load_summary: '110 lbs · RPE 6',
          rest_display: '90 sec',
          rest_seconds: 90,
          execution_cue: 'Flushing blood into upper back; zero muscular failure or fatigue.',
          sets: makeSets({
            workingCount: 2,
            repsDisplay: '12',
            repsMin: 12,
            repsMax: 12,
            weightLbs: 110,
            intensityLabel: 'RPE 6 · Recovery',
          }),
        },
        {
          id: `ppl_w8_d1_mobility`,
          name: 'Pec & Shoulder Passive Stretching / Mobility',
          category: 'recovery',
          sets_summary: '1 session × 10 mins',
          working_sets_count: 1,
          reps_summary: '10 mins',
          load_summary: 'Bodyweight Mobility',
          rest_display: 'Continuous',
          rest_seconds: 60,
          execution_cue:
            'Gentle pec/anterior delt opening. Preserves strict 72–96h upper-body recovery window before Friday 1RM Test.',
          sets: makeSets({
            workingCount: 1,
            repsDisplay: '10m',
            repsMin: 1,
            repsMax: 1,
            weightLbs: null,
            intensityLabel: 'Passive Mobility',
          }),
        },
      ]
    : week === 1
    ? [
        ...getDay1PrimaryBenchExercises(`ppl_w1_d1`, 1),
        {
          id: `ppl_w1_d1_incline`,
          name: 'Incline Dumbbell or Machine Press',
          category: 'secondary_compound',
          sets_summary: '1 warm-up + 2 working × 5–8 reps',
          working_sets_count: 2,
          reps_summary: '5–8 reps',
          load_summary: '70 lbs DBs · 1–2 RIR',
          rest_display: '2 min',
          rest_seconds: 120,
          execution_cue: 'Upper-chest drive; stop 1–2 reps shy of failure to protect CNS recovery.',
          sets: makeSets({
            warmupCount: 1,
            warmupWeightLbs: 45,
            workingCount: 2,
            repsDisplay: '5–8',
            repsMin: 5,
            repsMax: 8,
            weightLbs: 70,
            intensityLabel: 'RPE 8–9 · 1–2 RIR',
          }),
        },
        {
          id: `ppl_w1_d1_lat_raise`,
          name: 'Dumbbell Lateral Raises',
          category: 'superset',
          superset_badge: 'Superset A1 · 3 Rounds',
          sets_summary: '3 sets × 12–15 reps',
          working_sets_count: 3,
          reps_summary: '12–15 reps',
          load_summary: '25 lbs DBs · 1–2 RIR',
          rest_display: 'Pair w/ A2',
          rest_seconds: 15,
          execution_cue: 'Lead with elbows, controlled lowering; immediately move to Face Pulls / Rear Delt Flies.',
          sets: makeSets({
            workingCount: 3,
            repsDisplay: '12–15',
            repsMin: 12,
            repsMax: 15,
            weightLbs: 25,
            intensityLabel: '1–2 RIR · Superset A1',
          }),
        },
        {
          id: `ppl_w1_d1_rear_delt`,
          name: 'Face Pulls or Rear Delt Flies',
          category: 'superset',
          superset_badge: 'Superset A2 · 3 Rounds',
          sets_summary: '3 sets × 12–15 reps',
          working_sets_count: 3,
          reps_summary: '12–15 reps',
          load_summary: '55 lbs · 1–2 RIR',
          rest_display: '60–90 sec',
          rest_seconds: 75,
          execution_cue: 'External rotation & rear delt squeeze; rest 60–90s after completing A1+A2 round.',
          sets: makeSets({
            workingCount: 3,
            repsDisplay: '12–15',
            repsMin: 12,
            repsMax: 15,
            weightLbs: 55,
            intensityLabel: '1–2 RIR · Superset A2',
          }),
        },
        {
          id: `ppl_w1_d1_triceps`,
          name: 'Overhead Cable Tricep Extensions',
          category: 'accessory',
          sets_summary: '3 sets × 8–12 reps',
          working_sets_count: 3,
          reps_summary: '8–12 reps',
          load_summary: '65 lbs · 1–2 RIR',
          rest_display: '60–90 sec',
          rest_seconds: 75,
          execution_cue: 'Full long-head stretch overhead; lock out cleanly without flaring elbows.',
          sets: makeSets({
            workingCount: 3,
            repsDisplay: '8–12',
            repsMin: 8,
            repsMax: 12,
            weightLbs: 65,
            intensityLabel: '1–2 RIR',
          }),
        },
      ]
    : [
        buildBenchWarmupExercise(`ppl_w${week}_d1_warmup`, week >= 5),
        ...getDay2PrimaryBenchExercises(week),
        {
          id: `ppl_w${week}_d1_face_pulls`,
          name: 'Face Pulls',
          category: 'accessory',
          sets_summary: week <= 4 ? '3 sets × 15 reps' : '3 sets × 12 reps',
          working_sets_count: 3,
          reps_summary: week <= 4 ? '15 reps' : '12 reps',
          load_summary: week <= 4 ? '55 lbs · RPE 8' : '55 lbs · RPE 7–8',
          rest_display: '60–90 sec',
          rest_seconds: 75,
          execution_cue: 'External rotation & high elbow pull; keep posterior delts and rotator cuff healthy.',
          sets: makeSets({
            workingCount: 3,
            repsDisplay: week <= 4 ? '15' : '12',
            repsMin: week <= 4 ? 15 : 12,
            repsMax: week <= 4 ? 15 : 12,
            weightLbs: 55,
            intensityLabel: week <= 4 ? 'RPE 8 · Rear Delts' : 'RPE 7–8 · Rear Delts',
          }),
        },
        {
          id: `ppl_w${week}_d1_triceps_rope`,
          name: 'Triceps Rope Pushdowns',
          category: 'accessory',
          sets_summary: '3 sets × 12 reps',
          working_sets_count: 3,
          reps_summary: '12 reps',
          load_summary: week <= 4 ? '60 lbs · RPE 8' : '65 lbs · RPE 8',
          rest_display: '60–90 sec',
          rest_seconds: 75,
          execution_cue: 'Locked elbows, flare rope outward at bottom for peak lateral-head lockout.',
          sets: makeSets({
            workingCount: 3,
            repsDisplay: '12',
            repsMin: 12,
            repsMax: 12,
            weightLbs: week <= 4 ? 60 : 65,
            intensityLabel: 'RPE 8 · Lockout',
          }),
        },
        {
          id: `ppl_w${week}_d1_incline`,
          name: 'Incline Dumbbell or Machine Press',
          category: 'secondary_compound',
          is_optional: true,
          sets_summary: '2 working sets × 5–8 reps',
          working_sets_count: 2,
          reps_summary: '5–8 reps',
          load_summary: '65 lbs DBs · 1–2 RIR',
          rest_display: '2 min',
          rest_seconds: 120,
          execution_cue: 'Optional upper-chest volume if recovery is high and under 45-min cap.',
          sets: makeSets({
            workingCount: 2,
            repsDisplay: '5–8',
            repsMin: 5,
            repsMax: 8,
            weightLbs: 65,
            intensityLabel: '1–2 RIR · Optional',
          }),
        },
        {
          id: `ppl_w${week}_d1_lat_raise`,
          name: 'Dumbbell Lateral Raises',
          category: 'accessory',
          is_optional: true,
          sets_summary: '3 sets × 12–15 reps',
          working_sets_count: 3,
          reps_summary: '12–15 reps',
          load_summary: '25 lbs DBs · 1–2 RIR',
          rest_display: '60–90 sec',
          rest_seconds: 75,
          execution_cue: 'Optional medial-delt isolation — skip if short on time.',
          sets: makeSets({
            workingCount: 3,
            repsDisplay: '12–15',
            repsMin: 12,
            repsMax: 15,
            weightLbs: 25,
            intensityLabel: '1–2 RIR · Optional',
          }),
        },
      ];

  // DAY 2: Pull (Back & Biceps) — or Week 8 Strict Upper-Body Taper Rest
  const day2: DayWorkout = isPeakWeek
    ? {
        session_id: `ppl_w8_d2_taper`,
        week_number: 8,
        day_number: 2,
        day_label: 'Day 2',
        title: 'Taper · Upper Rest',
        subtitle: 'Mid-Week 72–96h Upper-Body Inactive Window',
        phase_id: phaseId,
        is_rest_day: true,
        exercises: [
          {
            id: 'ppl_w8_d2_rest_check',
            name: 'Upper-Body Taper Rest (72–96h Window)',
            category: 'recovery',
            sets_summary: '1 verification check',
            working_sets_count: 1,
            reps_summary: 'Full Rest',
            load_summary: 'Zero Upper Strain',
            rest_display: 'All Day',
            rest_seconds: 60,
            execution_cue:
              'Complete upper-body rest per Phase 3 protocol to dissipate systemic fatigue prior to 275 lbs Test Day.',
            sets: makeSets({
              workingCount: 1,
              repsDisplay: 'Done',
              repsMin: 1,
              repsMax: 1,
              weightLbs: null,
              intensityLabel: 'Taper Recovery',
            }),
          },
        ],
        cardio: {
          id: `cardio_w8_d2`,
          title: 'Easy Zone 2 Walk / Spin (Optional)',
          zone: 'Zone2',
          placement: 'RestDay',
          duration_display: '25–35 mins',
          duration_minutes: 30,
          modalities: 'Low-impact walk or easy Zone 2 spin',
          hr_target_bpm: [120, 138],
          rule_note: 'Keep RPE <= 4; zero systemic fatigue during Peak Week.',
          is_optional: true,
        },
      }
    : {
        session_id: `ppl_w${week}_d2_pull`,
        week_number: week,
        day_number: 2,
        day_label: 'Day 2',
        title: 'Pull · Back & Biceps',
        subtitle: 'Vertical & Horizontal Pulling + Rear Delt/Bicep Superset',
        phase_id: phaseId,
        is_rest_day: false,
        max_duration_minutes: 45,
        exercises: [
          {
            id: `ppl_w${week}_d2_pullups`,
            name: 'Weighted or Bodyweight Pull-Ups',
            category: 'secondary_compound',
            sets_summary: '1 warm-up + 3 working × 5–8 reps',
            working_sets_count: 3,
            reps_summary: '5–8 reps',
            load_summary: '+25 lbs · 1–2 RIR',
            rest_display: '2 min',
            rest_seconds: 120,
            execution_cue: 'Full dead-hang stretch to chest-to-bar pull; build lat shelf for bench stability.',
            sets: makeSets({
              warmupCount: 1,
              warmupWeightLbs: 0,
              workingCount: 3,
              repsDisplay: '5–8',
              repsMin: 5,
              repsMax: 8,
              weightLbs: 25,
              intensityLabel: '+Belt / BW · 1–2 RIR',
            }),
          },
          {
            id: `ppl_w${week}_d2_rows`,
            name: 'Chest-Supported or Barbell Row',
            category: 'secondary_compound',
            sets_summary: '1 warm-up + 3 working × 5–8 reps',
            working_sets_count: 3,
            reps_summary: '5–8 reps',
            load_summary: '165 lbs · 1–2 RIR',
            rest_display: '2 min',
            rest_seconds: 120,
            execution_cue: 'Drive elbows back, retract scapulae cleanly, torso locked without momentum.',
            sets: makeSets({
              warmupCount: 1,
              warmupWeightLbs: 115,
              workingCount: 3,
              repsDisplay: '5–8',
              repsMin: 5,
              repsMax: 8,
              weightLbs: 165,
              intensityLabel: '1–2 RIR',
            }),
          },
          {
            id: `ppl_w${week}_d2_pulldown`,
            name: 'Lat Pulldown',
            category: 'accessory',
            is_optional: true,
            sets_summary: '2 working sets × 8–10 reps',
            working_sets_count: 2,
            reps_summary: '8–10 reps',
            load_summary: '145 lbs · 1–2 RIR',
            rest_display: '90 sec',
            rest_seconds: 90,
            execution_cue: 'Optional vertical volume — omit if systemic fatigue is elevated.',
            sets: makeSets({
              workingCount: 2,
              repsDisplay: '8–10',
              repsMin: 8,
              repsMax: 10,
              weightLbs: 145,
              intensityLabel: '1–2 RIR · Optional',
            }),
          },
          {
            id: `ppl_w${week}_d2_facepull`,
            name: 'Face Pulls or Rear Delt Flyes',
            category: 'superset',
            superset_badge: 'Superset B1 · 3 Rounds',
            sets_summary: '3 sets × 12–15 reps',
            working_sets_count: 3,
            reps_summary: '12–15 reps',
            load_summary: '55 lbs · 1–2 RIR',
            rest_display: 'Pair w/ B2',
            rest_seconds: 15,
            execution_cue: 'High elbow external rotation; pair immediately with Incline DB / Hammer Curls.',
            sets: makeSets({
              workingCount: 3,
              repsDisplay: '12–15',
              repsMin: 12,
              repsMax: 15,
              weightLbs: 55,
              intensityLabel: '1–2 RIR · Superset B1',
            }),
          },
          {
            id: `ppl_w${week}_d2_curls`,
            name: 'Incline Dumbbell Curls or Hammer Curls',
            category: 'superset',
            superset_badge: 'Superset B2 · 3 Rounds',
            sets_summary: '3 sets × 8–12 reps',
            working_sets_count: 3,
            reps_summary: '8–12 reps',
            load_summary: '35 lbs DBs · 1–2 RIR',
            rest_display: '60–90 sec',
            rest_seconds: 75,
            execution_cue: 'Full stretch at bottom, zero shoulder swing; rest 60–90s after each round.',
            sets: makeSets({
              workingCount: 3,
              repsDisplay: '8–12',
              repsMin: 8,
              repsMax: 12,
              weightLbs: 35,
              intensityLabel: '1–2 RIR · Superset B2',
            }),
          },
        ],
        cardio: {
          id: `cardio_w${week}_d2`,
          title: 'Post-Lift Zone 2 Aerobic Base',
          zone: 'Zone2',
          placement: 'PostLift',
          duration_display: '30–45 mins',
          duration_minutes: 35,
          modalities: 'Step Climber steady-state, easy jog, or Zone 2 spin',
          hr_target_bpm: [125, 142],
          rule_note: '60–70% HRmax (max RPE 5.0) immediately post-lift for mitochondrial & aerobic base.',
          is_optional: true,
        },
      };

  // DAY 3: Legs 1 (Hany Rambod Pre-Exhaustion & Spine-Safe Structure)
  const day3: DayWorkout = {
    session_id: `ppl_w${week}_d3_legs1`,
    week_number: week,
    day_number: 3,
    day_label: 'Day 3',
    title: isPeakWeek ? 'Legs 1 · Light Taper' : 'Legs 1 · Pre-Exhaust',
    subtitle: isPeakWeek
      ? 'Reduced CNS Axial Load Prior to Bench 1RM Test'
      : 'Hany Rambod Pre-Exhaustion & Spine-Safe Quad/Hamstring Focus',
    phase_id: phaseId,
    is_rest_day: false,
    max_duration_minutes: 45,
    exercises: [
      {
        id: `ppl_w${week}_d3_mobility`,
        name: 'Dynamic Hip, Knee & Ankle Mobility',
        category: 'warmup',
        sets_summary: '1 block × 5–10 mins',
        working_sets_count: 1,
        reps_summary: '5–10 mins',
        load_summary: 'Dynamic Warm-up',
        rest_display: 'Continuous',
        rest_seconds: 45,
        execution_cue: 'Open hips, knees, and ankle dorsiflexion prior to pre-exhaustion sets.',
        sets: makeSets({
          workingCount: 1,
          repsDisplay: '8m',
          repsMin: 1,
          repsMax: 1,
          weightLbs: null,
          intensityLabel: 'Mobility Prep',
        }),
      },
      {
        id: `ppl_w${week}_d3_ham_curl`,
        name: 'Lying Hamstring Curls',
        category: 'pre_exhaust',
        pre_exhaust_order: 1,
        sets_summary: '2 sets × 10–12 reps',
        working_sets_count: 2,
        reps_summary: '10–12 reps',
        load_summary: isPeakWeek ? '85 lbs · Taper' : '110 lbs · 1–2 RIR',
        rest_display: '60–90 sec',
        rest_seconds: 75,
        execution_cue: 'Pre-Exhaustion 1 (Posterior Chain): Controlled eccentric, hips pressed into pad.',
        sets: makeSets({
          workingCount: 2,
          repsDisplay: '10–12',
          repsMin: 10,
          repsMax: 12,
          weightLbs: isPeakWeek ? 85 : 110,
          intensityLabel: isPeakWeek ? 'RPE 6–7' : '1–2 RIR · Pre-Exhaust 1',
        }),
      },
      {
        id: `ppl_w${week}_d3_leg_ext`,
        name: 'Leg Extensions',
        category: 'pre_exhaust',
        pre_exhaust_order: 2,
        sets_summary: '2 sets × 12–15 reps',
        working_sets_count: 2,
        reps_summary: '12–15 reps',
        load_summary: isPeakWeek ? '100 lbs · Taper' : '135 lbs · 1–2 RIR',
        rest_display: '60–90 sec',
        rest_seconds: 75,
        execution_cue:
          'Pre-Exhaustion 2 (Quads): Strict 2-second eccentric to pre-fatigue quads and minimize required axial loading.',
        sets: makeSets({
          workingCount: 2,
          repsDisplay: '12–15',
          repsMin: 12,
          repsMax: 15,
          weightLbs: isPeakWeek ? 100 : 135,
          intensityLabel: isPeakWeek ? 'RPE 6–7' : '1–2 RIR · Pre-Exhaust 2',
        }),
      },
      {
        id: `ppl_w${week}_d3_hack_squat`,
        name: 'Hack Squat',
        category: 'secondary_compound',
        sets_summary: `${isPeakWeek ? 2 : 4} working sets × 5–8 reps`,
        working_sets_count: isPeakWeek ? 2 : 4,
        reps_summary: '5–8 reps',
        load_summary: isPeakWeek ? '185 lbs · Taper' : '235 lbs · 1–2 RIR',
        rest_display: '2 min',
        rest_seconds: 120,
        execution_cue: 'Primary Compound: Back flat against pad, spine neutral, full knee flexion.',
        sets: makeSets({
          workingCount: isPeakWeek ? 2 : 4,
          repsDisplay: '5–8',
          repsMin: 5,
          repsMax: 8,
          weightLbs: isPeakWeek ? 185 : 235,
          intensityLabel: isPeakWeek ? 'RPE 7 · Taper' : '1–2 RIR',
        }),
      },
      ...(!isPeakWeek
        ? [
            {
              id: `ppl_w${week}_d3_lunges`,
              name: 'DB Bulgarian Split Squats or Walking Lunges',
              category: 'accessory' as ExerciseCategory,
              is_optional: true,
              sets_summary: '2 sets × 10–12 reps/leg',
              working_sets_count: 2,
              reps_summary: '10–12 / leg',
              load_summary: '45 lbs DBs · 1–2 RIR',
              rest_display: '90 sec',
              rest_seconds: 90,
              execution_cue: 'Unilateral finisher — controlled knee tracking; optional if under 45-min cap.',
              sets: makeSets({
                workingCount: 2,
                repsDisplay: '10–12',
                repsMin: 10,
                repsMax: 12,
                weightLbs: 45,
                intensityLabel: '1–2 RIR · Each Leg',
              }),
            },
          ]
        : []),
    ],
  };

  // DAY 4: Rest / High-Intensity Cardio (VO2 Max)
  const day4: DayWorkout = {
    session_id: `ppl_w${week}_d4_rest`,
    week_number: week,
    day_number: 4,
    day_label: 'Day 4',
    title: isPeakWeek ? 'Rest · Pre-Max CNS Taper' : 'Rest · VO2 Max / HIIT',
    subtitle: isPeakWeek
      ? 'Complete Systemic Rest Day Before Tomorrow’s 275 lbs Max Test'
      : 'Complete Upper-Body Muscular Rest + Dedicated VO2 Max Conditioning',
    phase_id: phaseId,
    is_rest_day: true,
    exercises: [
      {
        id: `ppl_w${week}_d4_rest_verify`,
        name: isPeakWeek
          ? 'Pre-Test Complete CNS & Upper-Body Rest'
          : 'Upper-Body Muscular Recovery Check',
        category: 'recovery',
        sets_summary: '1 daily verification',
        working_sets_count: 1,
        reps_summary: 'Full Recovery',
        load_summary: 'Rest Day',
        rest_display: 'Full Day',
        rest_seconds: 60,
        execution_cue: isPeakWeek
          ? 'Skip HIIT this week — hydrate, sleep 8+ hours, and keep glycogen full for tomorrow’s 275 lbs Bench Test.'
          : 'Complete upper-body muscular rest (ensures >=72h separation between Day 1 Heavy Bench and Day 5 Bench).',
        sets: makeSets({
          workingCount: 1,
          repsDisplay: 'Done',
          repsMin: 1,
          repsMax: 1,
          weightLbs: null,
          intensityLabel: 'Recovery Verified',
        }),
      },
    ],
    cardio: isPeakWeek
      ? undefined
      : {
          id: `cardio_w${week}_d4_hiit`,
          title: 'HIIT / VO2 Max Conditioning (Zone 4–5)',
          zone: 'Zone4_5_HIIT',
          placement: 'RestDay',
          duration_display: '20–30m HIIT or 45–60m Spin',
          duration_minutes: 25,
          modalities: '20–30 min Interval HIIT or 45–60 min Gym Spinning Class',
          hr_target_bpm: [160, 182],
          rule_note:
            'Scheduled exclusively on Rest Day when recovery is high. Never perform within 24h prior to Heavy Bench (Day 1) or Legs.',
          is_optional: true,
        },
  };

  // DAY 5 (Friday · Upper): Rolling Cadence
  // - Weeks 1–6: Week (w + 1) Day 1 Heavy Bench (Fri Dec 11 = W2 190 lbs; Fri Dec 18 = W3 195 lbs; etc.)
  // - Week 7: Week 8 Active Taper (3×3 @ 140 lbs)
  // - Week 8: 1RM MAX TEST (235 → 255 → 275 lbs)
  const nextHeavyWeek = Math.min(8, week + 1);
  const closeGripRow =
    nextHeavyWeek <= 4
      ? MASTER_SCHEDULE_ROWS.find(
          (r) => r.week === nextHeavyWeek && r.session === 'Day 1' && r.id.endsWith('_2')
        )
      : undefined;

  const day5Exercises: ExercisePrescription[] = isPeakWeek
    ? getDay2PrimaryBenchExercises(8)
    : [
        ...getDay1PrimaryBenchExercises(`ppl_w${week}_d5`, nextHeavyWeek),
        ...(closeGripRow
          ? [
              {
                id: `ppl_w${week}_d5_close_grip`,
                name: 'Close-Grip Bench Press',
                category: 'secondary_compound' as ExerciseCategory,
                sets_summary: `${closeGripRow.sets} sets × ${closeGripRow.reps} reps`,
                working_sets_count: closeGripRow.sets,
                reps_summary: `${closeGripRow.reps} reps`,
                load_summary: `${closeGripRow.loadDisplay} (${closeGripRow.intensity})`,
                rest_display: closeGripRow.rest,
                rest_seconds: closeGripRow.restSeconds,
                execution_cue: `${closeGripRow.notes}. Triceps lockout & chest drive.`,
                sets: makeSets({
                  workingCount: closeGripRow.sets,
                  repsDisplay: closeGripRow.reps,
                  repsMin: 8,
                  repsMax: 8,
                  weightLbs: closeGripRow.loadLbs,
                  intensityLabel: `${closeGripRow.intensity} · Lockout`,
                }),
              },
            ]
          : []),
        {
          id: `ppl_w${week}_d5_pulldown`,
          name: 'Lat Pulldown',
          category: 'secondary_compound',
          sets_summary: `1 warm-up + ${week <= 4 ? 3 : 2} working × 5–8 reps`,
          working_sets_count: week <= 4 ? 3 : 2,
          reps_summary: '5–8 reps',
          load_summary: '160 lbs · 1–2 RIR',
          rest_display: '2 min',
          rest_seconds: 120,
          execution_cue: 'Depress shoulder blades first, pull elbows down to sides.',
          sets: makeSets({
            warmupCount: 1,
            warmupWeightLbs: 105,
            workingCount: week <= 4 ? 3 : 2,
            repsDisplay: '5–8',
            repsMin: 5,
            repsMax: 8,
            weightLbs: 160,
            intensityLabel: '1–2 RIR',
          }),
        },
        {
          id: `ppl_w${week}_d5_row`,
          name: 'Cable or Chest-Supported Row',
          category: 'secondary_compound',
          sets_summary: `${week <= 4 ? 3 : 2} working sets × 5–8 reps`,
          working_sets_count: week <= 4 ? 3 : 2,
          reps_summary: '5–8 reps',
          load_summary: '160 lbs · 1–2 RIR',
          rest_display: '2 min',
          rest_seconds: 120,
          execution_cue: 'Upper-back shelf thickness; pause briefly at peak retraction.',
          sets: makeSets({
            workingCount: week <= 4 ? 3 : 2,
            repsDisplay: '5–8',
            repsMin: 5,
            repsMax: 8,
            weightLbs: 160,
            intensityLabel: '1–2 RIR',
          }),
        },
      ];

  const day5: DayWorkout = {
    session_id: `ppl_w${week}_d5_upper`,
    week_number: week,
    day_number: 5,
    day_label: 'Day 5',
    title: isPeakWeek
      ? '1RM Max Test · 275 Goal'
      : nextHeavyWeek === 8
      ? 'Upper · Active Taper'
      : `Upper · W${nextHeavyWeek} Heavy Bench`,
    subtitle: isPeakWeek
      ? 'Peak Execution Day: Warm-up Ramp + 235 / 255 / 275 lbs Attempts'
      : nextHeavyWeek === 8
      ? 'Week 8 Active Taper (3×3 @ 140 lbs) + Upper Maintenance'
      : `Week ${nextHeavyWeek} Day 1 Heavy Bench Protocol (96h+ recovery) + Upper Maintenance`,
    phase_id: phaseId,
    is_rest_day: false,
    max_duration_minutes: isPeakWeek ? 60 : 45,
    exercises: day5Exercises,
    cardio: isPeakWeek
      ? undefined
      : {
          id: `cardio_w${week}_d5`,
          title: 'Post-Lift Zone 2 Aerobic Base',
          zone: 'Zone2',
          placement: 'PostLift',
          duration_display: '30–45 mins',
          duration_minutes: 30,
          modalities: 'Step Climber steady-state, easy jog, or Zone 2 spin',
          hr_target_bpm: [125, 142],
          rule_note: 'Low CNS strain Zone 2 aerobic base immediately following Upper session.',
          is_optional: true,
        },
  };

  // DAY 6: Lower 2 (Glute / Unilateral Focus)
  const day6: DayWorkout = {
    session_id: `ppl_w${week}_d6_lower2`,
    week_number: week,
    day_number: 6,
    day_label: 'Day 6',
    title: 'Lower 2 · Glute & Unilateral',
    subtitle: 'Glute Bridge + Smith Bulgarian Split Squats + Squats & Calves',
    phase_id: phaseId,
    is_rest_day: false,
    max_duration_minutes: 45,
    exercises: [
      {
        id: `ppl_w${week}_d6_glute_bridge`,
        name: 'Plate-Loaded Glute Bridge Machine',
        category: 'secondary_compound',
        sets_summary: '1 warm-up + 3 working × 5–8 reps',
        working_sets_count: 3,
        reps_summary: '5–8 reps',
        load_summary: '225 lbs · 1–2 RIR',
        rest_display: '2 min',
        rest_seconds: 120,
        execution_cue: 'Chin tucked, full hip lockout squeeze — builds leg-drive hip power for bench.',
        sets: makeSets({
          warmupCount: 1,
          warmupWeightLbs: 135,
          workingCount: 3,
          repsDisplay: '5–8',
          repsMin: 5,
          repsMax: 8,
          weightLbs: 225,
          intensityLabel: '1–2 RIR',
        }),
      },
      {
        id: `ppl_w${week}_d6_bss`,
        name: 'Smith Machine Weighted Bulgarian Split Squats',
        category: 'secondary_compound',
        sets_summary: '1 warm-up + 3 working × 5–8 reps/leg',
        working_sets_count: 3,
        reps_summary: '5–8 / leg',
        load_summary: '145 lbs · 1–2 RIR',
        rest_display: '2 min',
        rest_seconds: 120,
        execution_cue: 'Deep unilateral stretch, controlled descent, drive forcefully through front foot.',
        sets: makeSets({
          warmupCount: 1,
          warmupWeightLbs: 95,
          workingCount: 3,
          repsDisplay: '5–8',
          repsMin: 5,
          repsMax: 8,
          weightLbs: 145,
          intensityLabel: '1–2 RIR · Each Leg',
        }),
      },
      {
        id: `ppl_w${week}_d6_smith_squat`,
        name: 'Smith Machine Regular Squats',
        category: 'accessory',
        sets_summary: '2 sets × 10–12 reps',
        working_sets_count: 2,
        reps_summary: '10–12 reps',
        load_summary: '185 lbs · RPE 8',
        rest_display: '90 sec',
        rest_seconds: 90,
        execution_cue: 'Controlled quad/glute hypertrophy finisher without axial lower-back grind.',
        sets: makeSets({
          workingCount: 2,
          repsDisplay: '10–12',
          repsMin: 10,
          repsMax: 12,
          weightLbs: 185,
          intensityLabel: 'RPE 8',
        }),
      },
      {
        id: `ppl_w${week}_d6_calves`,
        name: 'Standing or Seated Calf Raises',
        category: 'accessory',
        sets_summary: '3 sets × 10–15 reps',
        working_sets_count: 3,
        reps_summary: '10–15 reps',
        load_summary: '135 lbs · 1–2 RIR',
        rest_display: '90 sec',
        rest_seconds: 90,
        execution_cue: '1-second pause in deep ankle stretch + full plantarflexion squeeze at top.',
        sets: makeSets({
          workingCount: 3,
          repsDisplay: '10–15',
          repsMin: 10,
          repsMax: 15,
          weightLbs: 135,
          intensityLabel: '1–2 RIR',
        }),
      },
    ],
    cardio: {
      id: `cardio_w${week}_d6`,
      title: 'Post-Lower Zone 2 Conditioning',
      zone: 'Zone2',
      placement: 'PostLift',
      duration_display: '30–40 mins',
      duration_minutes: 30,
      modalities: 'Easy incline walk, bike, or Zone 2 spin',
      hr_target_bpm: [125, 140],
      rule_note: 'Optional Zone 2 blood-flow session; keep effort easy ahead of Day 7 rest.',
      is_optional: true,
    },
  };

  // DAY 7: Rest / Active Recovery
  const day7: DayWorkout = {
    session_id: `ppl_w${week}_d7_rest`,
    week_number: week,
    day_number: 7,
    day_label: 'Day 7',
    title: 'Rest · Active Recovery',
    subtitle: 'Full Systemic Recovery Ahead of Next Week’s Heavy Bench',
    phase_id: phaseId,
    is_rest_day: true,
    exercises: [
      {
        id: `ppl_w${week}_d7_recovery`,
        name: 'Full Rest, Passive Stretching & Light Walk',
        category: 'recovery',
        sets_summary: '1 recovery check',
        working_sets_count: 1,
        reps_summary: '20–30m walk / stretch',
        load_summary: 'Active Recovery',
        rest_display: 'Full Day',
        rest_seconds: 60,
        execution_cue:
          'Strict Rule: Never perform HIIT or high-resistance cycling within 24h prior to Day 1 Heavy Bench.',
        sets: makeSets({
          workingCount: 1,
          repsDisplay: 'Done',
          repsMin: 1,
          repsMax: 1,
          weightLbs: null,
          intensityLabel: 'Active Recovery',
        }),
      },
    ],
  };

  const day1: DayWorkout = {
    session_id: `ppl_w${week}_d1_push`,
    week_number: week,
    day_number: 1,
    day_label: 'Day 1',
    title: isPeakWeek
      ? 'Push · Active Recovery'
      : week === 1
      ? 'Push · Heavy Bench'
      : week <= 4
      ? 'Push · Paused Bench'
      : 'Push · Speed Bench',
    subtitle: isPeakWeek
      ? 'Final Upper-Body Mobility & Recovery Window Before Friday 1RM Test'
      : week === 1
      ? 'Week 1 Primary Heavy Bench Protocol (3×4 @ 185 lbs) + Push Accessories'
      : week <= 4
      ? `Week ${week} Day 2 Paused Bench (5×5 @ ${150 + week * 5} lbs) + Face Pulls & Triceps`
      : `Week ${week} Day 2 Speed Bench (6×3 @ ${150 + (week - 5) * 5} lbs) + Face Pulls & Triceps`,
    phase_id: phaseId,
    is_rest_day: false,
    max_duration_minutes: 45,
    recommended_rest_hours_after: 72,
    exercises: day1Exercises,
  };

  return [day1, day2, day3, day4, day5, day6, day7];
}

// ============================================================================
// 2. EXACT SECTION 3 MASTER SCHEDULE (2-Day Bench Peaking Protocol)
// ============================================================================
function buildBench2DayWeek(week: number): DayWorkout[] {
  const phase = getPhaseForWeek(week);
  const rowsD1 = MASTER_SCHEDULE_ROWS.filter((r) => r.week === week && r.session === 'Day 1');
  const rowsD2 = MASTER_SCHEDULE_ROWS.filter((r) => r.week === week && r.session === 'Day 2');

  const mapRowToExercise = (row: MasterScheduleRow, idx: number): ExercisePrescription => {
    const isPrimary = idx === 0 || row.exercise.includes('Attempt') || row.exercise.includes('Singles');
    const isWarmup = row.exercise.includes('Warm-Up Ramp');
    if (isWarmup) {
      return buildMaxTestWarmupExercise('bench_w8_max_warmup');
    }

    // Share primary bench IDs so switching between splits preserves your logged bench sets!
    let sharedId = row.id;
    if (row.session === 'Day 1' && idx === 0) sharedId = `bench_primary_w${week}_d1`;
    if (row.session === 'Day 1' && row.exercise.includes('Singles')) sharedId = `bench_singles_w${week}_d1`;
    if (row.session === 'Day 2' && idx === 0 && week <= 7) sharedId = `bench_secondary_w${week}_d2`;
    if (row.id === 'ms_w8_4') sharedId = 'bench_w8_attempt_1';
    if (row.id === 'ms_w8_5') sharedId = 'bench_w8_attempt_2';
    if (row.id === 'ms_w8_6') sharedId = 'bench_w8_attempt_3';

    const repParts = row.reps.split('–').map((n) => parseInt(n, 10));
    const repsMin = Number.isNaN(repParts[0]) ? 1 : repParts[0];
    const repsMax = repParts[1] && !Number.isNaN(repParts[1]) ? repParts[1] : repsMin;

    return {
      id: sharedId,
      name: row.exercise,
      category: isPrimary ? 'primary_bench' : 'secondary_compound',
      is_primary_bench: isPrimary,
      sets_summary: `${row.sets} ${row.sets === 1 ? 'set' : 'sets'} × ${row.reps} ${
        row.reps === '1' ? 'rep' : 'reps'
      }`,
      working_sets_count: row.sets,
      reps_summary: `${row.reps} ${row.reps === '1' ? 'rep' : 'reps'}`,
      load_summary: row.loadLbs ? `${row.loadDisplay} (${row.intensity})` : row.intensity,
      rest_display: row.rest,
      rest_seconds: row.restSeconds,
      execution_cue: row.notes,
      sets: makeSets({
        workingCount: row.sets,
        repsDisplay: row.reps,
        repsMin,
        repsMax,
        weightLbs: row.loadLbs,
        intensityLabel: row.intensity,
        pauseSeconds: row.exercise.includes('Paused') ? 2 : undefined,
      }),
    };
  };

  const d1Exercises: ExercisePrescription[] = [
    ...(week <= 7 ? [buildBenchWarmupExercise(`b2d_w${week}_warmup`, week >= 5)] : []),
    ...rowsD1.map(mapRowToExercise),
  ];

  const d2Exercises: ExercisePrescription[] = rowsD2.map(mapRowToExercise);

  return [
    {
      session_id: `b2d_w${week}_d1`,
      week_number: week,
      day_number: 1,
      day_label: 'Day 1',
      title: week === 8 ? 'Day 1 · Active Taper' : 'Day 1 · Heavy Bench',
      subtitle:
        week === 8
          ? 'Early-Week Taper (60% Speed Bench + Light Lat Row)'
          : `Primary Heavy Bench Strain + Supporting Press & Row`,
      phase_id: phase.phase_id,
      is_rest_day: false,
      recommended_rest_hours_after: 72,
      exercises: d1Exercises,
    },
    {
      session_id: `b2d_w${week}_d2`,
      week_number: week,
      day_number: 2,
      day_label: 'Day 2',
      title:
        week === 8
          ? 'Day 2 · 1RM Max Test'
          : week <= 4
          ? 'Day 2 · Volume & Pause'
          : 'Day 2 · Speed / Dynamic',
      subtitle:
        week === 8
          ? '72–96h Post-Day 1: Warm-up Ramp + 235 / 255 / 275 lbs Max Attempts'
          : 'Minimum 72 Hours Separation Post-Day 1',
      phase_id: phase.phase_id,
      is_rest_day: false,
      exercises: d2Exercises,
    },
  ];
}

// ============================================================================
// 3. ALTERNATIVE 4-DAY RECOVERY SPLIT (Upper / Lower / Rest / Upper / Lower / Rest / Rest)
// ============================================================================
function buildUpperLower4DayWeek(week: number): DayWorkout[] {
  const ppl = buildPplWeek(week);
  const phaseId = getPhaseForWeek(week).phase_id;

  // Map Upper 1 (Day 1 Push Bench + Pull rows), Lower 1 (Legs 1), Rest, Upper 2 (Day 5), Lower 2 (Day 6), Rest (HIIT), Rest
  const upper1Exercises: ExercisePrescription[] =
    week === 8
      ? ppl[0].exercises
      : [
          ...ppl[0].exercises.filter((e) => !e.is_optional),
          ppl[1].exercises[0], // Pull-ups
          ppl[1].exercises[1], // Row
        ];

  return [
    {
      ...ppl[0],
      session_id: `ul_w${week}_d1`,
      day_number: 1,
      day_label: 'Day 1',
      title:
        week === 8
          ? 'Upper 1 · Recovery'
          : week === 1
          ? 'Upper 1 · Heavy Bench'
          : week <= 4
          ? 'Upper 1 · Paused Bench'
          : 'Upper 1 · Speed Bench',
      subtitle: ppl[0].subtitle,
      exercises: upper1Exercises,
    },
    {
      ...ppl[2],
      session_id: `ul_w${week}_d2`,
      day_number: 2,
      day_label: 'Day 2',
      title: 'Lower 1 · Pre-Exhaust',
    },
    {
      ...ppl[3],
      session_id: `ul_w${week}_d3`,
      day_number: 3,
      day_label: 'Day 3',
      title: 'Rest · Recovery / HIIT',
    },
    {
      ...ppl[4],
      session_id: `ul_w${week}_d4`,
      day_number: 4,
      day_label: 'Day 4',
      title: ppl[4].title.replace('Upper ·', 'Upper 2 ·'),
    },
    {
      ...ppl[5],
      session_id: `ul_w${week}_d5`,
      day_number: 5,
      day_label: 'Day 5',
      title: 'Lower 2 · Glute & Unilateral',
    },
    {
      session_id: `ul_w${week}_d6`,
      week_number: week,
      day_number: 6,
      day_label: 'Day 6',
      title: 'Rest · Zone 2 / Mobility',
      subtitle: 'Elevated Recovery Margin + Optional Aerobic Conditioning',
      phase_id: phaseId,
      is_rest_day: true,
      exercises: [
        {
          id: `ul_w${week}_d6_rest`,
          name: 'Systemic Recovery & Light Mobility',
          category: 'recovery',
          sets_summary: '1 recovery check',
          working_sets_count: 1,
          reps_summary: 'Full Recovery',
          load_summary: 'Rest Day',
          rest_display: 'Full Day',
          rest_seconds: 60,
          execution_cue: 'Elevated recovery margin from 4-day UL-UL split.',
          sets: makeSets({
            workingCount: 1,
            repsDisplay: 'Done',
            repsMin: 1,
            repsMax: 1,
            weightLbs: null,
            intensityLabel: 'Recovery',
          }),
        },
      ],
    },
    {
      ...ppl[6],
      session_id: `ul_w${week}_d7`,
      day_number: 7,
      day_label: 'Day 7',
    },
  ];
}

const PROGRAM_CACHE: Record<SplitVariant, Record<number, DayWorkout[]>> = {
  PPL_UL_5DAY: {},
  BENCH_2DAY: {},
  UL_UL_4DAY: {},
};

for (let w = 1; w <= 8; w++) {
  PROGRAM_CACHE.PPL_UL_5DAY[w] = buildPplWeek(w);
  PROGRAM_CACHE.BENCH_2DAY[w] = buildBench2DayWeek(w);
  PROGRAM_CACHE.UL_UL_4DAY[w] = buildUpperLower4DayWeek(w);
}

export function getWeekWorkouts(split: SplitVariant, week: number): DayWorkout[] {
  return PROGRAM_CACHE[split][week] ?? PROGRAM_CACHE.PPL_UL_5DAY[1];
}

export function getAllWeeksWorkouts(split: SplitVariant): DayWorkout[][] {
  return Array.from({ length: 8 }, (_, idx) => getWeekWorkouts(split, idx + 1));
}
