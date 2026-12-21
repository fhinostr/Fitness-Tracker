import { getAllWeeksWorkouts } from '../data/programData';
import { getLibraryProtocolWeek } from '../data/protocolsLibrary';
import { shiftDateIso } from '../hooks/useNutritionStore';
import { MealType, NutritionStoreState } from '../types/nutrition';
import {
  ExerciseVerification,
  ProtocolId,
  ProtocolTrack,
  SplitVariant,
} from '../types/workout';
import { getDayCalendarLabel, TodayProgramContext } from './calendar';

export type ProgressMetric = 'workouts' | 'calories';
export type ProgressTimeframe = 'week' | 'month' | 'year';

export interface ProgressPoint {
  isoDate: string;
  shortDate: string;
  axisLabel: string;
  label: string;
  isRestDay: boolean;
  dailyValue: number;
  cumulativeValue: number;
  goalLineValue: number;
}

export interface ProgressSeriesResult {
  points: ProgressPoint[];
  cumulativeTotal: number;
  goalTarget: number;
  calloutText: string;
  workoutsPerWeekTarget: number;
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
  timeframe: ProgressTimeframe;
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
    timeframe,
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

  const activeWeekIdx = isBench
    ? Math.min(Math.max(0, selectedWeek - 1), allWeeks.length - 1)
    : 0;
  const activeWeekDays = allWeeks[activeWeekIdx] ?? allWeeks[0];
  const workoutsPerWeekTarget = Math.max(
    1,
    activeWeekDays.filter((d) => !d.is_rest_day).length
  );

