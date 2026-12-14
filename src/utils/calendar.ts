import { SplitVariant } from '../types/workout';

export const PROGRAM_START_MONDAY_DEFAULT = '2026-12-07';

export const WEEKDAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export const WEEKDAY_SHORT = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
] as const;

export function toLocalIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map((n) => parseInt(n, 10));
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

/**
 * Returns 1 for Monday .. 7 for Sunday.
 */
export function getIsoWeekday(date: Date): number {
  const jsDay = date.getDay();
  return jsDay === 0 ? 7 : jsDay;
}

export function getMondayOfWeek(date: Date): Date {
  const copy = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    0,
    0,
    0,
    0
  );
  const isoDay = getIsoWeekday(copy);
  copy.setDate(copy.getDate() - (isoDay - 1));
  return copy;
}

export function addDays(base: Date, days: number): Date {
  const copy = new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate(),
    0,
    0,
    0,
    0
  );
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function formatShortMonthDay(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatFullTodayDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export interface TodayProgramContext {
  todayIso: string;
  formattedFullDate: string;
  isoWeekday: number; // 1 (Mon) .. 7 (Sun)
  weekdayName: string;
  weekdayShort: string;
  programStartMondayIso: string;
  rawWeek: number;
  activeWeek: number; // clamped 1..8
  scheduledDayNumber: number; // 1..7 (or 1..2 in BENCH_2DAY)
  isExactScheduledDay: boolean;
  statusNote?: string;
}

export function getTodayProgramContext(
  programStartDateIso: string | undefined,
  splitVariant: SplitVariant,
  now: Date = new Date()
): TodayProgramContext {
  const todayMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0
  );
  const defaultMonday = parseLocalIsoDate(PROGRAM_START_MONDAY_DEFAULT);
  const rawStart = programStartDateIso
    ? getMondayOfWeek(parseLocalIsoDate(programStartDateIso))
    : defaultMonday;
  const programStartMondayIso = toLocalIsoDate(rawStart);

  const msPerDay = 24 * 60 * 60 * 1000;
  const diffDays = Math.round(
    (todayMidnight.getTime() - rawStart.getTime()) / msPerDay
  );
  const rawWeek = Math.floor(diffDays / 7) + 1;
  const activeWeek = Math.min(8, Math.max(1, rawWeek));

  const isoWeekday = getIsoWeekday(todayMidnight);
  const weekdayName = WEEKDAY_NAMES[isoWeekday - 1];
  const weekdayShort = WEEKDAY_SHORT[isoWeekday - 1];

  let scheduledDayNumber = isoWeekday;
  let isExactScheduledDay = true;
  let statusNote: string | undefined;

  if (splitVariant === 'BENCH_2DAY') {
    // Day 1 Heavy Bench = Monday (isoWeekday 1); Day 2 Volume/Speed Bench = Friday (isoWeekday 5, >=72h separation)
    if (isoWeekday === 1) {
      scheduledDayNumber = 1;
      isExactScheduledDay = true;
    } else if (isoWeekday === 5) {
      scheduledDayNumber = 2;
      isExactScheduledDay = true;
    } else if (isoWeekday < 5) {
      scheduledDayNumber = 2;
      isExactScheduledDay = false;
      statusNote = `Non-bench day in 2-Day Bench view (next bench session: Friday · Session 2). Switch to 5-Day PPL-UL to view ${weekdayName}'s routine.`;
    } else {
      scheduledDayNumber = 2;
      isExactScheduledDay = false;
      statusNote = `Non-bench weekend day in 2-Day Bench view. Switch to 5-Day PPL-UL to view ${weekdayName}'s Lower/Recovery routine.`;
    }
  }

  if (rawWeek < 1) {
    statusNote = `Program starts ${formatShortMonthDay(rawStart)} — previewing Week 1 (${weekdayName}).`;
  } else if (rawWeek > 8) {
    statusNote = `Completed 8-week window (started ${formatShortMonthDay(rawStart)}) — showing Week 8 (${weekdayName}). Update Start Monday to begin a new cycle.`;
  }

  return {
    todayIso: toLocalIsoDate(todayMidnight),
    formattedFullDate: formatFullTodayDate(todayMidnight),
    isoWeekday,
    weekdayName,
    weekdayShort,
    programStartMondayIso,
    rawWeek,
    activeWeek,
    scheduledDayNumber,
    isExactScheduledDay,
    statusNote,
  };
}

export function getDayCalendarLabel(
  programStartMondayIso: string,
  weekNumber: number,
  dayNumber: number,
  splitVariant: SplitVariant
): {
  weekdayName: string;
  weekdayShort: string;
  shortDate: string;
  isoDate: string;
} {
  const startMonday = parseLocalIsoDate(programStartMondayIso);
  // In BENCH_2DAY: Day 1 is Monday (offset 0), Day 2 is Friday (offset 4, 72+ hrs post-Monday)
  const dayOffsetInWeek =
    splitVariant === 'BENCH_2DAY'
      ? dayNumber === 1
        ? 0
        : 4
      : dayNumber - 1;

  const targetDate = addDays(
    startMonday,
    (weekNumber - 1) * 7 + dayOffsetInWeek
  );
  const isoWeekday = getIsoWeekday(targetDate);

  return {
    weekdayName: WEEKDAY_NAMES[isoWeekday - 1],
    weekdayShort: WEEKDAY_SHORT[isoWeekday - 1],
    shortDate: formatShortMonthDay(targetDate),
    isoDate: toLocalIsoDate(targetDate),
  };
}
