import { useCallback, useEffect, useState } from 'react';
import {
  evaluateWeeklyProgression,
  getPhaseForWeek,
  getWeekWorkouts,
} from '../data/programData';
import {
  CardioPrescription,
  CardioVerification,
  DayWorkout,
  ExercisePrescription,
  ExerciseSetLog,
  ExerciseSubstitution,
  ExerciseVerification,
  LoggedSetState,
  ProtocolId,
  ProtocolTrack,
  SplitVariant,
  UserAccount,
  WeeklyProgressionResult,
  WorkoutStoreState,
} from '../types/workout';
import {
  getAccountStorageKey,
  LEGACY_STORAGE_KEY,
} from './useAuthStore';

import {
  getMondayOfWeek,
  getTodayProgramContext,
  parseLocalIsoDate,
  PROGRAM_START_MONDAY_DEFAULT,
  toLocalIsoDate,
} from '../utils/calendar';

const PROTOCOL_VERSION = 2;

function markExerciseDone(
  exercise: ExercisePrescription,
  isoTimestamp: string
): ExerciseVerification {
  const sets: Record<number, LoggedSetState> = {};
  for (const s of exercise.sets) {
    sets[s.set_index] = {
      completed: true,
      actual_weight_lbs:
        s.target_weight_lbs != null ? String(s.target_weight_lbs) : '',
      actual_reps: String(s.target_reps_max || s.target_reps_min),
      completed_at: isoTimestamp,
    };
  }
  return {
    verified: true,
    skipped: false,
    verified_at: isoTimestamp,
    sets,
  };
}

/**
 * Seeds the completed sessions explicitly logged in Section 1 of the Google Doc:
 * - Week 1, Day 1 (Heavy Bench 3x4 @ 185 lbs + accessories)
 * - Week 1, Day 2 (Paused Bench 5x5 @ 155 lbs on Mon Dec 7)
 * - Week 2, Day 1 (Heavy Bench 3x4 @ 190 lbs + Close-Grip 3x8 @ 155 lbs on Fri Dec 11)
 */
function buildProtocolSeedExercises(): Record<string, ExerciseVerification> {
  const seeded: Record<string, ExerciseVerification> = {};
  const w1Days = getWeekWorkouts('PPL_UL_5DAY', 1);

  // Week 1 Day 1 (Dec 7)
  const w1d1Stamp = '2026-12-07T18:00:00.000Z';
  for (const ex of w1Days[0].exercises) {
    seeded[ex.id] = markExerciseDone(ex, w1d1Stamp);
  }

  // Week 1 Day 2 Paused Bench (Dec 7)
  const w1Bench2Days = getWeekWorkouts('BENCH_2DAY', 1);
  for (const ex of w1Bench2Days[1].exercises) {
    seeded[ex.id] = markExerciseDone(ex, w1d1Stamp);
  }

  // Week 2 Day 1 Heavy Bench completed on Friday, Dec 11 (PPL Week 1 Day 5)
  const w2d1Stamp = '2026-12-11T18:00:00.000Z';
  for (const ex of w1Days[4].exercises) {
    seeded[ex.id] = markExerciseDone(ex, w2d1Stamp);
  }

  return seeded;
}

function createDefaultStateForAccount(
  account: UserAccount | null
): WorkoutStoreState {
  const now = new Date();
  const isPrimaryFlavio = !account || account.id === 'flavio';
  const startMonday = isPrimaryFlavio
    ? PROGRAM_START_MONDAY_DEFAULT
    : toLocalIsoDate(getMondayOfWeek(now));
  const ctx = getTodayProgramContext(startMonday, 'PPL_UL_5DAY', now);

  return {
    protocolVersion: PROTOCOL_VERSION,
    protocolId: account?.defaultProtocolId ?? 'bench_275',
    protocolTrack: account?.defaultTrack ?? 'strength',
    splitVariant: 'PPL_UL_5DAY',
    selectedWeek: isPrimaryFlavio ? ctx.activeWeek : 1,
    selectedDay: ctx.scheduledDayNumber,
    programStartDate: ctx.programStartMondayIso,
    lastAutoSyncedDate: ctx.todayIso,
    theme: 'dark',
    exercises: isPrimaryFlavio ? buildProtocolSeedExercises() : {},
    substitutions: {},
    cardio: {},
    sessionNotes: {},
  };
}

