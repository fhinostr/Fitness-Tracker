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

export type ProgressMetric = 'sets' | 'calories' | 'reps';

export interface ProgressPoint {
  isoDate: string;
  shortDate: string;
  label: string;
  isRestDay: boolean;
  dailyValue: number;
  cumulativeValue: number;
  cumulativeGoal: number;
  movingAvg7: number;
}

export interface ProgressSeriesResult {
  points: ProgressPoint[];
  adaptiveGoal: number;
  cumulativeGoalTotal: number;
  latestDaily: number;
  cumulativeTotal: number;
  movingAvgLatest: number;
  calloutText: string;
  weeklySessionsDone: number;
  weeklySessionsTarget: number;
}

function percentile70(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  if (sorted.length === 1) return sorted[0];
  const idx = 0.7 * (sorted.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  const frac = idx - lo;
  return Math.round(sorted[lo] + frac * (sorted[hi] - sorted[lo]));
}

function getCaloriesForIso(
  nutritionState: NutritionStoreState,
  isoDate: string
): number {
  const day = nutritionState.logsByDate[isoDate];
  if (!day) return 0;
  const meals: MealType[] = ['breakfast', 'lunch', 'dinner', 'snacks'];
  let total = 0;
  meals.forEach((m) => {
    day.meals[m].forEach((e) => {
      total += e.caloriesPerServing * e.servings;
    });
  });
  return Math.round(total);
}

export function buildProgressSeries(opts: {
  metric: ProgressMetric;
  protocolId: ProtocolId;
  protocolTrack: ProtocolTrack;
  splitVariant: SplitVariant;
  exercisesState: Record<string, ExerciseVerification>;
  nutritionState: NutritionStoreState;
  todayContext: TodayProgramContext;
  selectedWeek: number;
}): ProgressSeriesResult {
  const {
    metric,
    protocolId,
    protocolTrack,
    splitVariant,
    exercisesState,
    nutritionState,
    todayContext,
    selectedWeek,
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
    prescribedSets: number;
    isComplete: boolean;
    weekNum: number;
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

      let setsCount = 0;
      let repsCount = 0;
      let prescribedSets = 0;
      let verifiedReq = 0;
      let totalReq = 0;

      for (const ex of day.exercises) {
        if (!ex.is_optional) {
          totalReq += 1;
          prescribedSets += ex.sets.length;
        }
        const exState = exercisesState[ex.id];
        if (!ex.is_optional && exState?.verified) verifiedReq += 1;

        for (const s of ex.sets) {
          const logged = exState?.sets?.[s.set_index];
          if (logged?.completed) {
            setsCount += 1;
            const r = parseInt(logged.actual_reps, 10);
            if (!Number.isNaN(r) && r > 0) {
              repsCount += r;
            }
          }
        }
      }

      const value =
        metric === 'calories'
          ? getCaloriesForIso(nutritionState, cal.isoDate)
          : metric === 'sets'
          ? setsCount
          : repsCount;

      const isComplete =
        totalReq > 0 ? verifiedReq >= totalReq : Boolean(setsCount > 0);

      dayRecords.push({
        isoDate: cal.isoDate,
        shortDate: cal.shortDate,
        weekdayShort: cal.weekdayShort,
        isRestDay: day.is_rest_day,
        value,
        prescribedSets,
        isComplete,
        weekNum,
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

  // Adaptive Goal:
  // - For calories: user's daily calorie target
  // - For sets/reps: 70th percentile of prior 9 non-zero sessions (fallback to avg prescribed sets)
  const nonZeroVals = sliced.filter((r) => r.value > 0).map((r) => r.value);
  const prior9Source =
    nonZeroVals.length > 1
      ? nonZeroVals.slice(Math.max(0, nonZeroVals.length - 10), -1)
      : nonZeroVals;

  const avgPrescribedSets = Math.max(
    12,
    Math.round(
      sliced
        .filter((r) => !r.isRestDay && r.prescribedSets > 0)
        .reduce((s, r, _, arr) => s + r.prescribedSets / arr.length, 0) || 16
    )
  );

  const adaptiveGoal =
    metric === 'calories'
      ? nutritionState.goals.dailyCalories
      : prior9Source.length > 0
      ? percentile70(prior9Source)
      : metric === 'sets'
      ? avgPrescribedSets
      : avgPrescribedSets * 8;

  // Build strictly monotonic cumulative + cumulative goal + 7-day moving average
  let runningTotal = 0;
  let runningGoal = 0;

  const points: ProgressPoint[] = sliced.map((rec, idx) => {
    runningTotal += Math.max(0, rec.value);

    if (metric === 'calories') {
      runningGoal += adaptiveGoal;
    } else if (!rec.isRestDay) {
      runningGoal += adaptiveGoal;
    }

    const windowStart = Math.max(0, idx - 6);
    const windowSlice = sliced.slice(windowStart, idx + 1);
    const avg7 =
      windowSlice.reduce((sum, item) => sum + item.value, 0) /
      Math.max(1, windowSlice.length);

    return {
      isoDate: rec.isoDate,
      shortDate: rec.shortDate,
      label: `${rec.weekdayShort} ${rec.shortDate}`,
      isRestDay: rec.isRestDay,
      dailyValue: rec.value,
      cumulativeValue: runningTotal,
      cumulativeGoal: runningGoal,
      movingAvg7: Math.round(avg7),
    };
  });

  const latestPoint = points[points.length - 1] ?? {
    dailyValue: 0,
    cumulativeValue: 0,
    cumulativeGoal: 0,
    movingAvg7: 0,
    isRestDay: false,
  };

  const activeWeekRecords = dayRecords.filter(
    (d) => d.weekNum === selectedWeek && !d.isRestDay
  );
  const weeklySessionsTarget = activeWeekRecords.length;
  const weeklySessionsDone = activeWeekRecords.filter((d) => d.isComplete).length;
  const sessionsLeft = Math.max(0, weeklySessionsTarget - weeklySessionsDone);

  // Layman-friendly 1-line callout
  let calloutText =
    metric === 'calories'
      ? 'Log your first meal to track daily calories against your target.'
      : 'Log your first set to start building your upward sets-hit curve.';

  if (metric === 'calories') {
    if (nonZeroVals.length > 0) {
      const latestCal = latestPoint.dailyValue;
      if (latestCal === 0) {
        calloutText = `Nice consistency: ${nonZeroVals.length} days logged so far—log today's meals to stay on your ${adaptiveGoal.toLocaleString()} kcal pace.`;
      } else if (latestCal <= adaptiveGoal + 50) {
        const diff = adaptiveGoal - latestCal;
        calloutText = `On target today: ${latestCal.toLocaleString()} kcal logged with ${Math.max(
          0,
          diff
        ).toLocaleString()} kcal remaining under your ${adaptiveGoal.toLocaleString()} kcal goal.`;
      } else {
        calloutText = `Logged ${latestCal.toLocaleString()} kcal today—stay consistent tomorrow to keep your 7-day average (${latestPoint.movingAvg7.toLocaleString()} kcal) on pace.`;
      }
    }
  } else if (nonZeroVals.length > 0) {
    const latestSession = nonZeroVals[nonZeroVals.length - 1];
    const recentPrior = nonZeroVals.slice(
      Math.max(0, nonZeroVals.length - 4),
      -1
    );
    const recentAvg =
      recentPrior.length > 0
        ? recentPrior.reduce((s, v) => s + v, 0) / recentPrior.length
        : latestSession;

    const pctDiff =
      recentAvg > 0
        ? Math.round(((latestSession - recentAvg) / recentAvg) * 100)
        : 0;

    if (latestPoint.dailyValue === 0 && runningTotal > 0) {
      calloutText =
        'Nice consistency: you added to your cumulative total and stayed ahead of your usual pace.';
    } else if (pctDiff >= 4 && sessionsLeft > 0) {
      calloutText = `You're up ${pctDiff}% compared to your recent workouts—just ${sessionsLeft} more ${
        sessionsLeft === 1 ? 'session' : 'sessions'
      } to hit this week's target!`;
    } else if (pctDiff >= 4 && sessionsLeft === 0) {
      calloutText = `You're up ${pctDiff}% compared to your recent workouts and hit every session this week!`;
    } else if (latestSession >= adaptiveGoal && sessionsLeft > 0) {
      calloutText = `Strong output—you cleared your ${adaptiveGoal}-${
        metric === 'sets' ? 'set' : 'rep'
      } target with ${sessionsLeft} ${
        sessionsLeft === 1 ? 'session' : 'sessions'
      } left this week.`;
    } else {
      calloutText =
        'Nice consistency: you added to your running total and stayed ahead of your usual pace.';
    }
  }

  return {
    points,
    adaptiveGoal,
    cumulativeGoalTotal: runningGoal,
    latestDaily: latestPoint.dailyValue,
    cumulativeTotal: runningTotal,
    movingAvgLatest: latestPoint.movingAvg7,
    calloutText,
    weeklySessionsDone,
    weeklySessionsTarget,
  };
}
