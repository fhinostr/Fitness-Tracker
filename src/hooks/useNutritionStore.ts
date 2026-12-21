import { useCallback, useEffect, useState } from 'react';
import { FOOD_DATABASE } from '../data/foodDatabase';
import {
  ActivityLevel,
  DailyNutritionLog,
  FoodItem,
  LoggedFoodEntry,
  MealType,
  NutritionGoals,
  NutritionStoreState,
  SavedMeal,
  WeightGoalPace,
} from '../types/nutrition';
import { UserAccount } from '../types/workout';

const STORAGE_PREFIX = 'bench275_nutrition_v1_';

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftDateIso(dateIso: string, deltaDays: number): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

const DEFAULT_GOALS: NutritionGoals = {
  dailyCalories: 2400,
  proteinPct: 35,
  carbsPct: 40,
  fatPct: 25,
  fiberGrams: 32,
  sugarGrams: 50,
  sodiumMg: 2300,
  waterOzGoal: 64,
  currentWeightLbs: 185,
  goalWeightLbs: 180,
  heightInches: 70,
  age: 26,
  sex: 'male',
  activityLevel: 'moderate',
  pace: 'maintain',
  addExerciseCalories: true,
};

const ACTIVITY_MULT: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  athlete: 1.9,
};

const PACE_DELTA: Record<WeightGoalPace, number> = {
  lose_1: -500,
  lose_0_5: -250,
  maintain: 0,
  gain_0_5: 250,
  gain_1: 500,
};

export function calculateRecommendedCalories(goals: Pick<
  NutritionGoals,
  'currentWeightLbs' | 'heightInches' | 'age' | 'sex' | 'activityLevel' | 'pace'
>): number {
  const weightKg = goals.currentWeightLbs * 0.453592;
  const heightCm = goals.heightInches * 2.54;
  const sexOffset = goals.sex === 'male' ? 5 : -161;
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * goals.age + sexOffset;
  const tdee = bmr * ACTIVITY_MULT[goals.activityLevel];
  return Math.max(1200, Math.round((tdee + PACE_DELTA[goals.pace]) / 10) * 10);
}

function createEmptyDayLog(dateIso: string): DailyNutritionLog {
  return {
    dateIso,
    meals: {
      breakfast: [],
      lunch: [],
      dinner: [],
      snacks: [],
    },
    waterOz: 0,
    manualExercises: [],
  };
}

function createInitialState(): NutritionStoreState {
  return {
    goals: DEFAULT_GOALS,
    logsByDate: {},
    customFoods: [],
    savedMeals: [],
    recentFoodIds: [],
    weightHistory: [
      {
        dateIso: getTodayIso(),
        weightLbs: DEFAULT_GOALS.currentWeightLbs,
      },
    ],
  };
}

