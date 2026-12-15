import { getAllWeeksWorkouts } from '../data/programData';
import { getLibraryProtocolWeek } from '../data/protocolsLibrary';
import {
  CardioVerification,
  DayWorkout,
  ExerciseVerification,
  ProtocolId,
  ProtocolTrack,
  SplitVariant,
  WeeklyProgressionResult,
} from '../types/workout';
import { getDayCalendarLabel, TodayProgramContext } from './calendar';

export interface RankTier {
  level: number;
  title: string;
  minXp: number;
  perk: string;
}

export const RANK_TIERS: RankTier[] = [
  { level: 1, title: 'Bar Groover', minXp: 0, perk: 'Protocol Initiated · Groove & Arch' },
  { level: 2, title: 'Iron Initiate', minXp: 250, perk: 'Neural Recruitment Activated' },
  { level: 3, title: 'Groove Technician', minXp: 650, perk: 'Rigid Bar Path & Scapular Lock' },
  { level: 4, title: 'Volume Architect', minXp: 1250, perk: 'Hypertrophy Base Expanding' },
  { level: 5, title: 'Pause Specialist', minXp: 2050, perk: '2-Second Dead-Stop Reversal Power' },
  { level: 6, title: 'CNS Igniter', minXp: 3050, perk: 'High-Threshold Motor Units Online' },
  { level: 7, title: 'Force Multiplier', minXp: 4250, perk: 'Zero Mid-Range Deceleration' },
  { level: 8, title: 'Singles Specialist', minXp: 5650, perk: '92–96% Competition Command' },
  { level: 9, title: 'Peaking Vanguard', minXp: 7200, perk: 'Tapered & Primed for Max Attempt' },
  { level: 10, title: '275 Club Sovereign', minXp: 9000, perk: 'Peak 275 lbs Bench Protocol Master' },
];

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  xpBonus: number;
  iconKey:
    | 'zap'
    | 'flame'
    | 'shield'
    | 'trophy'
    | 'target'
    | 'heart'
    | 'crown'
    | 'dumbbell'
    | 'calendar'
    | 'trending'
    | 'award'
    | 'star';
  unlocked: boolean;
  progressCurrent: number;
  progressTarget: number;
  progressLabel: string;
}

export interface HeatmapDayCell {
  week: number;
  dayNumber: number;
  dayLabel: string;
  weekdayShort: string;
  shortDate: string;
  isoDate: string;
  title: string;
  isRestDay: boolean;
  isToday: boolean;
  completionRatio: number; // 0 .. 1
  isComplete: boolean;
}

export interface GamificationSummary {
  totalXp: number;
  currentRank: RankTier;
  nextRank: RankTier | null;
  xpIntoLevel: number;
  xpNeededForNext: number;
  levelProgressPct: number;
  completedDaysCount: number;
  totalProgramDays: number;
  currentStreakDays: number;
  bestStreakDays: number;
  verifiedSetsCount: number;
  verifiedRepsCount: number;
  verifiedExercisesCount: number;
  verifiedCardioCount: number;
  passedProgressionWeeks: number;
  todayQuest: {
    week: number;
    dayNumber: number;
    weekdayName: string;
    title: string;
    verifiedRequired: number;
    totalRequired: number;
    completed: boolean;
    xpReward: number;
  };
  weeklyBossQuest: {
    week: number;
    liftName: string;
    prescription: string;
    completedSets: number;
    totalSets: number;
    completed: boolean;
    xpReward: number;
  };
  heatmapCells: HeatmapDayCell[];
  workoutLoggedDates: string[];
  achievements: AchievementBadge[];
  unlockedAchievementsCount: number;
}