function computeRecommendedSetLbs(
  exercise: ExercisePrescription,
  setIdx: number,
  sub?: ExerciseSubstitution
): number | null {
  const prescription = exercise.sets.find((s) => s.set_index === setIdx);
  if (!prescription) return null;
  if (sub && sub.recommendedWorkingLbs !== undefined) {
    if (sub.recommendedWorkingLbs === null) return null;
    if (prescription.is_warmup) {
      if (sub.recommendedWorkingLbs === 0) return 0;
      return Math.max(
        5,
        Math.round((sub.recommendedWorkingLbs * 0.65) / 5) * 5
      );
    }
    return sub.recommendedWorkingLbs;
  }
  return prescription.target_weight_lbs;
}

function loadStateForAccount(
  account: UserAccount | null
): WorkoutStoreState {
  const defaults = createDefaultStateForAccount(account);
  if (!account) return defaults;

  const storageKey = getAccountStorageKey(account.id);
  const isPrimaryFlavio = account.id === 'flavio';

  try {
    let raw = localStorage.getItem(storageKey);
    if (!raw && isPrimaryFlavio) {
      raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    }
    if (!raw) return defaults;

    const parsed = JSON.parse(raw) as Partial<WorkoutStoreState>;
    const split = parsed.splitVariant ?? defaults.splitVariant;
    const needsProtocolSync =
      isPrimaryFlavio && (parsed.protocolVersion ?? 1) < PROTOCOL_VERSION;
    const startDate = needsProtocolSync
      ? PROGRAM_START_MONDAY_DEFAULT
      : parsed.programStartDate ?? defaults.programStartDate;
    const todayCtx = getTodayProgramContext(startDate, split, new Date());

    const shouldAutoSyncToToday =
      needsProtocolSync || parsed.lastAutoSyncedDate !== todayCtx.todayIso;

    const mergedExercises = needsProtocolSync
      ? { ...buildProtocolSeedExercises(), ...(parsed.exercises ?? {}) }
      : parsed.exercises ?? {};

    return {
      ...defaults,
      ...parsed,
      protocolVersion: PROTOCOL_VERSION,
      protocolId: parsed.protocolId ?? defaults.protocolId,
      protocolTrack: parsed.protocolTrack ?? defaults.protocolTrack,
      splitVariant: split,
      programStartDate: todayCtx.programStartMondayIso,
      selectedWeek: shouldAutoSyncToToday
        ? todayCtx.activeWeek
        : parsed.selectedWeek ?? todayCtx.activeWeek,
      selectedDay: shouldAutoSyncToToday
        ? todayCtx.scheduledDayNumber
        : parsed.selectedDay ?? todayCtx.scheduledDayNumber,
      lastAutoSyncedDate: todayCtx.todayIso,
      exercises: mergedExercises,
      substitutions: parsed.substitutions ?? {},
      cardio: parsed.cardio ?? {},
      sessionNotes: parsed.sessionNotes ?? {},
    };
  } catch {
    return defaults;
  }
}