function loadState(accountId: string | null): NutritionStoreState {
  if (!accountId) return createInitialState();
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${accountId}`);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<NutritionStoreState>;
    return {
      goals: { ...DEFAULT_GOALS, ...(parsed.goals ?? {}) },
      logsByDate: parsed.logsByDate ?? {},
      customFoods: Array.isArray(parsed.customFoods) ? parsed.customFoods : [],
      savedMeals: Array.isArray(parsed.savedMeals) ? parsed.savedMeals : [],
      recentFoodIds: Array.isArray(parsed.recentFoodIds) ? parsed.recentFoodIds : [],
      weightHistory: Array.isArray(parsed.weightHistory) ? parsed.weightHistory : [],
    };
  } catch {
    return createInitialState();
  }
}

export function useNutritionStore(activeAccount: UserAccount | null) {
  const accountId = activeAccount?.id ?? null;
  const [store, setStore] = useState<{
    ownerId: string | null;
    data: NutritionStoreState;
  }>(() => ({
    ownerId: accountId,
    data: loadState(accountId),
  }));
  const state = store.data;

  const setState = useCallback(
    (
      updater:
        | NutritionStoreState
        | ((prev: NutritionStoreState) => NutritionStoreState)
    ) => {
      setStore((cur) => ({
        ownerId: cur.ownerId,
        data:
          typeof updater === 'function'
            ? (updater as (p: NutritionStoreState) => NutritionStoreState)(
                cur.data
              )
            : updater,
      }));
    },
    []
  );

  useEffect(() => {
    setStore({
      ownerId: accountId,
      data: loadState(accountId),
    });
  }, [accountId]);

  useEffect(() => {
    if (!accountId) return;
    if (store.ownerId !== accountId) return;
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${accountId}`, JSON.stringify(store.data));
    } catch {
      // Ignore storage quota errors
    }
  }, [accountId, store]);

  const allFoods: FoodItem[] = [...state.customFoods, ...FOOD_DATABASE];

  const getDayLog = useCallback(
    (dateIso: string): DailyNutritionLog =>
      state.logsByDate[dateIso] ?? createEmptyDayLog(dateIso),
    [state.logsByDate]
  );

  const addFoodToMeal = useCallback(
    (dateIso: string, meal: MealType, food: FoodItem, servings: number) => {
      const safeServings = Math.max(0.1, Number(servings) || 1);
      const entry: LoggedFoodEntry = {
        id: `entry_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        foodId: food.id,
        name: food.name,
        brand: food.brand,
        servingLabel: food.servingLabel,
        servings: safeServings,
        caloriesPerServing: food.calories,
        proteinPerServing: food.protein,
        carbsPerServing: food.carbs,
        fatPerServing: food.fat,
        fiberPerServing: food.fiber ?? 0,
        sugarPerServing: food.sugar ?? 0,
        sodiumPerServing: food.sodium ?? 0,
        meal,
        loggedAt: new Date().toISOString(),
      };

      setState((prev) => {
        const day = prev.logsByDate[dateIso] ?? createEmptyDayLog(dateIso);
        const recent = [
          food.id,
          ...prev.recentFoodIds.filter((id) => id !== food.id),
        ].slice(0, 20);
        return {
          ...prev,
          recentFoodIds: recent,
          logsByDate: {
            ...prev.logsByDate,
            [dateIso]: {
              ...day,
              meals: {
                ...day.meals,
                [meal]: [...day.meals[meal], entry],
              },
            },
          },
        };
      });
    },
    []
  );

  const quickAddToMeal = useCallback(
    (
      dateIso: string,
      meal: MealType,
      payload: {
        name?: string;
        calories: number;
        protein?: number;
        carbs?: number;
        fat?: number;
      }
    ) => {
      const entry: LoggedFoodEntry = {
        id: `quick_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        foodId: 'quick-add',
        name: payload.name?.trim() || 'Quick Add',
        servingLabel: '1 entry',
        servings: 1,
        caloriesPerServing: Math.max(0, Math.round(payload.calories)),
        proteinPerServing: Math.max(0, Number(payload.protein) || 0),
        carbsPerServing: Math.max(0, Number(payload.carbs) || 0),
        fatPerServing: Math.max(0, Number(payload.fat) || 0),
        fiberPerServing: 0,
        sugarPerServing: 0,
        sodiumPerServing: 0,
        meal,
        loggedAt: new Date().toISOString(),
      };

      setState((prev) => {
        const day = prev.logsByDate[dateIso] ?? createEmptyDayLog(dateIso);
        return {
          ...prev,
          logsByDate: {
            ...prev.logsByDate,
            [dateIso]: {
              ...day,
              meals: {
                ...day.meals,
                [meal]: [...day.meals[meal], entry],
              },
            },
          },
        };
      });
    },
    []
  );

  const updateEntryServings = useCallback(
    (dateIso: string, meal: MealType, entryId: string, servings: number) => {
      const safeServings = Math.max(0.1, Number(servings) || 1);
      setState((prev) => {
        const day = prev.logsByDate[dateIso];
        if (!day) return prev;
        return {
          ...prev,
          logsByDate: {
            ...prev.logsByDate,
            [dateIso]: {
              ...day,
              meals: {
                ...day.meals,
                [meal]: day.meals[meal].map((e) =>
                  e.id === entryId ? { ...e, servings: safeServings } : e
                ),
              },
            },
          },
        };
      });
    },
    []
  );

  const removeEntry = useCallback(
    (dateIso: string, meal: MealType, entryId: string) => {
      setState((prev) => {
        const day = prev.logsByDate[dateIso];
        if (!day) return prev;
        return {
          ...prev,
          logsByDate: {
            ...prev.logsByDate,
            [dateIso]: {
              ...day,
              meals: {
                ...day.meals,
                [meal]: day.meals[meal].filter((e) => e.id !== entryId),
              },
            },
          },
        };
      });
    },
    []
  );

  const copyFromPreviousDay = useCallback(
    (dateIso: string, meal?: MealType) => {
      const prevIso = shiftDateIso(dateIso, -1);
      setState((prev) => {
        const sourceDay = prev.logsByDate[prevIso];
        if (!sourceDay) return prev;
        const targetDay = prev.logsByDate[dateIso] ?? createEmptyDayLog(dateIso);
        const cloneList = (entries: LoggedFoodEntry[], targetMeal: MealType) =>
          entries.map((e) => ({
            ...e,
            id: `copy_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            meal: targetMeal,
            loggedAt: new Date().toISOString(),
          }));

        const nextMeals = { ...targetDay.meals };
        const mealKeys: MealType[] = meal
          ? [meal]
          : ['breakfast', 'lunch', 'dinner', 'snacks'];
        mealKeys.forEach((m) => {
          if (sourceDay.meals[m].length > 0) {
            nextMeals[m] = [...nextMeals[m], ...cloneList(sourceDay.meals[m], m)];
          }
        });

        return {
          ...prev,
          logsByDate: {
            ...prev.logsByDate,
            [dateIso]: {
              ...targetDay,
              meals: nextMeals,
            },
          },
        };
      });
    },
    []
  );

  const adjustWater = useCallback((dateIso: string, deltaOz: number) => {
    setState((prev) => {
      const day = prev.logsByDate[dateIso] ?? createEmptyDayLog(dateIso);
      return {
        ...prev,
        logsByDate: {
          ...prev.logsByDate,
          [dateIso]: {
            ...day,
            waterOz: Math.max(0, day.waterOz + deltaOz),
          },
        },
      };
    });
  }, []);

  const addManualExercise = useCallback(
    (dateIso: string, name: string, minutes: number, caloriesBurned: number) => {
      setState((prev) => {
        const day = prev.logsByDate[dateIso] ?? createEmptyDayLog(dateIso);
        return {
          ...prev,
          logsByDate: {
            ...prev.logsByDate,
            [dateIso]: {
              ...day,
              manualExercises: [
                ...day.manualExercises,
                {
                  id: `ex_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  name: name.trim() || 'Cardio / Activity',
                  minutes: Math.max(1, Math.round(minutes)),
                  caloriesBurned: Math.max(0, Math.round(caloriesBurned)),
                },
              ],
            },
          },
        };
      });
    },
    []
  );

  const removeManualExercise = useCallback((dateIso: string, exerciseId: string) => {
    setState((prev) => {
      const day = prev.logsByDate[dateIso];
      if (!day) return prev;
      return {
        ...prev,
        logsByDate: {
          ...prev.logsByDate,
          [dateIso]: {
            ...day,
            manualExercises: day.manualExercises.filter((e) => e.id !== exerciseId),
          },
        },
      };
    });
  }, []);

  const createCustomFood = useCallback((foodInput: Omit<FoodItem, 'id' | 'isCustom'>) => {
    const newFood: FoodItem = {
      ...foodInput,
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      isCustom: true,
    };
    setState((prev) => ({
      ...prev,
      customFoods: [newFood, ...prev.customFoods],
    }));
    return newFood;
  }, []);

  const saveMealCombo = useCallback((name: string, entries: LoggedFoodEntry[]) => {
    if (!entries.length) return;
    const saved: SavedMeal = {
      id: `meal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim() || 'Saved Meal',
      createdAt: new Date().toISOString(),
      items: entries.map((e) => ({
        foodId: e.foodId,
        name: e.name,
        brand: e.brand,
        servingLabel: e.servingLabel,
        servings: e.servings,
        caloriesPerServing: e.caloriesPerServing,
        proteinPerServing: e.proteinPerServing,
        carbsPerServing: e.carbsPerServing,
        fatPerServing: e.fatPerServing,
        fiberPerServing: e.fiberPerServing,
        sugarPerServing: e.sugarPerServing,
        sodiumPerServing: e.sodiumPerServing,
      })),
    };
    setState((prev) => ({
      ...prev,
      savedMeals: [saved, ...prev.savedMeals],
    }));
  }, []);

  const logSavedMeal = useCallback(
    (dateIso: string, meal: MealType, savedMealId: string) => {
      setState((prev) => {
        const found = prev.savedMeals.find((m) => m.id === savedMealId);
        if (!found) return prev;
        const day = prev.logsByDate[dateIso] ?? createEmptyDayLog(dateIso);
        const newEntries: LoggedFoodEntry[] = found.items.map((item, idx) => ({
          ...item,
          id: `sm_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
          meal,
          loggedAt: new Date().toISOString(),
        }));
        return {
          ...prev,
          logsByDate: {
            ...prev.logsByDate,
            [dateIso]: {
              ...day,
              meals: {
                ...day.meals,
                [meal]: [...day.meals[meal], ...newEntries],
              },
            },
          },
        };
      });
    },
    []
  );

  const deleteSavedMeal = useCallback((savedMealId: string) => {
    setState((prev) => ({
      ...prev,
      savedMeals: prev.savedMeals.filter((m) => m.id !== savedMealId),
    }));
  }, []);

  const updateGoals = useCallback((partial: Partial<NutritionGoals>) => {
    setState((prev) => ({
      ...prev,
      goals: { ...prev.goals, ...partial },
    }));
  }, []);

  const logWeight = useCallback((dateIso: string, weightLbs: number) => {
    const safeWeight = Math.max(60, Math.min(600, Number(weightLbs) || 180));
    setState((prev) => {
      const filtered = prev.weightHistory.filter((w) => w.dateIso !== dateIso);
      const nextHistory = [...filtered, { dateIso, weightLbs: safeWeight }].sort((a, b) =>
        a.dateIso.localeCompare(b.dateIso)
      );
      return {
        ...prev,
        goals: { ...prev.goals, currentWeightLbs: safeWeight },
        weightHistory: nextHistory,
      };
    });
  }, []);

  const getDailyTotals = useCallback(
    (dateIso: string, syncedWorkoutCalories = 0) => {
      const day = state.logsByDate[dateIso] ?? createEmptyDayLog(dateIso);
      const mealKeys: MealType[] = ['breakfast', 'lunch', 'dinner', 'snacks'];

      let foodCalories = 0;
      let protein = 0;
      let carbs = 0;
      let fat = 0;
      let fiber = 0;
      let sugar = 0;
      let sodium = 0;

      const mealCalories: Record<MealType, number> = {
        breakfast: 0,
        lunch: 0,
        dinner: 0,
        snacks: 0,
      };

      mealKeys.forEach((m) => {
        day.meals[m].forEach((e) => {
          const cal = e.caloriesPerServing * e.servings;
          mealCalories[m] += cal;
          foodCalories += cal;
          protein += e.proteinPerServing * e.servings;
          carbs += e.carbsPerServing * e.servings;
          fat += e.fatPerServing * e.servings;
          fiber += e.fiberPerServing * e.servings;
          sugar += e.sugarPerServing * e.servings;
          sodium += e.sodiumPerServing * e.servings;
        });
      });

      const manualExCalories = day.manualExercises.reduce(
        (sum, e) => sum + e.caloriesBurned,
        0
      );
      const exerciseCalories = manualExCalories + syncedWorkoutCalories;
      const effectiveGoal =
        state.goals.dailyCalories +
        (state.goals.addExerciseCalories ? exerciseCalories : 0);
      const remainingCalories = Math.round(effectiveGoal - foodCalories);

      return {
        day,
        foodCalories: Math.round(foodCalories),
        exerciseCalories: Math.round(exerciseCalories),
        remainingCalories,
        protein: Math.round(protein),
        carbs: Math.round(carbs),
        fat: Math.round(fat),
        fiber: Math.round(fiber),
        sugar: Math.round(sugar),
        sodium: Math.round(sodium),
        waterOz: day.waterOz,
        mealCalories: {
          breakfast: Math.round(mealCalories.breakfast),
          lunch: Math.round(mealCalories.lunch),
          dinner: Math.round(mealCalories.dinner),
          snacks: Math.round(mealCalories.snacks),
        },
      };
    },
    [state.goals.addExerciseCalories, state.goals.dailyCalories, state.logsByDate]
  );

  return {
    state,
    allFoods,
    getDayLog,
    getDailyTotals,
    addFoodToMeal,
    quickAddToMeal,
    updateEntryServings,
    removeEntry,
    copyFromPreviousDay,
    adjustWater,
    addManualExercise,
    removeManualExercise,
    createCustomFood,
    saveMealCombo,
    logSavedMeal,
    deleteSavedMeal,
    updateGoals,
    logWeight,
  };
}
