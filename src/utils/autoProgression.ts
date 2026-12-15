import {
  DayWorkout,
  ExercisePrescription,
  ExerciseSubstitution,
  ExerciseVerification,
} from '../types/workout';

export interface ExerciseProgressionTarget {
  repRange: [number, number];
  lastSessionLabel: string | null;
  lastWeightLbs: number | null;
  lastAvgReps: number | null;
  todayTargetLabel: string;
  recommendedWeightLbs: number | null;
  recommendedReps: number;
  progressionCue: string;
}

export function parseRepRange(prescribedReps: string): [number, number] {
  const cleaned = prescribedReps.replace(/–|—/g, '-').trim();
  const rangeMatch = cleaned.match(/(\d+)\s*-\s*(\d+)/);
  if (rangeMatch) {
    const a = parseInt(rangeMatch[1], 10);
    const b = parseInt(rangeMatch[2], 10);
    if (!Number.isNaN(a) && !Number.isNaN(b) && b >= a) {
      return [a, b];
    }
  }
  const singleMatch = cleaned.match(/(\d+)/);
  if (singleMatch) {
    const n = parseInt(singleMatch[1], 10);
    if (!Number.isNaN(n) && n > 0) {
      return [Math.max(1, n - 2), n];
    }
  }
  return [8, 10];
}

function normalizeExName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function computeExerciseProgression(opts: {
  exercise: ExercisePrescription;
  currentDay: DayWorkout;
  allDays: DayWorkout[];
  exercisesState: Record<string, ExerciseVerification>;
  substitutionsState: Record<string, ExerciseSubstitution>;
  fallbackWeightLbs: number | null;
}): ExerciseProgressionTarget {
  const {
    exercise,
    currentDay,
    allDays,
    exercisesState,
    substitutionsState,
    fallbackWeightLbs,
  } = opts;

  const workingSets = exercise.sets.filter((s) => !s.is_warmup);
  const sampleSet = workingSets[0] ?? exercise.sets[0];
  const repRange: [number, number] =
    sampleSet && sampleSet.target_reps_min > 0 && sampleSet.target_reps_max >= sampleSet.target_reps_min
      ? [sampleSet.target_reps_min, sampleSet.target_reps_max]
      : parseRepRange(sampleSet?.target_reps_display ?? '8-10');
  const [minRep, maxRep] = repRange;

  const currentSub = substitutionsState[exercise.id];
  const activeNormName = normalizeExName(
    currentSub ? currentSub.name : exercise.name
  );

  // Locate current day index in chronological schedule
  const currentIdx = allDays.findIndex(
    (d) =>
      d.week_number === currentDay.week_number &&
      d.day_number === currentDay.day_number
  );
  const searchDays =
    currentIdx > 0 ? allDays.slice(0, currentIdx).reverse() : [];

  let lastWeightLbs: number | null = null;
  let lastRepsList: number[] = [];

  for (const prevDay of searchDays) {
    for (const prevEx of prevDay.exercises) {
      const prevSub = substitutionsState[prevEx.id];
      const prevNorm = normalizeExName(prevSub ? prevSub.name : prevEx.name);
      if (prevNorm !== activeNormName) continue;

      const prevVerify = exercisesState[prevEx.id];
      if (!prevVerify) continue;

      const prevWorking = prevEx.sets.filter((s) => !s.is_warmup);
      const weights: number[] = [];
      const reps: number[] = [];

      prevWorking.forEach((s) => {
        const logged = prevVerify.sets?.[s.set_index];
        if (logged?.completed) {
          const w = parseFloat(logged.actual_weight_lbs);
          const r = parseInt(logged.actual_reps, 10);
          if (!Number.isNaN(r) && r > 0) {
            reps.push(r);
            if (!Number.isNaN(w) && w >= 0) weights.push(w);
          }
        }
      });

      if (reps.length > 0) {
        lastRepsList = reps;
        lastWeightLbs =
          weights.length > 0
            ? Math.round(weights.reduce((a, b) => a + b, 0) / weights.length)
            : null;
        break;
      }
    }
    if (lastRepsList.length > 0) break;
  }

  if (lastRepsList.length === 0) {
    const startWeight = fallbackWeightLbs;
    const weightStr =
      startWeight && startWeight > 0 ? `${startWeight} lbs × ` : '';
    return {
      repRange,
      lastSessionLabel: null,
      lastWeightLbs: null,
      lastAvgReps: null,
      todayTargetLabel: `${weightStr}${minRep}–${maxRep} reps`,
      recommendedWeightLbs: startWeight,
      recommendedReps: minRep,
      progressionCue: 'Baseline session — hit target range',
    };
  }

  const minHit = Math.min(...lastRepsList);
  const avgReps =
    lastRepsList.reduce((a, b) => a + b, 0) / lastRepsList.length;
  const allSetsHitTop = lastRepsList.every((r) => r >= maxRep);

  const lastWeightDisplay =
    lastWeightLbs !== null && lastWeightLbs > 0 ? `${lastWeightLbs} lbs × ` : '';
  const allSameReps = lastRepsList.every((r) => r === lastRepsList[0]);
  const repsSummary = allSameReps
    ? `${lastRepsList[0]} reps`
    : lastRepsList.join('/');
  const lastSessionLabel = `${lastWeightDisplay}${repsSummary}`;

  let recommendedWeightLbs = lastWeightLbs;
  let recommendedReps = minRep;
  let progressionCue = '';

  if (allSetsHitTop) {
    recommendedWeightLbs =
      lastWeightLbs !== null && lastWeightLbs > 0
        ? lastWeightLbs + 5
        : lastWeightLbs;
    recommendedReps = minRep;
    progressionCue =
      lastWeightLbs !== null && lastWeightLbs > 0
        ? 'Hit top of range last time (+5 lbs)'
        : 'Hit top of range last time';
  } else if (minHit >= minRep || Math.round(avgReps) >= minRep) {
    recommendedWeightLbs = lastWeightLbs;
    recommendedReps = Math.min(maxRep, Math.round(avgReps) + 1);
    progressionCue = 'In range — aim for +1 rep';
  } else if (avgReps <= minRep - 3 && lastWeightLbs !== null && lastWeightLbs >= 20) {
    recommendedWeightLbs = Math.max(5, Math.round((lastWeightLbs - 5) / 5) * 5);
    recommendedReps = minRep;
    progressionCue = 'Slightly lighter (-5 lbs) to rebuild cleanly';
  } else {
    recommendedWeightLbs = lastWeightLbs;
    recommendedReps = minRep;
    progressionCue = 'Hold weight & build back to target';
  }

  const nextWeightDisplay =
    recommendedWeightLbs !== null && recommendedWeightLbs > 0
      ? `${recommendedWeightLbs} lbs × `
      : '';
  const todayTargetLabel = `${nextWeightDisplay}${recommendedReps} reps`;

  return {
    repRange,
    lastSessionLabel,
    lastWeightLbs,
    lastAvgReps: Math.round(avgReps * 10) / 10,
    todayTargetLabel,
    recommendedWeightLbs,
    recommendedReps,
    progressionCue,
  };
}

