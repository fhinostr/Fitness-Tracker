import { getTodayIso, shiftDateIso } from '../hooks/useNutritionStore';
import { MealType, NutritionStoreState } from '../types/nutrition';

export interface NutritionDayStatus {
  dateIso: string;
  label: string;
  foodCalories: number;
  effectiveGoal: number;
  logged: boolean;
  withinGoal: boolean;
}

export interface NutritionAdherenceSummary {
  loggingStreakDays: number;
  bestLoggingStreakDays: number;
  calorieGoalStreakDays: number;
  bestCalorieGoalStreakDays: number;
  totalDaysLogged: number;
  totalDaysWithinGoal: number;
  today: {
    foodCalories: number;
    effectiveGoal: number;
    remainingCalories: number;
    protein: number;
    targetProteinG: number;
    carbs: number;
    targetCarbsG: number;
    fat: number;
    targetFatG: number;
    logged: boolean;
    withinGoal: boolean;
  };
  last14Days: NutritionDayStatus[];
}

function getDayFoodAndExercise(
  state: NutritionStoreState,
  dateIso: string,
  syncedWorkoutCaloriesToday: number,
  todayIso: string
) {
  const day = state.logsByDate[dateIso];
  const meals: MealType[] = ['breakfast', 'lunch', 'dinner', 'snacks'];
  let foodCalories = 0;
  let protein = 0;
  let carbs = 0;
  let fat = 0;
  let entryCount = 0;

  if (day) {
    meals.forEach((m) => {
      day.meals[m].forEach((e) => {
        entryCount += 1;
        foodCalories += e.caloriesPerServing * e.servings;
        protein += e.proteinPerServing * e.servings;
        carbs += e.carbsPerServing * e.servings;
        fat += e.fatPerServing * e.servings;
      });
    });
  }

  const manualEx = day
    ? day.manualExercises.reduce((s, e) => s + e.caloriesBurned, 0)
    : 0;
  const synced = dateIso === todayIso ? syncedWorkoutCaloriesToday : 0;
  const exerciseCalories = manualEx + synced;
  const effectiveGoal =
    state.goals.dailyCalories +
    (state.goals.addExerciseCalories ? exerciseCalories : 0);

  const logged = entryCount > 0 && foodCalories > 0;
  const withinGoal = logged && Math.round(foodCalories) <= effectiveGoal + 50;

  return {
    foodCalories: Math.round(foodCalories),
    effectiveGoal: Math.round(effectiveGoal),
    protein: Math.round(protein),
    carbs: Math.round(carbs),
    fat: Math.round(fat),
    logged,
    withinGoal,
  };
}

export function computeNutritionAdherence(
  state: NutritionStoreState,
  syncedWorkoutCaloriesToday: number,
  workoutLoggedDates: string[] = []
): NutritionAdherenceSummary {
  const todayIso = getTodayIso();
  const yesterdayIso = shiftDateIso(todayIso, -1);
  const workoutSet = new Set(workoutLoggedDates);

  const todayStats = getDayFoodAndExercise(
    state,
    todayIso,
    syncedWorkoutCaloriesToday,
    todayIso
  );

  const isAnyLoggedOnDate = (iso: string) =>
    getDayFoodAndExercise(state, iso, syncedWorkoutCaloriesToday, todayIso)
      .logged || workoutSet.has(iso);

  // Compute current streaks (ending today if logged, else ending yesterday)
  const calcCurrentStreak = (
    startedToday: boolean,
    predicate: (iso: string) => boolean
  ) => {
    const startIso = startedToday ? todayIso : yesterdayIso;
    let streak = 0;
    let cursor = startIso;
    for (let i = 0; i < 365; i++) {
      if (predicate(cursor)) {
        streak += 1;
        cursor = shiftDateIso(cursor, -1);
      } else {
        break;
      }
    }
    return streak;
  };

  const loggingStreakDays = calcCurrentStreak(
    isAnyLoggedOnDate(todayIso),
    isAnyLoggedOnDate
  );

  const calorieGoalStreakDays = calcCurrentStreak(
    todayStats.logged,
    (iso) =>
      getDayFoodAndExercise(state, iso, syncedWorkoutCaloriesToday, todayIso)
        .withinGoal
  );

  // Compute best streaks & totals across all logged dates
  const allDates = Array.from(
    new Set([...Object.keys(state.logsByDate), ...workoutLoggedDates])
  ).sort();
  let totalDaysLogged = 0;
  let totalDaysWithinGoal = 0;
  let bestLoggingStreakDays = loggingStreakDays;
  let bestCalorieGoalStreakDays = calorieGoalStreakDays;

  let runLog = 0;
  let runGoal = 0;
  let prevDate: string | null = null;

  allDates.forEach((iso) => {
    const s = getDayFoodAndExercise(
      state,
      iso,
      syncedWorkoutCaloriesToday,
      todayIso
    );
    const anyLogged = s.logged || workoutSet.has(iso);
    const isConsecutive = prevDate !== null && shiftDateIso(prevDate, 1) === iso;

    if (anyLogged) {
      totalDaysLogged += 1;
      runLog = isConsecutive ? runLog + 1 : 1;
      if (runLog > bestLoggingStreakDays) bestLoggingStreakDays = runLog;
    } else {
      runLog = 0;
    }

    if (s.withinGoal) {
      totalDaysWithinGoal += 1;
      runGoal = isConsecutive ? runGoal + 1 : 1;
      if (runGoal > bestCalorieGoalStreakDays) bestCalorieGoalStreakDays = runGoal;
    } else {
      runGoal = 0;
    }

    prevDate = iso;
  });

  const last14Days: NutritionDayStatus[] = [];
  for (let i = 13; i >= 0; i--) {
    const iso = shiftDateIso(todayIso, -i);
    const s = getDayFoodAndExercise(
      state,
      iso,
      syncedWorkoutCaloriesToday,
      todayIso
    );
    const [, mm, dd] = iso.split('-');
    last14Days.push({
      dateIso: iso,
      label: `${Number(mm)}/${Number(dd)}`,
      foodCalories: s.foodCalories,
      effectiveGoal: s.effectiveGoal,
      logged: s.logged,
      withinGoal: s.withinGoal,
    });
  }

  const targetProteinG = Math.round(
    (state.goals.dailyCalories * (state.goals.proteinPct / 100)) / 4
  );
  const targetCarbsG = Math.round(
    (state.goals.dailyCalories * (state.goals.carbsPct / 100)) / 4
  );
  const targetFatG = Math.round(
    (state.goals.dailyCalories * (state.goals.fatPct / 100)) / 9
  );

  return {
    loggingStreakDays,
    bestLoggingStreakDays,
    calorieGoalStreakDays,
    bestCalorieGoalStreakDays,
    totalDaysLogged,
    totalDaysWithinGoal,
    today: {
      foodCalories: todayStats.foodCalories,
      effectiveGoal: todayStats.effectiveGoal,
      remainingCalories: todayStats.effectiveGoal - todayStats.foodCalories,
      protein: todayStats.protein,
      targetProteinG,
      carbs: todayStats.carbs,
      targetCarbsG,
      fat: todayStats.fat,
      targetFatG,
      logged: todayStats.logged,
      withinGoal: todayStats.withinGoal,
    },
    last14Days,
  };
}