export function computeGamificationSummary(opts: {
  protocolId: ProtocolId;
  protocolTrack: ProtocolTrack;
  splitVariant: SplitVariant;
  exercisesState: Record<string, ExerciseVerification>;
  cardioState: Record<string, CardioVerification>;
  progressionAudit: WeeklyProgressionResult[];
  todayContext: TodayProgramContext;
  selectedWeek: number;
  getDayProgress: (day: DayWorkout) => {
    totalRequired: number;
    verifiedRequired: number;
    totalAll: number;
    verifiedAll: number;
    totalSets: number;
    completedSets: number;
    isDayComplete: boolean;
    percent: number;
  };
}): GamificationSummary {
  const {
    protocolId,
    protocolTrack,
    splitVariant,
    exercisesState,
    cardioState,
    progressionAudit,
    todayContext,
    selectedWeek,
    getDayProgress,
  } = opts;

  const allWeeks =
    protocolId === 'bench_275'
      ? getAllWeeksWorkouts(splitVariant)
      : [getLibraryProtocolWeek(protocolId, protocolTrack)];

  let baseXp = 0;
  let verifiedSetsCount = 0;
  let verifiedRepsCount = 0;
  let verifiedExercisesCount = 0;
  let completedDaysCount = 0;
  let totalProgramDays = 0;
  let pausedBenchSessionsCleared = 0;
  let heavySinglesSessionsCleared = 0;
  let fullWeeksSwept = 0;

  const heatmapCells: HeatmapDayCell[] = [];

  for (let wIdx = 0; wIdx < allWeeks.length; wIdx++) {
    const weekNum = wIdx + 1;
    const days = allWeeks[wIdx];
    let allDaysInWeekComplete = true;

    for (const day of days) {
      totalProgramDays += 1;
      const prog = getDayProgress(day);
      const cal = getDayCalendarLabel(
        todayContext.programStartMondayIso,
        weekNum,
        day.day_number,
        splitVariant
      );

      if (prog.isDayComplete) {
        completedDaysCount += 1;
        // Daily Quest clear bonus: +150 XP for lifting day, +60 XP for verified recovery day
        baseXp += day.is_rest_day ? 60 : 150;
      } else {
        allDaysInWeekComplete = false;
      }

      for (const ex of day.exercises) {
        const exState = exercisesState[ex.id];
        if (exState?.verified) {
          verifiedExercisesCount += 1;
          baseXp += ex.category === 'recovery' ? 25 : 50;

          if (ex.id.startsWith('bench_secondary_w') && weekNum <= 4) {
            pausedBenchSessionsCleared += 1;
          }
          if (ex.id.startsWith('bench_singles_w')) {
            heavySinglesSessionsCleared += 1;
          }
        }

        for (const s of ex.sets) {
          const logged = exState?.sets?.[s.set_index];
          if (logged?.completed) {
            verifiedSetsCount += 1;
            if (s.is_warmup) {
              baseXp += 10;
            } else if (ex.is_primary_bench) {
              baseXp += 40;
            } else {
              baseXp += 25;
            }

            const r = parseInt(logged.actual_reps, 10);
            if (!Number.isNaN(r) && r > 0) {
              verifiedRepsCount += r;
            }
          }
        }
      }

      const ratio =
        prog.totalSets > 0
          ? prog.completedSets / prog.totalSets
          : prog.isDayComplete
          ? 1
          : 0;

      heatmapCells.push({
        week: weekNum,
        dayNumber: day.day_number,
        dayLabel: day.day_label,
        weekdayShort: cal.weekdayShort,
        shortDate: cal.shortDate,
        isoDate: cal.isoDate,
        title: day.title,
        isRestDay: day.is_rest_day,
        isToday: cal.isoDate === todayContext.todayIso,
        completionRatio: ratio,
        isComplete: prog.isDayComplete,
      });
    }

    if (allDaysInWeekComplete) {
      fullWeeksSwept += 1;
    }
  }

  // Cardio XP
  const verifiedCardioCount = Object.values(cardioState).filter(
    (c) => c.verified
  ).length;
  baseXp += verifiedCardioCount * 75;

  // Weekly Auto-Progression Boss XP
  const passedProgressionWeeks = progressionAudit.filter(
    (p) => p.allSetsVerified
  ).length;
  baseXp += passedProgressionWeeks * 200;

  // Compute Current Streak & Best Streak across chronological program days up to Today
  // Scheduled rest days do not break a workout streak.
  let bestStreakDays = 0;
  let running = 0;
  for (const cell of heatmapCells) {
    if (cell.isComplete) {
      running += 1;
      if (running > bestStreakDays) bestStreakDays = running;
    } else if (!cell.isRestDay) {
      running = 0;
    }
  }

  // Current active streak: consecutive non-rest completed days ending at Today (or yesterday if Today isn't finished yet)
  const todayIdx = heatmapCells.findIndex((c) => c.isToday);
  let currentStreakDays = 0;
  if (todayIdx >= 0) {
    let cursor = heatmapCells[todayIdx].isComplete ? todayIdx : todayIdx - 1;
    while (cursor >= 0) {
      const cell = heatmapCells[cursor];
      if (cell.isComplete) {
        currentStreakDays += 1;
        cursor -= 1;
      } else if (cell.isRestDay) {
        cursor -= 1;
      } else {
        break;
      }
    }
  } else {
    currentStreakDays = bestStreakDays;
  }

  const loggedDateSet = new Set<string>();
  for (const cell of heatmapCells) {
    if (cell.isComplete || cell.completionRatio > 0) {
      loggedDateSet.add(cell.isoDate);
    }
  }
  Object.values(exercisesState).forEach((ex) => {
    if (ex.verified_at) loggedDateSet.add(ex.verified_at.slice(0, 10));
    Object.values(ex.sets ?? {}).forEach((s) => {
      if (s.completed && s.completed_at) {
        loggedDateSet.add(s.completed_at.slice(0, 10));
      }
    });
  });
  Object.values(cardioState).forEach((c) => {
    if (c.verified && c.verified_at) {
      loggedDateSet.add(c.verified_at.slice(0, 10));
    }
  });
  const workoutLoggedDates = Array.from(loggedDateSet).sort();

  // Phase 1 Bench sessions cleared (Weeks 1..4 primary bench)
  const phase1BenchCleared = [1, 2, 3, 4].filter(
    (w) => exercisesState[`bench_primary_w${w}_d1`]?.verified
  ).length;

  const attempt3Verified =
    exercisesState['bench_w8_attempt_3']?.verified ?? false;

  // 12 Conditioned-Reinforcer Achievements
  const achievements: AchievementBadge[] = [
    {
      id: 'first_set',
      title: 'Ignition Spark',
      description: 'Verify your first working or warm-up set in the tracker.',
      xpBonus: 50,
      iconKey: 'zap',
      unlocked: verifiedSetsCount >= 1,
      progressCurrent: Math.min(1, verifiedSetsCount),
      progressTarget: 1,
      progressLabel: `${Math.min(1, verifiedSetsCount)} / 1 set`,
    },
    {
      id: 'first_day_quest',
      title: 'Daily Quest Cleared',
      description: 'Complete 100% of required exercises in a scheduled day.',
      xpBonus: 100,
      iconKey: 'target',
      unlocked: completedDaysCount >= 1,
      progressCurrent: Math.min(1, completedDaysCount),
      progressTarget: 1,
      progressLabel: `${Math.min(1, completedDaysCount)} / 1 day`,
    },
    {
      id: 'bench_specialist',
      title: 'Bench Specialist',
      description: 'Verify your first Primary Bench Peaking session.',
      xpBonus: 125,
      iconKey: 'dumbbell',
      unlocked: passedProgressionWeeks >= 1,
      progressCurrent: Math.min(1, passedProgressionWeeks),
      progressTarget: 1,
      progressLabel: `${Math.min(1, passedProgressionWeeks)} / 1 bench session`,
    },
    {
      id: 'pause_master',
      title: 'Dead-Stop Discipline',
      description: 'Complete a 5×5 2-Second Paused Bench session.',
      xpBonus: 150,
      iconKey: 'shield',
      unlocked: pausedBenchSessionsCleared >= 1,
      progressCurrent: Math.min(1, pausedBenchSessionsCleared),
      progressTarget: 1,
      progressLabel: `${Math.min(1, pausedBenchSessionsCleared)} / 1 pause session`,
    },
    {
      id: 'streak_3',
      title: '3-Day Momentum Chain',
      description: 'Build a 3-day consecutive completion streak.',
      xpBonus: 175,
      iconKey: 'flame',
      unlocked: bestStreakDays >= 3,
      progressCurrent: Math.min(3, bestStreakDays),
      progressTarget: 3,
      progressLabel: `${Math.min(3, bestStreakDays)} / 3 day streak`,
    },
    {
      id: 'full_week_sweep',
      title: 'Microcycle Sweep',
      description: 'Verify every single day in a full calendar week.',
      xpBonus: 300,
      iconKey: 'calendar',
      unlocked: fullWeeksSwept >= 1,
      progressCurrent: Math.min(1, fullWeeksSwept),
      progressTarget: 1,
      progressLabel: `${Math.min(1, fullWeeksSwept)} / 1 full week`,
    },
    {
      id: 'auto_prog_3',
      title: '+15 lbs Neural Climb',
      description: 'Verify primary bench targets across 3 peaking weeks.',
      xpBonus: 250,
      iconKey: 'trending',
      unlocked: passedProgressionWeeks >= 3,
      progressCurrent: Math.min(3, passedProgressionWeeks),
      progressTarget: 3,
      progressLabel: `${Math.min(3, passedProgressionWeeks)} / 3 weeks`,
    },
    {
      id: 'reps_500',
      title: '500 Reps Logged',
      description: 'Complete 500 total reps across your workouts.',
      xpBonus: 200,
      iconKey: 'award',
      unlocked: verifiedRepsCount >= 500,
      progressCurrent: Math.min(500, verifiedRepsCount),
      progressTarget: 500,
      progressLabel: `${Math.min(500, verifiedRepsCount).toLocaleString()} / 500 reps`,
    },
    {
      id: 'reps_2000',
      title: '2,000 Reps Logged',
      description: 'Complete 2,000 total reps across your workouts.',
      xpBonus: 400,
      iconKey: 'trophy',
      unlocked: verifiedRepsCount >= 2000,
      progressCurrent: Math.min(2000, verifiedRepsCount),
      progressTarget: 2000,
      progressLabel: `${Math.min(2000, verifiedRepsCount).toLocaleString()} / 2,000 reps`,
    },
    {
      id: 'hybrid_engine',
      title: 'VO2 Max Hybrid Engine',
      description: 'Verify 3 Zone 2 or HIIT VO2 Max cardio sessions.',
      xpBonus: 225,
      iconKey: 'heart',
      unlocked: verifiedCardioCount >= 3,
      progressCurrent: Math.min(3, verifiedCardioCount),
      progressTarget: 3,
      progressLabel: `${Math.min(3, verifiedCardioCount)} / 3 cardio sessions`,
    },
    {
      id: 'phase1_conqueror',
      title: 'Accumulation Conqueror',
      description: 'Clear all 4 weeks of Phase 1 Primary Heavy Bench.',
      xpBonus: 350,
      iconKey: 'star',
      unlocked: phase1BenchCleared >= 4,
      progressCurrent: phase1BenchCleared,
      progressTarget: 4,
      progressLabel: `${phase1BenchCleared} / 4 weeks`,
    },
    {
      id: 'club_275',
      title: '275 lbs Peak Sovereign',
      description: 'Conquer Heavy Singles & verify Week 8 Peak Max Goal (275 lbs).',
      xpBonus: 1000,
      iconKey: 'crown',
      unlocked: attempt3Verified || heavySinglesSessionsCleared >= 3,
      progressCurrent: attempt3Verified ? 1 : 0,
      progressTarget: 1,
      progressLabel: attempt3Verified ? '275 Goal Verified!' : 'Week 8 Peak Attempt',
    },
  ];

  const achievementBonusXp = achievements
    .filter((a) => a.unlocked)
    .reduce((sum, a) => sum + a.xpBonus, 0);

  const totalXp = baseXp + achievementBonusXp;

  // Determine Rank Tier
  let currentRank = RANK_TIERS[0];
  let nextRank: RankTier | null = RANK_TIERS[1];
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (totalXp >= RANK_TIERS[i].minXp) {
      currentRank = RANK_TIERS[i];
      nextRank = RANK_TIERS[i + 1] ?? null;
    }
  }

  const xpIntoLevel = totalXp - currentRank.minXp;
  const xpNeededForNext = nextRank ? nextRank.minXp - currentRank.minXp : 1;
  const levelProgressPct = nextRank
    ? Math.min(100, Math.max(0, Math.round((xpIntoLevel / xpNeededForNext) * 100)))
    : 100;

  // Today's Daily Quest
  const todayDays = allWeeks[todayContext.activeWeek - 1] ?? allWeeks[0];
  const todayWorkout =
    todayDays.find((d) => d.day_number === todayContext.scheduledDayNumber) ??
    todayDays[0];
  const todayProg = getDayProgress(todayWorkout);

  // Selected Week Boss Quest
  const activeAudit =
    progressionAudit[selectedWeek - 1] ?? progressionAudit[0];

  return {
    totalXp,
    currentRank,
    nextRank,
    xpIntoLevel,
    xpNeededForNext,
    levelProgressPct,
    completedDaysCount,
    totalProgramDays,
    currentStreakDays,
    bestStreakDays,
    verifiedSetsCount,
    verifiedRepsCount,
    verifiedExercisesCount,
    verifiedCardioCount,
    passedProgressionWeeks,
    todayQuest: {
      week: todayContext.activeWeek,
      dayNumber: todayWorkout.day_number,
      weekdayName: todayContext.weekdayName,
      title: todayWorkout.title,
      verifiedRequired: todayProg.verifiedRequired,
      totalRequired: todayProg.totalRequired,
      completed: todayProg.isDayComplete,
      xpReward: todayWorkout.is_rest_day ? 60 : 150,
    },
    weeklyBossQuest: {
      week: activeAudit.week,
      liftName: activeAudit.primaryExerciseName,
      prescription: `${activeAudit.prescribedSets} × ${activeAudit.prescribedReps} @ ${activeAudit.prescribedWeightLbs} lbs`,
      completedSets: activeAudit.completedSets,
      totalSets: activeAudit.prescribedSets,
      completed: activeAudit.allSetsVerified,
      xpReward: 200,
    },
    heatmapCells,
    workoutLoggedDates,
    achievements,
    unlockedAchievementsCount: achievements.filter((a) => a.unlocked).length,
  };
}
