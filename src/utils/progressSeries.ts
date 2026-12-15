import { getAllWeeksWorkouts } from '../data/programData';
import { getLibraryProtocolWeek } from '../data/protocolsLibrary';
import {
  ExerciseVerification,
  ProtocolId,
  ProtocolTrack,
  SplitVariant,
} from '../types/workout';
import { getDayCalendarLabel, TodayProgramContext } from './calendar';

export type ProgressMetric = 'volume' | 'sets' | 'reps';

export interface ProgressPoint {
  isoDate: string;
  shortDate: string;
  label: string;
  isRestDay: boolean;
  dailyValue: number;
  cumulativeValue: number;
  movingAvg7: number;
}

export interface ProgressSeriesResult {
  points: ProgressPoint[];
  adaptiveGoal: number;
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

export function buildProgressSeries(opts: {
  metric: ProgressMetric;
  protocolId: ProtocolId;
  protocolTrack: ProtocolTrack;
  splitVariant: SplitVariant;
  exercisesState: Record<string, ExerciseVerification>;
  todayContext: TodayProgramContext;
  selectedWeek: number;
}): ProgressSeriesResult {
  const {
    metric,
    protocolId,
    protocolTrack,
    splitVariant,
    exercisesState,
    todayContext,
    selectedWeek,
  } = opts;

  const isBench = protocolId === 'bench_275';
  const effectiveSplit: SplitVariant = isBench ? splitVariant : 'PPL_UL_5DAY';
  const allWeeks = isBench
    ? getAllWeeksWorkouts(effectiveSplit)
    : [getLibraryProtocolWeek(protocolId, protocolTrack)];

  // Map each calendar date in the program up to todayIso (plus any completed future days)
  const dayRecords: Array<{
    isoDate: string;
    shortDate: string;
    weekdayShort: string;
    isRestDay: boolean;
    value: number;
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
      let volumeLbs = 0;
      let verifiedReq = 0;
      let totalReq = 0;

      for (const ex of day.exercises) {
        if (!ex.is_optional) totalReq += 1;
        const exState = exercisesState[ex.id];
        if (!ex.is_optional && exState?.verified) verifiedReq += 1;

        for (const s of ex.sets) {
          const logged = exState?.sets?.[s.set_index];
          if (logged?.completed) {
            setsCount += 1;
            const r = parseInt(logged.actual_reps, 10);
            const w = parseFloat(logged.actual_weight_lbs);
            if (!Number.isNaN(r) && r > 0) {
              repsCount += r;
              if (!Number.isNaN(w) && w > 0) {
                volumeLbs += w * r;
              }
            }
          }
        }
      }

      const value =
        metric === 'volume'
          ? Math.round(volumeLbs)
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
        isComplete,
        weekNum,
      });
    }
  }

  // Keep days up to todayIso (or up to the last day that has logged activity)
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

  // Build strictly monotonic cumulative + 7-day moving average
  let runningTotal = 0;
  const points: ProgressPoint[] = sliced.map((rec, idx) => {
    runningTotal += Math.max(0, rec.value);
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
      movingAvg7: Math.round(avg7),
    };
  });

  // 70th percentile of the user's prior 9 training sessions (non-zero sessions before latest)
  const nonZeroSessions = points.filter((p) => p.dailyValue > 0);
  const prior9Source =
    nonZeroSessions.length > 1
      ? nonZeroSessions.slice(Math.max(0, nonZeroSessions.length - 10), -1)
      : nonZeroSessions;
  const adaptiveGoal = percentile70(prior9Source.map((p) => p.dailyValue));

  const latestPoint = points[points.length - 1] ?? {
    dailyValue: 0,
    cumulativeValue: 0,
    movingAvg7: 0,
    isRestDay: false,
  };

  // Current week session progress for goal-focused callout
  const activeWeekRecords = dayRecords.filter(
    (d) => d.weekNum === selectedWeek && !d.isRestDay
  );
  const weeklySessionsTarget = activeWeekRecords.length;
  const weeklySessionsDone = activeWeekRecords.filter((d) => d.isComplete).length;
  const sessionsLeft = Math.max(0, weeklySessionsTarget - weeklySessionsDone);

  // Build 1-line layman-friendly callout
  let calloutText =
    'Log your first set to start building your upward volume curve.';
  if (nonZeroSessions.length > 0) {
    const latestSession = nonZeroSessions[nonZeroSessions.length - 1];
    const recentPrior = nonZeroSessions.slice(
      Math.max(0, nonZeroSessions.length - 4),
      -1
    );
    const recentAvg =
      recentPrior.length > 0
        ? recentPrior.reduce((s, p) => s + p.dailyValue, 0) / recentPrior.length
        : latestSession.dailyValue;

    const pctDiff =
      recentAvg > 0
        ? Math.round(((latestSession.dailyValue - recentAvg) / recentAvg) * 100)
        : 0;

    if (latestPoint.dailyValue === 0 && runningTotal > 0) {
      calloutText =
        'Nice consistency: you added to your program total and stayed ahead of your usual pace.';
    } else if (pctDiff >= 4 && sessionsLeft > 0) {
      calloutText = `You're up ${pctDiff}% compared to your recent workouts—just ${sessionsLeft} more ${
        sessionsLeft === 1 ? 'session' : 'sessions'
      } to hit this week's target!`;
    } else if (pctDiff >= 4 && sessionsLeft === 0) {
      calloutText = `You're up ${pctDiff}% compared to your recent workouts and hit every session this week!`;
    } else if (
      adaptiveGoal > 0 &&
      latestSession.dailyValue >= adaptiveGoal &&
      sessionsLeft > 0
    ) {
      calloutText = `Strong output—you cleared your adaptive target today with ${sessionsLeft} ${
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
    latestDaily: latestPoint.dailyValue,
    cumulativeTotal: runningTotal,
    movingAvgLatest: latestPoint.movingAvg7,
    calloutText,
    weeklySessionsDone,
    weeklySessionsTarget,
  };
}