export interface WorkoutMilestoneHighlight {
  exerciseName: string;
  badge: string;
  detail: string;
}

export function computePostWorkoutMilestones(opts: {
  currentDay: DayWorkout;
  allDays: DayWorkout[];
  exercisesState: Record<string, ExerciseVerification>;
  substitutionsState: Record<string, ExerciseSubstitution>;
}): WorkoutMilestoneHighlight[] {
  const { currentDay, allDays, exercisesState, substitutionsState } = opts;
  const currentIdx = allDays.findIndex(
    (d) =>
      d.week_number === currentDay.week_number &&
      d.day_number === currentDay.day_number
  );
  const priorDays = currentIdx > 0 ? allDays.slice(0, currentIdx) : [];
  const highlights: WorkoutMilestoneHighlight[] = [];

  for (const ex of currentDay.exercises) {
    const todayVerify = exercisesState[ex.id];
    if (!todayVerify) continue;

    const sub = substitutionsState[ex.id];
    const exName = sub ? sub.name : ex.name;
    const normName = normalizeExName(exName);

    let todayMaxWeight = 0;
    let todayMaxReps = 0;
    let todayBestRepsAtMaxWeight = 0;

    ex.sets.forEach((s) => {
      if (s.is_warmup) return;
      const logged = todayVerify.sets?.[s.set_index];
      if (!logged?.completed) return;
      const w = parseFloat(logged.actual_weight_lbs) || 0;
      const r = parseInt(logged.actual_reps, 10) || 0;
      if (w > todayMaxWeight) {
        todayMaxWeight = w;
        todayBestRepsAtMaxWeight = r;
      } else if (w === todayMaxWeight && r > todayBestRepsAtMaxWeight) {
        todayBestRepsAtMaxWeight = r;
      }
      if (r > todayMaxReps) todayMaxReps = r;
    });

    if (todayMaxReps === 0) continue;

    let priorMaxWeight = 0;
    let priorMaxRepsAtTodayWeight = 0;
    let hadPrior = false;

    for (const pd of priorDays) {
      for (const pex of pd.exercises) {
        const psub = substitutionsState[pex.id];
        if (normalizeExName(psub ? psub.name : pex.name) !== normName) continue;
        const pv = exercisesState[pex.id];
        if (!pv) continue;

        pex.sets.forEach((s) => {
          if (s.is_warmup) return;
          const l = pv.sets?.[s.set_index];
          if (!l?.completed) return;
          hadPrior = true;
          const w = parseFloat(l.actual_weight_lbs) || 0;
          const r = parseInt(l.actual_reps, 10) || 0;
          if (w > priorMaxWeight) priorMaxWeight = w;
          if (w >= todayMaxWeight && r > priorMaxRepsAtTodayWeight) {
            priorMaxRepsAtTodayWeight = r;
          }
        });
      }
    }

    if (hadPrior && todayMaxWeight > priorMaxWeight && todayMaxWeight > 0) {
      highlights.push({
        exerciseName: exName,
        badge: 'New Best Weight',
        detail: `${todayMaxWeight} lbs × ${todayBestRepsAtMaxWeight} reps (up from ${priorMaxWeight} lbs)`,
      });
    } else if (
      hadPrior &&
      todayBestRepsAtMaxWeight > priorMaxRepsAtTodayWeight &&
      priorMaxRepsAtTodayWeight > 0
    ) {
      highlights.push({
        exerciseName: exName,
        badge: 'New Rep Best',
        detail: `${todayBestRepsAtMaxWeight} reps @ ${
          todayMaxWeight > 0 ? `${todayMaxWeight} lbs` : 'BW'
        } (up from ${priorMaxRepsAtTodayWeight} reps)`,
      });
    }
  }

  return highlights;
}