  // Build map of dateIso -> workoutCompleted (0 or 1) & isRestDay
  const workoutDoneByIso = new Map<string, { done: number; isRest: boolean }>();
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
        workoutDone = totalReq > 0 ? verifiedReq >= totalReq : anySetCompleted;
      }
      workoutDoneByIso.set(cal.isoDate, {
        done: workoutDone ? 1 : 0,
        isRest: day.is_rest_day,
      });
    }
  }

  // Also credit any verified_at / completed_at date not mapped above
  const extraLoggedDates = new Set<string>();
  Object.values(exercisesState).forEach((ex) => {
    if (ex.verified && ex.verified_at) {
      extraLoggedDates.add(ex.verified_at.slice(0, 10));
    }
  });

  const getDailyVal = (isoDate: string): { val: number; isRest: boolean } => {
    if (metric === 'calories') {
      const status = getDayCaloriesAndGoalStatus(nutritionState, isoDate);
      return { val: status.withinGoal ? 1 : 0, isRest: false };
    }
    const mapped = workoutDoneByIso.get(isoDate);
    if (mapped) return { val: mapped.done, isRest: mapped.isRest };
    return { val: extraLoggedDates.has(isoDate) ? 1 : 0, isRest: false };
  };

  let points: ProgressPoint[] = [];
  let goalTarget = workoutsPerWeekTarget;

  if (timeframe === 'week') {
    // Strictly show the 7 days of the selected/active week (Mon..Sun)
    goalTarget = metric === 'workouts' ? workoutsPerWeekTarget : 7;
    const weekCalStart = getDayCalendarLabel(
      todayContext.programStartMondayIso,
      isBench ? selectedWeek : todayContext.activeWeek,
      1,
      effectiveSplit
    ).isoDate;

    let running = 0;
    for (let i = 0; i < 7; i++) {
      const iso = shiftDateIso(weekCalStart, i);
      const [y, m, d] = iso.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const wdShort = dt.toLocaleDateString('en-US', { weekday: 'short' });
      const shortDate = `${m}/${d}`;
      const isFuture = iso > todayContext.todayIso;
      const { val, isRest } = isFuture
        ? { val: 0, isRest: false }
        : getDailyVal(iso);

      running += val;
      points.push({
        isoDate: iso,
        shortDate,
        axisLabel: wdShort,
        label: `${wdShort} ${shortDate}`,
        isRestDay: isRest,
        dailyValue: val,
        cumulativeValue: running,
        goalLineValue: goalTarget,
      });
    }
  } else if (timeframe === 'month') {
    // Last 30 days ending today
    goalTarget =
      metric === 'workouts' ? Math.round(workoutsPerWeekTarget * 4.3) : 30;
    let running = 0;
    for (let i = 29; i >= 0; i--) {
      const iso = shiftDateIso(todayContext.todayIso, -i);
      const [y, m, d] = iso.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const wdShort = dt.toLocaleDateString('en-US', { weekday: 'short' });
      const shortDate = `${m}/${d}`;
      const { val, isRest } = getDailyVal(iso);
      running += val;
      points.push({
        isoDate: iso,
        shortDate,
        axisLabel: shortDate,
        label: `${wdShort} ${shortDate}`,
        isRestDay: isRest,
        dailyValue: val,
        cumulativeValue: running,
        goalLineValue: goalTarget,
      });
    }
  } else {
    // Year view: 12 monthly buckets ending in current month
    goalTarget = metric === 'workouts' ? workoutsPerWeekTarget * 52 : 365;
    const [curY, curM] = todayContext.todayIso.split('-').map(Number);
    let running = 0;

    for (let offset = 11; offset >= 0; offset--) {
      const d = new Date(curY, curM - 1 - offset, 1);
      const y = d.getFullYear();
      const m = d.getMonth() + 1;
      const daysInMonth = new Date(y, m, 0).getDate();
      const monthLabel = d.toLocaleDateString('en-US', { month: 'short' });

      let monthSum = 0;
      for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
        const iso = `${y}-${String(m).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
        if (iso > todayContext.todayIso) break;
        monthSum += getDailyVal(iso).val;
      }

      running += monthSum;
      points.push({
        isoDate: `${y}-${String(m).padStart(2, '0')}`,
        shortDate: monthLabel,
        axisLabel: monthLabel,
        label: `${monthLabel} ${y}`,
        isRestDay: false,
        dailyValue: monthSum,
        cumulativeValue: running,
        goalLineValue: goalTarget,
      });
    }
  }

  const cumulativeTotal =
    points.length > 0 ? points[points.length - 1].cumulativeValue : 0;

  // Days remaining in current week (Mon=1..Sun=7 -> days left including today)
  const daysLeftInWeek = Math.max(0, 7 - todayContext.isoWeekday);

  // Layman-friendly, motivating callout message
  let calloutText = '';
  if (metric === 'workouts') {
    if (timeframe === 'week') {
      const remaining = Math.max(0, goalTarget - cumulativeTotal);
      if (cumulativeTotal >= goalTarget) {
        calloutText = `You have hit every workout this week (${cumulativeTotal}/${goalTarget})—keep crushing it!`;
      } else if (cumulativeTotal > 0) {
        calloutText = `You have done ${cumulativeTotal} out of your ${goalTarget} workouts this week—you still have ${
          daysLeftInWeek === 0 ? 'today' : `${daysLeftInWeek} ${daysLeftInWeek === 1 ? 'day' : 'days'}`
        } to get your remaining ${remaining} ${
          remaining === 1 ? 'workout' : 'workouts'
        }. Keep it up!`;
      } else {
        calloutText = `New week! You have ${
          daysLeftInWeek + 1
        } days to hit your ${goalTarget} workouts this week—let's get the first one in!`;
      }
    } else if (timeframe === 'month') {
      const remaining = Math.max(0, goalTarget - cumulativeTotal);
      calloutText =
        remaining === 0
          ? `You hit all ${goalTarget} workouts for this 30-day stretch—amazing consistency!`
          : `You have logged ${cumulativeTotal} out of ${goalTarget} workouts over the last 30 days—keep stacking sessions!`;
    } else {
      calloutText = `You have logged ${cumulativeTotal} workouts this year toward your ${goalTarget}-workout pace—every week adds up!`;
    }
  } else {
    const remaining = Math.max(0, goalTarget - cumulativeTotal);
    if (timeframe === 'week') {
      calloutText =
        cumulativeTotal >= goalTarget
          ? `You hit your calorie goal every single day this week (${cumulativeTotal}/7)—awesome discipline!`
          : `You have hit your calorie goal ${cumulativeTotal} out of ${goalTarget} days this week—${remaining} more ${
              remaining === 1 ? 'day' : 'days'
            } to go!`;
    } else {
      calloutText = `You have hit your calorie goal ${cumulativeTotal} out of ${goalTarget} days this ${timeframe}—keep building momentum!`;
    }
  }

  return {
    points,
    cumulativeTotal,
    goalTarget,
    calloutText,
    workoutsPerWeekTarget,
  };
}
