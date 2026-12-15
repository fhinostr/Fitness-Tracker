export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

export interface FoodItem {
  id: string;
  name: string;
  brand?: string;
  servingLabel: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number; // mg
  barcode?: string;
  category?: string;
  isCustom?: boolean;
}

export interface LoggedFoodEntry {
  id: string;
  foodId: string;
  name: string;
  brand?: string;
  servingLabel: string;
  servings: number;
  caloriesPerServing: number;
  proteinPerServing: number;
  carbsPerServing: number;
  fatPerServing: number;
  fiberPerServing: number;
  sugarPerServing: number;
  sodiumPerServing: number;
  meal: MealType;
  loggedAt: string;
}

export interface ExerciseCalorieEntry {
  id: string;
  name: string;
  minutes: number;
  caloriesBurned: number;
}

export interface DailyNutritionLog {
  dateIso: string; // YYYY-MM-DD
  meals: Record<MealType, LoggedFoodEntry[]>;
  waterOz: number;
  manualExercises: ExerciseCalorieEntry[];
  notes?: string;
}

export interface SavedMeal {
  id: string;
  name: string;
  items: Array<{
    foodId: string;
    name: string;
    brand?: string;
    servingLabel: string;
    servings: number;
    caloriesPerServing: number;
    proteinPerServing: number;
    carbsPerServing: number;
    fatPerServing: number;
    fiberPerServing: number;
    sugarPerServing: number;
    sodiumPerServing: number;
  }>;
  createdAt: string;
}

export interface WeightEntry {
  dateIso: string;
  weightLbs: number;
}

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';
export type WeightGoalPace = 'lose_1' | 'lose_0_5' | 'maintain' | 'gain_0_5' | 'gain_1';

export interface NutritionGoals {
  dailyCalories: number;
  proteinPct: number;
  carbsPct: number;
  fatPct: number;
  fiberGrams: number;
  sugarGrams: number;
  sodiumMg: number;
  waterOzGoal: number;
  currentWeightLbs: number;
  goalWeightLbs: number;
  heightInches: number;
  age: number;
  sex: 'male' | 'female';
  activityLevel: ActivityLevel;
  pace: WeightGoalPace;
  addExerciseCalories: boolean;
}

export interface NutritionStoreState {
  goals: NutritionGoals;
  logsByDate: Record<string, DailyNutritionLog>;
  customFoods: FoodItem[];
  savedMeals: SavedMeal[];
  recentFoodIds: string[];
  weightHistory: WeightEntry[];
}
