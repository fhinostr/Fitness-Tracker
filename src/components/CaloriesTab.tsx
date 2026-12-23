import React, { useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Droplets,
  Flame,
  Plus,
  Scale,
  Settings,
  Trash2,
} from 'lucide-react';
import {
  getTodayIso,
  shiftDateIso,
  useNutritionStore,
} from '../hooks/useNutritionStore';
import { MealType } from '../types/nutrition';
import { FoodModalTab, FoodSearchModal } from './FoodSearchModal';
import { NutritionGoalsModal } from './NutritionGoalsModal';

interface CaloriesTabProps {
  nutritionStore: ReturnType<typeof useNutritionStore>;
  syncedWorkoutCaloriesToday: number;
  syncedWorkoutSummary: string;
}

type NutritionSubTab = 'diary' | 'nutrition' | 'progress';

const MEAL_SECTIONS: Array<{ key: MealType; label: string; emoji: string }> = [
  { key: 'breakfast', label: 'Breakfast', emoji: '🌅' },
  { key: 'lunch', label: 'Lunch', emoji: '☀️' },
  { key: 'dinner', label: 'Dinner', emoji: '🌙' },
  { key: 'snacks', label: 'Snacks', emoji: '⚡' },
];

export const CaloriesTab: React.FC<CaloriesTabProps> = ({
  nutritionStore,
  syncedWorkoutCaloriesToday,
  syncedWorkoutSummary,
}) => {
  const {
    state,
    allFoods,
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
  } = nutritionStore;

  const todayIso = getTodayIso();
  const [selectedDateIso, setSelectedDateIso] = useState<string>(todayIso);
  const [subTab, setSubTab] = useState<NutritionSubTab>('diary');

  const [foodModalMeal, setFoodModalMeal] = useState<MealType | null>(null);
  const [foodModalTab, setFoodModalTab] = useState<FoodModalTab>('search');
  const [goalsModalOpen, setGoalsModalOpen] = useState(false);
  const [showCompleteProjection, setShowCompleteProjection] = useState(false);

  // Manual exercise quick form
  const [showExerciseForm, setShowExerciseForm] = useState(false);
  const [exName, setExName] = useState('');
  const [exMin, setExMin] = useState('30');
  const [exCal, setExCal] = useState('180');

  // Weigh-in input
  const [weightInput, setWeightInput] = useState(
    String(state.goals.currentWeightLbs)
  );

  // Save meal prompt
  const [savingMealType, setSavingMealType] = useState<MealType | null>(null);
  const [saveMealName, setSaveMealName] = useState('');

  const isToday = selectedDateIso === todayIso;
  const syncedBurn = isToday ? syncedWorkoutCaloriesToday : 0;

  const totals = getDailyTotals(selectedDateIso, syncedBurn);
  const { goals } = state;

  const targetProteinG = Math.round(
    (goals.dailyCalories * (goals.proteinPct / 100)) / 4
  );
  const targetCarbsG = Math.round(
    (goals.dailyCalories * (goals.carbsPct / 100)) / 4
  );
  const targetFatG = Math.round(
    (goals.dailyCalories * (goals.fatPct / 100)) / 9
  );

  const effectiveGoal =
    goals.dailyCalories +
    (goals.addExerciseCalories ? totals.exerciseCalories : 0);
  const caloriePct = Math.min(
    100,
    Math.round((totals.foodCalories / Math.max(1, effectiveGoal)) * 100)
  );

  // 5-week projection (MFP signature)
  const projectedWeight5Wk = useMemo(() => {
    const dailyDelta = totals.foodCalories - effectiveGoal; // negative = deficit
    const fiveWeekLbsChange = (dailyDelta * 35) / 3500;
    return Math.round((goals.currentWeightLbs + fiveWeekLbsChange) * 10) / 10;
  }, [effectiveGoal, goals.currentWeightLbs, totals.foodCalories]);

  // 7-day trend for Nutrition sub-tab
  const last7Days = useMemo(() => {
    const arr = [];
    for (let i = 6; i >= 0; i--) {
      const iso = shiftDateIso(selectedDateIso, -i);
      const t = getDailyTotals(iso, iso === todayIso ? syncedWorkoutCaloriesToday : 0);
      const [, mm, dd] = iso.split('-');
      arr.push({
        iso,
        label: `${Number(mm)}/${Number(dd)}`,
        calories: t.foodCalories,
        protein: t.protein,
      });
    }
    return arr;
  }, [getDailyTotals, selectedDateIso, syncedWorkoutCaloriesToday, todayIso]);

  const formatDateDisplay = (iso: string) => {
    if (iso === todayIso) return 'Today';
    if (iso === shiftDateIso(todayIso, -1)) return 'Yesterday';
    if (iso === shiftDateIso(todayIso, 1)) return 'Tomorrow';
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const macroTotalCals = Math.max(
    1,
    totals.protein * 4 + totals.carbs * 4 + totals.fat * 9
  );
  const actualProPct = Math.round(((totals.protein * 4) / macroTotalCals) * 100);
  const actualCarbPct = Math.round(((totals.carbs * 4) / macroTotalCals) * 100);
  const actualFatPct = Math.max(0, 100 - actualProPct - actualCarbPct);

  return (
    <div className="calories-shell">
      {/* Big Bold Hero Banner */}
      <section className="dash-card tab-hero-banner">
        <div className="thb-top-row">
          <div className="oqb-chips">
            <span className="oqb-pill red">DAILY NUTRITION</span>
            <span className="oqb-pill">{formatDateDisplay(selectedDateIso)}</span>
          </div>
          <span className="oqb-date">
            {totals.foodCalories.toLocaleString()} / {effectiveGoal.toLocaleString()} kcal
          </span>
        </div>
        <div className="thb-main-row">
          <div>
            <h2 className="thb-headline">
              {Math.abs(totals.remainingCalories).toLocaleString()} KCAL{' '}
              {totals.remainingCalories >= 0 ? 'LEFT' : 'OVER'}
            </h2>
            <p className="thb-sub">
              Protein {totals.protein}g / {targetProteinG}g · Carbs {totals.carbs}g · Fat {totals.fat}g
            </p>
          </div>
          <button
            type="button"
            className="primary-workout-cta"
            onClick={() => {
              setFoodModalTab('search');
              setFoodModalMeal('lunch');
            }}
          >
            <Plus size={18} />
            <span>LOG FOOD</span>
          </button>
        </div>
      </section>

      {/* Top Sub-Navigation & Date Switcher */}
      <div className="mfp-topbar">
        <div className="mfp-subtabs" role="tablist">
          <button
            type="button"
            className={`mfp-subtab ${subTab === 'diary' ? 'active' : ''}`}
            onClick={() => setSubTab('diary')}
          >
            Diary
          </button>
          <button
            type="button"
            className={`mfp-subtab ${subTab === 'nutrition' ? 'active' : ''}`}
            onClick={() => setSubTab('nutrition')}
          >
            Nutrition
          </button>
          <button
            type="button"
            className={`mfp-subtab ${subTab === 'progress' ? 'active' : ''}`}
            onClick={() => setSubTab('progress')}
          >
            Weight &amp; Goals
          </button>
        </div>

        <div className="mfp-date-nav">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setSelectedDateIso((d) => shiftDateIso(d, -1))}
            title="Previous day"
          >
            <ChevronLeft size={16} />
          </button>
          <label className="mfp-date-pill">
            <Calendar size={14} />
            <span>{formatDateDisplay(selectedDateIso)}</span>
            <input
              type="date"
              value={selectedDateIso}
              onChange={(e) => {
                if (e.target.value) setSelectedDateIso(e.target.value);
              }}
            />
          </label>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setSelectedDateIso((d) => shiftDateIso(d, 1))}
            title="Next day"
          >
            <ChevronRight size={16} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => copyFromPreviousDay(selectedDateIso)}
            title="Copy all meals from yesterday"
          >
            <Copy size={15} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setGoalsModalOpen(true)}
            title="Calorie & Macro Goals"
          >
            <Settings size={15} />
          </button>
        </div>
      </div>

      {/* MFP Calorie Equation Hero Card */}
      <section className="mfp-equation-card">
        <div className="mfp-eq-header">
          <span className="mfp-eq-title">
            <Flame size={15} /> Calories Remaining
          </span>
          <button
            type="button"
            className="mfp-edit-goals-link"
            onClick={() => setGoalsModalOpen(true)}
          >
            Edit Goals
          </button>
        </div>

        <div className="mfp-eq-grid">
          <div className="mfp-eq-col">
            <strong>{goals.dailyCalories.toLocaleString()}</strong>
            <span>Goal</span>
          </div>
          <span className="mfp-eq-op">−</span>
          <div className="mfp-eq-col">
            <strong>{totals.foodCalories.toLocaleString()}</strong>
            <span>Food</span>
          </div>
          <span className="mfp-eq-op">+</span>
          <div className="mfp-eq-col">
            <strong>
              {(goals.addExerciseCalories ? totals.exerciseCalories : 0).toLocaleString()}
            </strong>
            <span>Exercise</span>
          </div>
          <span className="mfp-eq-op">=</span>
          <div
            className={`mfp-eq-col mfp-eq-remaining ${
              totals.remainingCalories < 0 ? 'over' : ''
            }`}
          >
            <strong>{totals.remainingCalories.toLocaleString()}</strong>
            <span>{totals.remainingCalories >= 0 ? 'Remaining' : 'Over'}</span>
          </div>
        </div>

        <div className="mfp-cal-bar-track">
          <div
            className={`mfp-cal-bar-fill ${totals.remainingCalories < 0 ? 'over' : ''}`}
            style={{ width: `${caloriePct}%` }}
          />
        </div>

        <div className="mfp-macro-strip">
          <div className="mfp-macro-pill">
            <span>Protein</span>
            <strong>
              {totals.protein}g / {targetProteinG}g
            </strong>
          </div>
          <div className="mfp-macro-pill">
            <span>Carbs</span>
            <strong>
              {totals.carbs}g / {targetCarbsG}g
            </strong>
          </div>
          <div className="mfp-macro-pill">
            <span>Fat</span>
            <strong>
              {totals.fat}g / {targetFatG}g
            </strong>
          </div>
        </div>
      </section>

      {subTab === 'diary' && (
        <div className="mfp-diary-stack">
          {/* 4 Meal Cards */}
          {MEAL_SECTIONS.map(({ key, label, emoji }) => {
            const entries = totals.day.meals[key];
            const mealCal = totals.mealCalories[key];
            const mealPro = Math.round(
              entries.reduce((s, e) => s + e.proteinPerServing * e.servings, 0)
            );
            const mealCarb = Math.round(
              entries.reduce((s, e) => s + e.carbsPerServing * e.servings, 0)
            );
            const mealFat = Math.round(
              entries.reduce((s, e) => s + e.fatPerServing * e.servings, 0)
            );

            return (
              <section key={key} className="mfp-meal-card">
                <div className="mfp-meal-head">
                  <div className="mfp-meal-title">
                    <span className="mfp-meal-emoji">{emoji}</span>
                    <div>
                      <h4>{label}</h4>
                      <span>
                        {entries.length > 0
                          ? `P ${mealPro}g · C ${mealCarb}g · F ${mealFat}g`
                          : 'No foods logged'}
                      </span>
                    </div>
                  </div>
                  <div className="mfp-meal-right">
                    <strong className="mfp-meal-kcal">{mealCal} kcal</strong>
                  </div>
                </div>

                {entries.length > 0 && (
                  <div className="mfp-food-list">
                    {entries.map((entry) => {
                      const entryCal = Math.round(
                        entry.caloriesPerServing * entry.servings
                      );
                      const entryPro =
                        Math.round(entry.proteinPerServing * entry.servings * 10) / 10;
                      const entryCarb =
                        Math.round(entry.carbsPerServing * entry.servings * 10) / 10;
                      const entryFat =
                        Math.round(entry.fatPerServing * entry.servings * 10) / 10;

                      return (
                        <div key={entry.id} className="mfp-food-item">
                          <div className="mfp-food-info">
                            <strong>{entry.name}</strong>
                            <span>
                              {entry.brand ? `${entry.brand} · ` : ''}
                              {entry.servingLabel} · P {entryPro}g · C {entryCarb}g · F{' '}
                              {entryFat}g
                            </span>
                          </div>
                          <div className="mfp-food-controls">
                            <input
                              type="number"
                              step="0.25"
                              min="0.1"
                              className="mfp-servings-input"
                              value={entry.servings}
                              onChange={(e) =>
                                updateEntryServings(
                                  selectedDateIso,
                                  key,
                                  entry.id,
                                  Number(e.target.value) || 1
                                )
                              }
                              title="Servings"
                            />
                            <span className="mfp-entry-kcal">{entryCal}</span>
                            <button
                              type="button"
                              className="mfp-remove-btn"
                              onClick={() => removeEntry(selectedDateIso, key, entry.id)}
                              title="Remove food"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {savingMealType === key && (
                  <form
                    className="mfp-save-meal-row"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!saveMealName.trim()) return;
                      saveMealCombo(saveMealName, entries);
                      setSaveMealName('');
                      setSavingMealType(null);
                    }}
                  >
                    <input
                      type="text"
                      placeholder="Name this meal (e.g. Chicken & Rice)"
                      value={saveMealName}
                      onChange={(e) => setSaveMealName(e.target.value)}
                      autoFocus
                    />
                    <button type="submit" className="btn-primary-sm">
                      Save
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => setSavingMealType(null)}
                    >
                      ✕
                    </button>
                  </form>
                )}

                <div className="mfp-meal-actions">
                  <button
                    type="button"
                    className="mfp-add-food-btn"
                    onClick={() => {
                      setFoodModalTab('search');
                      setFoodModalMeal(key);
                    }}
                  >
                    <Plus size={14} /> Add Food
                  </button>
                  <button
                    type="button"
                    className="mfp-secondary-btn"
                    onClick={() => {
                      setFoodModalTab('photo');
                      setFoodModalMeal(key);
                    }}
                  >
                    <Camera size={13} /> Photo
                  </button>
                  {entries.length > 0 ? (
                    <button
                      type="button"
                      className="mfp-secondary-btn"
                      onClick={() => {
                        setSavingMealType(key);
                        setSaveMealName(`${label} Combo`);
                      }}
                    >
                      <BookmarkPlus size={14} /> Save Meal
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="mfp-secondary-btn"
                      onClick={() => copyFromPreviousDay(selectedDateIso, key)}
                    >
                      <Copy size={13} /> Copy Yesterday
                    </button>
                  )}
                </div>
              </section>
            );
          })}

          {/* Exercise Calorie Integration Card */}
          <section className="mfp-meal-card">
            <div className="mfp-meal-head">
              <div className="mfp-meal-title">
                <span className="mfp-meal-emoji">🏋️</span>
                <div>
                  <h4>Exercise</h4>
                  <span>
                    {syncedBurn > 0
                      ? syncedWorkoutSummary
                      : 'Completed workouts & extra cardio'}
                  </span>
                </div>
              </div>
              <strong className="mfp-meal-kcal">+{totals.exerciseCalories} kcal</strong>
            </div>

            {(syncedBurn > 0 || totals.day.manualExercises.length > 0) && (
              <div className="mfp-food-list">
                {syncedBurn > 0 && (
                  <div className="mfp-food-item">
                    <div className="mfp-food-info">
                      <strong>Synced Workout Session</strong>
                      <span>Auto-calculated from completed sets &amp; cardio today</span>
                    </div>
                    <div className="mfp-food-controls">
                      <span className="mfp-entry-kcal">+{syncedBurn}</span>
                    </div>
                  </div>
                )}
                {totals.day.manualExercises.map((ex) => (
                  <div key={ex.id} className="mfp-food-item">
                    <div className="mfp-food-info">
                      <strong>{ex.name}</strong>
                      <span>{ex.minutes} min</span>
                    </div>
                    <div className="mfp-food-controls">
                      <span className="mfp-entry-kcal">+{ex.caloriesBurned}</span>
                      <button
                        type="button"
                        className="mfp-remove-btn"
                        onClick={() => removeManualExercise(selectedDateIso, ex.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {showExerciseForm && (
              <form
                className="mfp-ex-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  addManualExercise(
                    selectedDateIso,
                    exName || 'Cardio',
                    Number(exMin) || 30,
                    Number(exCal) || 150
                  );
                  setExName('');
                  setShowExerciseForm(false);
                }}
              >
                <input
                  type="text"
                  placeholder="Activity (e.g. Incline Walk)"
                  value={exName}
                  onChange={(e) => setExName(e.target.value)}
                />
                <input
                  type="number"
                  placeholder="Min"
                  value={exMin}
                  onChange={(e) => setExMin(e.target.value)}
                />
                <input
                  type="number"
                  placeholder="kcal"
                  value={exCal}
                  onChange={(e) => setExCal(e.target.value)}
                />
                <button type="submit" className="btn-primary-sm">
                  Add
                </button>
              </form>
            )}

            <div className="mfp-meal-actions">
              <button
                type="button"
                className="mfp-add-food-btn"
                onClick={() => setShowExerciseForm((v) => !v)}
              >
                <Plus size={14} /> Add Exercise
              </button>
            </div>
          </section>

          {/* Water Tracker */}
          <section className="mfp-water-card">
            <div className="mfp-water-head">
              <div>
                <h4>
                  <Droplets size={16} /> Water Intake
                </h4>
                <span>
                  {totals.waterOz} / {goals.waterOzGoal} oz (
                  {Math.round((totals.waterOz / 8) * 10) / 10} cups)
                </span>
              </div>
              <div className="mfp-water-btns">
                <button
                  type="button"
                  className="mfp-water-btn"
                  onClick={() => adjustWater(selectedDateIso, -8)}
                >
                  -8 oz
                </button>
                <button
                  type="button"
                  className="mfp-water-btn primary"
                  onClick={() => adjustWater(selectedDateIso, 8)}
                >
                  +8 oz
                </button>
                <button
                  type="button"
                  className="mfp-water-btn primary"
                  onClick={() => adjustWater(selectedDateIso, 16)}
                >
                  +16 oz
                </button>
                <button
                  type="button"
                  className="mfp-water-btn primary"
                  onClick={() => adjustWater(selectedDateIso, 32)}
                >
                  +32 oz
                </button>
              </div>
            </div>

            <div className="mfp-cal-bar-track">
              <div
                className="mfp-water-bar-fill"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((totals.waterOz / Math.max(1, goals.waterOzGoal)) * 100)
                  )}%`,
                }}
              />
            </div>
          </section>

          {/* Complete Diary 5-Week Projection */}
          <div className="mfp-complete-wrap">
            <button
              type="button"
              className="btn-primary-full"
              onClick={() => setShowCompleteProjection((v) => !v)}
            >
              <CheckCircle2 size={16} />{' '}
              {showCompleteProjection ? 'Hide 5-Week Projection' : 'Complete Diary'}
            </button>

            {showCompleteProjection && (
              <div className="mfp-projection-banner">
                <strong>5-Week Projection</strong>
                <p>
                  If every day were like today ({totals.foodCalories.toLocaleString()} kcal
                  eaten vs. {effectiveGoal.toLocaleString()} kcal target), you would weigh{' '}
                  <strong>{projectedWeight5Wk} lbs</strong> in 5 weeks.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'nutrition' && (
        <div className="mfp-nutrition-pane">
          <section className="mfp-meal-card">
            <h4>Macro Split (% of Calories)</h4>
            <div className="mfp-stacked-bar">
              <div
                className="mfp-seg pro"
                style={{ width: `${actualProPct}%` }}
                title={`Protein ${actualProPct}%`}
              />
              <div
                className="mfp-seg carb"
                style={{ width: `${actualCarbPct}%` }}
                title={`Carbs ${actualCarbPct}%`}
              />
              <div
                className="mfp-seg fat"
                style={{ width: `${actualFatPct}%` }}
                title={`Fat ${actualFatPct}%`}
              />
            </div>
            <div className="mfp-macro-legend">
              <span>
                <i className="dot pro" /> Protein: {actualProPct}% (Goal {goals.proteinPct}
                %)
              </span>
              <span>
                <i className="dot carb" /> Carbs: {actualCarbPct}% (Goal {goals.carbsPct}%)
              </span>
              <span>
                <i className="dot fat" /> Fat: {actualFatPct}% (Goal {goals.fatPct}%)
              </span>
            </div>
          </section>

          <section className="mfp-meal-card">
            <h4>Nutrients &amp; Micronutrients</h4>
            <div className="mfp-nutrient-rows">
              {[
                {
                  label: 'Protein',
                  val: totals.protein,
                  goal: targetProteinG,
                  unit: 'g',
                },
                {
                  label: 'Carbohydrates',
                  val: totals.carbs,
                  goal: targetCarbsG,
                  unit: 'g',
                },
                { label: 'Fat', val: totals.fat, goal: targetFatG, unit: 'g' },
                { label: 'Fiber', val: totals.fiber, goal: goals.fiberGrams, unit: 'g' },
                { label: 'Sugar', val: totals.sugar, goal: goals.sugarGrams, unit: 'g' },
                {
                  label: 'Sodium',
                  val: totals.sodium,
                  goal: goals.sodiumMg,
                  unit: 'mg',
                },
              ].map((row) => {
                const pct = Math.min(100, Math.round((row.val / Math.max(1, row.goal)) * 100));
                return (
                  <div key={row.label} className="mfp-nutrient-row">
                    <div className="mfp-nutrient-top">
                      <span>{row.label}</span>
                      <strong>
                        {row.val} / {row.goal} {row.unit}
                      </strong>
                    </div>
                    <div className="mfp-cal-bar-track">
                      <div className="mfp-cal-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="mfp-meal-card">
            <h4>7-Day Calorie Trend</h4>
            <div className="mfp-week-bars">
              {last7Days.map((d) => {
                const maxVal = Math.max(goals.dailyCalories * 1.15, ...last7Days.map((x) => x.calories));
                const h = Math.round((d.calories / Math.max(1, maxVal)) * 100);
                return (
                  <div key={d.iso} className="mfp-week-col">
                    <span className="mfp-week-val">{d.calories || ''}</span>
                    <div className="mfp-week-bar-bg">
                      <div
                        className={`mfp-week-bar-fill ${
                          d.calories > goals.dailyCalories ? 'over' : ''
                        }`}
                        style={{ height: `${h}%` }}
                      />
                    </div>
                    <span className="mfp-week-lbl">{d.label}</span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {subTab === 'progress' && (
        <div className="mfp-nutrition-pane">
          <section className="mfp-meal-card">
            <div className="mfp-meal-head">
              <div className="mfp-meal-title">
                <Scale size={18} />
                <div>
                  <h4>Body Weight Tracker</h4>
                  <span>
                    Current: {goals.currentWeightLbs} lbs · Goal: {goals.goalWeightLbs} lbs
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="btn-primary-sm"
                onClick={() => setGoalsModalOpen(true)}
              >
                TDEE &amp; Goals
              </button>
            </div>

            <form
              className="mfp-weighin-form"
              onSubmit={(e) => {
                e.preventDefault();
                const val = Number(weightInput);
                if (!val) return;
                logWeight(selectedDateIso, val);
              }}
            >
              <input
                type="number"
                step="0.1"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                placeholder="Weight in lbs"
              />
              <button type="submit" className="btn-primary-sm">
                Log Weigh-In
              </button>
            </form>

            <div className="mfp-weight-history">
              {state.weightHistory.slice(-8).reverse().map((w) => (
                <div key={w.dateIso} className="mfp-weight-row">
                  <span>{w.dateIso}</span>
                  <strong>{w.weightLbs} lbs</strong>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {foodModalMeal && (
        <FoodSearchModal
          open={Boolean(foodModalMeal)}
          meal={foodModalMeal}
          initialTab={foodModalTab}
          allFoods={allFoods}
          recentFoodIds={state.recentFoodIds}
          savedMeals={state.savedMeals}
          onClose={() => setFoodModalMeal(null)}
          onAddFood={(food, servings) =>
            addFoodToMeal(selectedDateIso, foodModalMeal, food, servings)
          }
          onQuickAdd={(payload) =>
            quickAddToMeal(selectedDateIso, foodModalMeal, payload)
          }
          onCreateFood={createCustomFood}
          onLogSavedMeal={(id) => logSavedMeal(selectedDateIso, foodModalMeal, id)}
          onDeleteSavedMeal={deleteSavedMeal}
        />
      )}

      <NutritionGoalsModal
        open={goalsModalOpen}
        goals={goals}
        onClose={() => setGoalsModalOpen(false)}
        onSave={updateGoals}
      />
    </div>
  );
};
