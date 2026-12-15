import { getAllWeeksWorkouts } from '../data/programData';
import { getLibraryProtocolWeek } from '../data/protocolsLibrary';
import { MealType, NutritionStoreState } from '../types/nutrition';
import {
  ExerciseVerification,
  ProtocolId,
  ProtocolTrack,
  SplitVariant,
} from '../types/workout';
import { getDayCalendarLabel, TodayProgramContext } from './calendar';

export type ProgressMetric = 'workouts' | 'calories';

export interface ProgressPoint {
  isoDate: string;
  shortDate: string;
  label: string;
  isRestDay: boolean;
  dailyValue: number; // 1 or 0
  cumulativeValue: number;
  cumulativeGoal: number;
}

export interface ProgressSeriesResult {
  points: ProgressPoint[];
  latestDaily: number;
  cumulativeTotal: number;
  cumulativeGoalTotal: number;
  calloutText: string;
}

function getDayCaloriesAndGoalStatus(
  nutritionState: NutritionStoreState,
  isoDate: string
): { logged: boolean; withinGoal: boolean } {
  const day = nutritionState.logsByDate[isoDate];
  if (!day) return { logged: false, withinGoal: false };

  const meals: MealType[] = ['breakfast', 'lunch', 'dinner', 'snacks'];
  let foodCalories = 0;
  let entries = 0;
  meals.forEach((m) => {
    day.meals[m].forEach((e) => {
      entries += 1;
      foodCalories += e.caloriesPerServing * e.servings;
    });
  });

  if (entries === 0 || foodCalories <= 0) {
    return { logged: false, withinGoal: false };
  }

  const manualEx = day.manualExercises.reduce(
    (s, e) => s + e.caloriesBurned,
    0
  );
  const effectiveGoal =
    nutritionState.goals.dailyCalories +
    (nutritionState.goals.addExerciseCalories ? manualEx : 0);

  return {
    logged: true,
    withinGoal: Math.round(foodCalories) <= effectiveGoal + 50,
  };
}

export function buildProgressSeries(opts: {
  metric: ProgressMetric;
  protocolId: ProtocolId;
  protocolTrack: ProtocolTrack;
  splitVariant: SplitVariant;
  exercisesState: Record<string, ExerciseVerification>;
  nutritionState: NutritionStoreState;
  todayContext: TodayProgramContext;
}): ProgressSeriesResult {
  const {
    metric,
    protocolId,
    protocolTrack,
    splitVariant,
    exercisesState,
    nutritionState,
    todayContext,
  } = opts;

  const isBench = protocolId === 'bench_275';
  const effectiveSplit: SplitVariant = isBench ? splitVariant : 'PPL_UL_5DAY';
  const allWeeks = isBench
    ? getAllWeeksWorkouts(effectiveSplit)
    : [getLibraryProtocolWeek(protocolId, protocolTrack)];

  const dayRecords: Array<{
    isoDate: string;
    shortDate: string;
    weekdayShort: string;
    isRestDay: boolean;
    value: number;
  }> = [];

  for (let wIdx = 0; wIdx < allWeeks.length; wIdx++) {
    const weekNum = wIdx + 1;
    const days = allWeeks[wIdx];

    for (const day of days) {
      const cal = getDayCalendarLabel(
        todayContext.programStartMondayIso,
        weekNum,
        day.day_number,
        effectiveSplit
      );

      let workoutDone = false;
      if (!day.is_rest_day) {
        let verifiedReq = 0;
        let totalReq = 0;
        let anySetCompleted = false;

        for (const ex of day.exercises) {
          if (!ex.is_optional) totalReq += 1;
          const exState = exercisesState[ex.id];
          if (!ex.is_optional && exState?.verified) verifiedReq += 1;
          for (const s of ex.sets) {
            if (exState?.sets?.[s.set_index]?.completed) {
              anySetCompleted = true;
            }
          }
        }
        workoutDone =
          totalReq > 0 ? verifiedReq >= totalReq : anySetCompleted;
      }

      const calStatus = getDayCaloriesAndGoalStatus(nutritionState, cal.isoDate);
      const value =
        metric === 'workouts'
          ? workoutDone
            ? 1
            : 0
          : calStatus.withinGoal
          ? 1
          : 0;

      dayRecords.push({
        isoDate: cal.isoDate,
        shortDate: cal.shortDate,
        weekdayShort: cal.weekdayShort,
        isRestDay: day.is_rest_day,
        value,
      });
    }
  }

  let lastActiveIdx = -1;
  let todayIdx = -1;
  dayRecords.forEach((rec, i) => {
    if (rec.value > 0) lastActiveIdx = i;
    if (rec.isoDate === todayContext.todayIso) todayIdx = i;
  });

  const endIdx = Math.max(
    todayIdx >= 0 ? todayIdx : 6,
    lastActiveIdx,
    Math.min(dayRecords.length - 1, 6)
  );
  const sliced = dayRecords.slice(0, endIdx + 1);

  // Strictly monotonic cumulative curve: cumulative[i] = cumulative[i - 1] + daily[i]
  // Paired with rising Personal Benchmark pace line (0.75 per scheduled training day, or 0.75 per day for calories)
  let runningTotal = 0;
  let runningBenchmark = 0;

  const points: ProgressPoint[] = sliced.map((rec) => {
    runningTotal = runningTotal + Math.max(0, rec.value);

    if (metric === 'workouts') {
      if (!rec.isRestDay) {
        runningBenchmark += 0.8;
      }
    } else {
      runningBenchmark += 0.75;
    }

    return {
      isoDate: rec.isoDate,
      shortDate: rec.shortDate,
      label: `${rec.weekdayShort} ${rec.shortDate}`,
      isRestDay: rec.isRestDay,
      dailyValue: rec.value,
      cumulativeValue: runningTotal,
      cumulativeGoal: Math.round(runningBenchmark * 10) / 10,
    };
  });

  const latestPoint = points[points.length - 1] ?? {
    dailyValue: 0,
    cumulativeValue: 0,
    cumulativeGoal: 0,
    isRestDay: false,
  };

  // Dynamic layman-friendly 1-line callout
  let calloutText = '';
  if (metric === 'workouts') {
    if (runningTotal === 0) {
      calloutText =
        'Complete your first workout to start building your cumulative streak.';
    } else if (latestPoint.isRestDay && latestPoint.dailyValue === 0) {
      calloutText =
        'Rest day locked in—your cumulative progress holds steady.';
    } else if (latestPoint.dailyValue > 0) {
      calloutText =
        runningTotal >= Math.round(latestPoint.cumulativeGoal)
          ? 'Nice consistency: you added to your cumulative total and stayed ahead of your usual pace.'
          : 'Great session logged—your cumulative workout total stepped up today.';
    } else {
      calloutText =
        'Your cumulative total holds steady—finish today’s workout to step the line up.';
    }
  } else {
    if (runningTotal === 0) {
      calloutText =
        'Hit your daily calorie goal to start stepping up your nutrition curve.';
    } else if (latestPoint.dailyValue > 0) {
      calloutText =
        'Nice consistency: you hit your calorie goal today and added to your cumulative total.';
    } else {
      calloutText =
        'Your calorie goal total holds steady—stay within target today to step it up.';
    }
  }

  return {
    points,
    latestDaily: latestPoint.dailyValue,
    cumulativeTotal: runningTotal,
    cumulativeGoalTotal: Math.round(runningBenchmark),
    calloutText,
  };
}