export function useWorkoutStore(activeAccount: UserAccount | null) {
  const activeAccountId = activeAccount?.id ?? null;
  const [store, setStore] = useState<{
    ownerId: string | null;
    data: WorkoutStoreState;
  }>(() => ({
    ownerId: activeAccountId,
    data: loadStateForAccount(activeAccount),
  }));
  const state = store.data;

  const setState = useCallback(
    (
      updater:
        | WorkoutStoreState
        | ((prev: WorkoutStoreState) => WorkoutStoreState)
    ) => {
      setStore((cur) => ({
        ownerId: cur.ownerId,
        data:
          typeof updater === 'function'
            ? (updater as (p: WorkoutStoreState) => WorkoutStoreState)(cur.data)
            : updater,
      }));
    },
    []
  );

  const [nowDate, setNowDate] = useState<Date>(() => new Date());

  // Reload state whenever the signed-in user switches accounts
  useEffect(() => {
    setStore({
      ownerId: activeAccountId,
      data: loadStateForAccount(activeAccount),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeAccountId]);

  // Refresh live date once per minute so leaving the app open across midnight updates Today automatically
  useEffect(() => {
    const id = window.setInterval(() => {
      const current = new Date();
      setNowDate(current);
      setState((prev) => {
        const ctx = getTodayProgramContext(
          prev.programStartDate,
          prev.splitVariant,
          current
        );
        if (prev.lastAutoSyncedDate === ctx.todayIso) return prev;
        return {
          ...prev,
          selectedWeek: ctx.activeWeek,
          selectedDay: ctx.scheduledDayNumber,
          lastAutoSyncedDate: ctx.todayIso,
        };
      });
    }, 60_000);
    return () => window.clearInterval(id);
  }, [setState]);

  useEffect(() => {
    if (!activeAccountId) return;
    if (store.ownerId !== activeAccountId) return;
    try {
      localStorage.setItem(
        getAccountStorageKey(activeAccountId),
        JSON.stringify(store.data)
      );
    } catch {
      // Ignore quota errors
    }
  }, [store, activeAccountId]);

  const todayContext = getTodayProgramContext(
    state.programStartDate,
    state.splitVariant,
    nowDate
  );

  const setProtocolId = useCallback((protocolId: ProtocolId) => {
    setState((prev) => {
      const effectiveSplit =
        protocolId === 'bench_275' ? prev.splitVariant : 'PPL_UL_5DAY';
      const ctx = getTodayProgramContext(
        prev.programStartDate,
        effectiveSplit,
        new Date()
      );
      return {
        ...prev,
        protocolId,
        selectedWeek: protocolId === 'bench_275' ? ctx.activeWeek : 1,
        selectedDay: ctx.scheduledDayNumber,
        lastAutoSyncedDate: ctx.todayIso,
      };
    });
  }, []);

  const setProtocolTrack = useCallback((protocolTrack: ProtocolTrack) => {
    setState((prev) => ({
      ...prev,
      protocolTrack,
    }));
  }, []);

  const setSplitVariant = useCallback((splitVariant: SplitVariant) => {
    setState((prev) => {
      const ctx = getTodayProgramContext(
        prev.programStartDate,
        splitVariant,
        new Date()
      );
      return {
        ...prev,
        splitVariant,
        selectedWeek: ctx.activeWeek,
        selectedDay: ctx.scheduledDayNumber,
        lastAutoSyncedDate: ctx.todayIso,
      };
    });
  }, []);

  const setSelectedWeek = useCallback((selectedWeek: number) => {
    setState((prev) => {
      const days = getWeekWorkouts(prev.splitVariant, selectedWeek);
      const safeDay = Math.min(prev.selectedDay, days.length);
      return { ...prev, selectedWeek, selectedDay: safeDay };
    });
  }, []);

  const setSelectedDay = useCallback((selectedDay: number) => {
    setState((prev) => ({ ...prev, selectedDay }));
  }, []);

  const setProgramStartDate = useCallback((rawIsoDate: string) => {
    if (!rawIsoDate) return;
    setState((prev) => {
      const mondayIso = toLocalIsoDate(
        getMondayOfWeek(parseLocalIsoDate(rawIsoDate))
      );
      const ctx = getTodayProgramContext(mondayIso, prev.splitVariant, new Date());
      return {
        ...prev,
        programStartDate: ctx.programStartMondayIso,
        selectedWeek: ctx.activeWeek,
        selectedDay: ctx.scheduledDayNumber,
        lastAutoSyncedDate: ctx.todayIso,
      };
    });
  }, []);

  const jumpToToday = useCallback(() => {
    const current = new Date();
    setNowDate(current);
    setState((prev) => {
      const ctx = getTodayProgramContext(
        prev.programStartDate,
        prev.splitVariant,
        current
      );
      return {
        ...prev,
        selectedWeek: ctx.activeWeek,
        selectedDay: ctx.scheduledDayNumber,
        lastAutoSyncedDate: ctx.todayIso,
      };
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const getRecommendedSetWeightLbs = useCallback(
    (exercise: ExercisePrescription, setIdx: number): number | null => {
      return computeRecommendedSetLbs(
        exercise,
        setIdx,
        state.substitutions[exercise.id]
      );
    },
    [state.substitutions]
  );

  const getDefaultSetState = useCallback(
    (exercise: ExercisePrescription, setIdx: number): LoggedSetState => {
      const prescription = exercise.sets.find((s) => s.set_index === setIdx);
      const recWeight = computeRecommendedSetLbs(
        exercise,
        setIdx,
        state.substitutions[exercise.id]
      );
      const defaultWeight = recWeight != null ? String(recWeight) : '';
      const defaultReps = prescription
        ? String(prescription.target_reps_max || prescription.target_reps_min)
        : '';
      return {
        completed: false,
        actual_weight_lbs: defaultWeight,
        actual_reps: defaultReps,
      };
    },
    [state.substitutions]
  );

  const setExerciseSubstitution = useCallback(
    (exercise: ExercisePrescription, sub: ExerciseSubstitution | null) => {
      setState((prev) => {
        const nextSubs = { ...prev.substitutions };
        if (sub) {
          nextSubs[exercise.id] = sub;
        } else {
          delete nextSubs[exercise.id];
        }

        // Update uncompleted set weight fields to the new recommended load
        const existingEx = prev.exercises[exercise.id];
        if (!existingEx) {
          return { ...prev, substitutions: nextSubs };
        }

        const updatedSets: Record<number, LoggedSetState> = {
          ...(existingEx.sets ?? {}),
        };
        for (const s of exercise.sets) {
          const cur = updatedSets[s.set_index];
          if (!cur || !cur.completed) {
            const newRec = computeRecommendedSetLbs(
              exercise,
              s.set_index,
              sub ?? undefined
            );
            updatedSets[s.set_index] = {
              completed: false,
              actual_reps:
                cur?.actual_reps ??
                String(s.target_reps_max || s.target_reps_min),
              actual_weight_lbs: newRec != null ? String(newRec) : '',
            };
          }
        }

        return {
          ...prev,
          substitutions: nextSubs,
          exercises: {
            ...prev.exercises,
            [exercise.id]: {
              ...existingEx,
              sets: updatedSets,
            },
          },
        };
      });
    },
    []
  );

  const setDayExerciseOrder = useCallback(
    (sessionId: string, orderedIds: string[]) => {
      setState((prev) => ({
        ...prev,
        exerciseOrders: {
          ...(prev.exerciseOrders ?? {}),
          [sessionId]: orderedIds,
        },
      }));
    },
    []
  );

  // Automatically verify/complete an exercise when the user hits Next / Finish
  const completeExercise = useCallback(
    (
      exercise: ExercisePrescription,
      overrides?: Record<number, { weightLbs?: number | null; reps?: number }>
    ) => {
      setState((prev) => {
        const existing = prev.exercises[exercise.id];
        const sub = prev.substitutions[exercise.id];
        const now = new Date().toISOString();

        const updatedSets: Record<number, LoggedSetState> = {
          ...(existing?.sets ?? {}),
        };

        for (const s of exercise.sets) {
          const ov = overrides?.[s.set_index];
          const recWeight =
            ov && ov.weightLbs !== undefined
              ? ov.weightLbs
              : computeRecommendedSetLbs(exercise, s.set_index, sub);
          const defaultReps =
            ov?.reps && ov.reps > 0
              ? ov.reps
              : s.target_reps_max || s.target_reps_min;
          const cur = updatedSets[s.set_index];
          updatedSets[s.set_index] = {
            actual_weight_lbs:
              cur?.actual_weight_lbs !== undefined && cur.actual_weight_lbs !== ''
                ? cur.actual_weight_lbs
                : recWeight != null
                ? String(recWeight)
                : '',
            actual_reps:
              cur?.actual_reps !== undefined && cur.actual_reps !== ''
                ? cur.actual_reps
                : String(defaultReps),
            completed: true,
            completed_at: cur?.completed_at ?? now,
          };
        }

      return {
        ...prev,
        exercises: {
          ...prev.exercises,
          [exercise.id]: {
            ...existing,
            verified: true,
            skipped: false,
            verified_at: existing?.verified_at ?? now,
            sets: updatedSets,
          },
        },
      };
    });
  }, []);

  const skipExercise = useCallback((exercise: ExercisePrescription) => {
    setState((prev) => {
      const existing = prev.exercises[exercise.id];
      const updatedSets: Record<number, LoggedSetState> = {
        ...(existing?.sets ?? {}),
      };
      for (const key of Object.keys(updatedSets)) {
        const idx = Number(key);
        updatedSets[idx] = {
          ...updatedSets[idx],
          completed: false,
          completed_at: undefined,
        };
      }
      return {
        ...prev,
        exercises: {
          ...prev.exercises,
          [exercise.id]: {
            ...existing,
            verified: false,
            skipped: true,
            verified_at: undefined,
            sets: updatedSets,
          },
        },
      };
    });
  }, []);

  const completeCardio = useCallback((cardio: CardioPrescription) => {
    setState((prev) => {
      const existing = prev.cardio[cardio.id];
      return {
        ...prev,
        cardio: {
          ...prev.cardio,
          [cardio.id]: {
            verified: true,
            skipped: false,
            verified_at: existing?.verified_at ?? new Date().toISOString(),
            modality:
              existing?.modality ??
              (cardio.zone === 'Zone2' ? 'Step Climber' : 'HIIT Intervals'),
            duration_minutes:
              existing?.duration_minutes ?? String(cardio.duration_minutes),
            avg_hr_bpm:
              existing?.avg_hr_bpm ??
              (cardio.hr_target_bpm
                ? String(cardio.hr_target_bpm[0] + 7)
                : '134'),
          },
        },
      };
    });
  }, []);

  const skipCardio = useCallback((cardio: CardioPrescription) => {
    setState((prev) => {
      const existing = prev.cardio[cardio.id];
      return {
        ...prev,
        cardio: {
          ...prev.cardio,
          [cardio.id]: {
            verified: false,
            skipped: true,
            modality:
              existing?.modality ??
              (cardio.zone === 'Zone2' ? 'Step Climber' : 'HIIT Intervals'),
            duration_minutes:
              existing?.duration_minutes ?? String(cardio.duration_minutes),
            avg_hr_bpm:
              existing?.avg_hr_bpm ??
              (cardio.hr_target_bpm
                ? String(cardio.hr_target_bpm[0] + 7)
                : '134'),
          },
        },
      };
    });
  }, []);

  // Toggle entire exercise verification (1-click "Verify Completed")
  const toggleVerifyExercise = useCallback(
    (exercise: ExercisePrescription) => {
      setState((prev) => {
        const existing = prev.exercises[exercise.id];
        const nextVerified = !(existing?.verified ?? false);
        const now = new Date().toISOString();

        const updatedSets: Record<number, LoggedSetState> = {
          ...(existing?.sets ?? {}),
        };

        for (const s of exercise.sets) {
          const cur =
            updatedSets[s.set_index] ?? getDefaultSetState(exercise, s.set_index);
          updatedSets[s.set_index] = {
            ...cur,
            actual_weight_lbs:
              cur.actual_weight_lbs !== ''
                ? cur.actual_weight_lbs
                : s.target_weight_lbs != null
                ? String(s.target_weight_lbs)
                : '',
            actual_reps:
              cur.actual_reps !== ''
                ? cur.actual_reps
                : String(s.target_reps_max || s.target_reps_min),
            completed: nextVerified,
            completed_at: nextVerified ? now : undefined,
          };
        }

        return {
          ...prev,
          exercises: {
            ...prev.exercises,
            [exercise.id]: {
              ...existing,
              verified: nextVerified,
              verified_at: nextVerified ? now : undefined,
              sets: updatedSets,
            },
          },
        };
      });
    },
    [getDefaultSetState]
  );

  // Toggle a single set; when all sets are completed, auto-verify the exercise!
  const toggleSetCompleted = useCallback(
    (exercise: ExercisePrescription, setIndex: number): boolean => {
      let becameCompleted = false;
      setState((prev) => {
        const existing = prev.exercises[exercise.id];
        const curSet =
          existing?.sets?.[setIndex] ?? getDefaultSetState(exercise, setIndex);
        const nextCompleted = !curSet.completed;
        becameCompleted = nextCompleted;
        const now = new Date().toISOString();

        const prescription = exercise.sets.find((s) => s.set_index === setIndex);
        const updatedSet: LoggedSetState = {
          ...curSet,
          actual_weight_lbs:
            curSet.actual_weight_lbs !== ''
              ? curSet.actual_weight_lbs
              : prescription?.target_weight_lbs != null
              ? String(prescription.target_weight_lbs)
              : '',
          actual_reps:
            curSet.actual_reps !== ''
              ? curSet.actual_reps
              : prescription
              ? String(prescription.target_reps_max || prescription.target_reps_min)
              : '',
          completed: nextCompleted,
          completed_at: nextCompleted ? now : undefined,
        };

        const updatedSets: Record<number, LoggedSetState> = {
          ...(existing?.sets ?? {}),
          [setIndex]: updatedSet,
        };

        // Check if all working sets (or all sets if warmup-only) are completed
        const relevantSets = exercise.sets.some((s) => !s.is_warmup)
          ? exercise.sets.filter((s) => !s.is_warmup)
          : exercise.sets;
        const allWorkingCompleted = relevantSets.every(
          (s) => updatedSets[s.set_index]?.completed
        );

        return {
          ...prev,
          exercises: {
            ...prev.exercises,
            [exercise.id]: {
              ...existing,
              verified: allWorkingCompleted,
              verified_at: allWorkingCompleted
                ? existing?.verified_at ?? now
                : undefined,
              sets: updatedSets,
            },
          },
        };
      });
      return becameCompleted;
    },
    [getDefaultSetState]
  );

  const updateSetField = useCallback(
    (
      exercise: ExercisePrescription,
      setIndex: number,
      field: 'actual_weight_lbs' | 'actual_reps',
      value: string
    ) => {
      setState((prev) => {
        const existing = prev.exercises[exercise.id];
        const curSet =
          existing?.sets?.[setIndex] ?? getDefaultSetState(exercise, setIndex);
        return {
          ...prev,
          exercises: {
            ...prev.exercises,
            [exercise.id]: {
              verified: existing?.verified ?? false,
              verified_at: existing?.verified_at,
              notes: existing?.notes,
              sets: {
                ...(existing?.sets ?? {}),
                [setIndex]: {
                  ...curSet,
                  [field]: value,
                },
              },
            },
          },
        };
      });
    },
    [getDefaultSetState]
  );

  const verifyEntireDay = useCallback(
    (day: DayWorkout) => {
      setState((prev) => {
        const now = new Date().toISOString();
        const nextExercises: Record<string, ExerciseVerification> = {
          ...prev.exercises,
        };

        // Determine if all required exercises are already verified -> if so, unverify; else verify all
        const requiredExercises = day.exercises.filter((e) => !e.is_optional);
        const targetList =
          requiredExercises.length > 0 ? requiredExercises : day.exercises;
        const allAlreadyVerified = targetList.every(
          (e) => prev.exercises[e.id]?.verified
        );
        const shouldVerify = !allAlreadyVerified;

        for (const ex of day.exercises) {
          if (ex.is_optional && shouldVerify && !prev.exercises[ex.id]?.verified) {
            // Keep optional exercises untouched unless user checks them, OR verify if none are required
            if (requiredExercises.length > 0) continue;
          }
          const existing = prev.exercises[ex.id];
          const updatedSets: Record<number, LoggedSetState> = {
            ...(existing?.sets ?? {}),
          };
          for (const s of ex.sets) {
            const cur =
              updatedSets[s.set_index] ?? getDefaultSetState(ex, s.set_index);
            updatedSets[s.set_index] = {
              ...cur,
              completed: shouldVerify,
              completed_at: shouldVerify ? now : undefined,
            };
          }
          nextExercises[ex.id] = {
            ...existing,
            verified: shouldVerify,
            verified_at: shouldVerify ? now : undefined,
            sets: updatedSets,
          };
        }

        return {
          ...prev,
          exercises: nextExercises,
        };
      });
    },
    [getDefaultSetState]
  );

  const toggleVerifyCardio = useCallback((cardio: CardioPrescription) => {
    setState((prev) => {
      const existing = prev.cardio[cardio.id];
      const nextVerified = !(existing?.verified ?? false);
      return {
        ...prev,
        cardio: {
          ...prev.cardio,
          [cardio.id]: {
            verified: nextVerified,
            verified_at: nextVerified ? new Date().toISOString() : undefined,
            modality:
              existing?.modality ??
              (cardio.zone === 'Zone2' ? 'Step Climber' : 'HIIT Intervals'),
            duration_minutes:
              existing?.duration_minutes ?? String(cardio.duration_minutes),
            avg_hr_bpm:
              existing?.avg_hr_bpm ??
              (cardio.hr_target_bpm ? String(cardio.hr_target_bpm[0] + 7) : '134'),
          },
        },
      };
    });
  }, []);

  const updateCardioField = useCallback(
    (
      cardio: CardioPrescription,
      field: keyof Pick<CardioVerification, 'modality' | 'duration_minutes' | 'avg_hr_bpm'>,
      value: string
    ) => {
      setState((prev) => {
        const existing = prev.cardio[cardio.id] ?? {
          verified: false,
          modality: cardio.zone === 'Zone2' ? 'Step Climber' : 'HIIT Intervals',
          duration_minutes: String(cardio.duration_minutes),
          avg_hr_bpm: cardio.hr_target_bpm ? String(cardio.hr_target_bpm[0] + 7) : '134',
        };
        return {
          ...prev,
          cardio: {
            ...prev.cardio,
            [cardio.id]: {
              ...existing,
              [field]: value,
            },
          },
        };
      });
    },
    []
  );

  const setSessionNote = useCallback((sessionId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      sessionNotes: {
        ...prev.sessionNotes,
        [sessionId]: note,
      },
    }));
  }, []);

  const resetAllProgress = useCallback(() => {
    setState((prev) => ({
      ...prev,
      exercises: {},
      cardio: {},
      sessionNotes: {},
    }));
  }, []);

  const importBackupJson = useCallback((rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<WorkoutStoreState>;
      if (!parsed || typeof parsed !== 'object') return false;
      setState((prev) => ({
        ...prev,
        ...parsed,
        exercises: parsed.exercises ?? prev.exercises,
        cardio: parsed.cardio ?? prev.cardio,
        sessionNotes: parsed.sessionNotes ?? prev.sessionNotes,
      }));
      return true;
    } catch {
      return false;
    }
  }, []);

  // Compute day completion summary
  const getDayProgress = useCallback(
    (day: DayWorkout) => {
      const required = day.exercises.filter((e) => !e.is_optional);
      const totalRequired = required.length;
      const verifiedRequired = required.filter(
        (e) => state.exercises[e.id]?.verified
      ).length;
      const skippedRequired = required.filter(
        (e) => !state.exercises[e.id]?.verified && state.exercises[e.id]?.skipped
      ).length;
      const totalAll = day.exercises.length;
      const verifiedAll = day.exercises.filter(
        (e) => state.exercises[e.id]?.verified
      ).length;

      let totalSets = 0;
      let completedSets = 0;
      for (const ex of day.exercises) {
        for (const s of ex.sets) {
          totalSets += 1;
          if (state.exercises[ex.id]?.sets?.[s.set_index]?.completed) {
            completedSets += 1;
          }
        }
      }

      const isDayComplete =
        totalRequired > 0
          ? verifiedRequired + skippedRequired === totalRequired &&
            verifiedAll > 0
          : verifiedAll === totalAll && totalAll > 0;

      const percent =
        totalRequired > 0
          ? Math.round((verifiedRequired / totalRequired) * 100)
          : 0;

      return {
        totalRequired,
        verifiedRequired,
        totalAll,
        verifiedAll,
        totalSets,
        completedSets,
        isDayComplete,
        percent,
      };
    },
    [state.exercises]
  );

  // Compute Weekly Bench Progression Audit across all 8 weeks
  const getWeeklyProgressionAudit = useCallback((): WeeklyProgressionResult[] => {
    const results: WeeklyProgressionResult[] = [];

    for (let w = 1; w <= 8; w++) {
      const phase = getPhaseForWeek(w);
      const benchDays = getWeekWorkouts('BENCH_2DAY', w);
      const primaryEx =
        w === 8
          ? benchDays[1].exercises.find((e) => e.id === 'bench_w8_attempt_3')!
          : benchDays[0].exercises.find((e) => e.id === `bench_primary_w${w}_d1`)!;

      const exState = state.exercises[primaryEx.id];
      const workingSets = primaryEx.sets.filter((s) => !s.is_warmup);

      const logs: ExerciseSetLog[] = workingSets.map((s) => {
        const logged = exState?.sets?.[s.set_index];
        const isDone = logged?.completed ?? false;
        const parsedWeight = parseFloat(logged?.actual_weight_lbs ?? '');
        const parsedReps = parseInt(logged?.actual_reps ?? '', 10);
        return {
          set_index: s.set_index,
          target_reps: s.target_reps_min,
          actual_reps: isDone && !Number.isNaN(parsedReps) ? parsedReps : 0,
          target_weight_lbs: s.target_weight_lbs ?? 0,
          actual_weight_lbs:
            isDone && !Number.isNaN(parsedWeight) ? parsedWeight : 0,
        };
      });

      const completedSets = workingSets.filter(
        (s) => exState?.sets?.[s.set_index]?.completed
      ).length;
      const allSetsVerified = completedSets === workingSets.length;
      const phaseEndWeek = phase.week_range[1];
      const evalResult = evaluateWeeklyProgression(logs, w, phaseEndWeek);

      results.push({
        week: w,
        phaseName: phase.short_name,
        primaryExerciseName: primaryEx.name,
        prescribedWeightLbs: workingSets[0]?.target_weight_lbs ?? 0,
        prescribedSets: workingSets.length,
        prescribedReps: workingSets[0]?.target_reps_min ?? 1,
        completedSets,
        allSetsVerified,
        advanceLoad: evalResult.advanceLoad,
        nextWeightLbs: evalResult.nextWeightLbs,
      });
    }

    return results;
  }, [state.exercises]);

  return {
    state,
    todayContext,
    setProtocolId,
    setProtocolTrack,
    setSplitVariant,
    setSelectedWeek,
    setSelectedDay,
    setProgramStartDate,
    jumpToToday,
    toggleTheme,
    getRecommendedSetWeightLbs,
    getDefaultSetState,
    setExerciseSubstitution,
    setDayExerciseOrder,
    completeExercise,
    skipExercise,
    completeCardio,
    skipCardio,
    toggleVerifyExercise,
    toggleSetCompleted,
    updateSetField,
    verifyEntireDay,
    toggleVerifyCardio,
    updateCardioField,
    setSessionNote,
    resetAllProgress,
    importBackupJson,
    getDayProgress,
    getWeeklyProgressionAudit,
  };
}
