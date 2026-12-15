import React, { useState } from 'react';
import { Calculator } from 'lucide-react';
import { calculateRecommendedCalories } from '../hooks/useNutritionStore';
import {
  ActivityLevel,
  NutritionGoals,
  WeightGoalPace,
} from '../types/nutrition';

interface NutritionGoalsModalProps {
  open: boolean;
  goals: NutritionGoals;
  onClose: () => void;
  onSave: (partial: Partial<NutritionGoals>) => void;
}

const MACRO_PRESETS = [
  { label: 'High Protein (35/40/25)', p: 35, c: 40, f: 25 },
  { label: 'Balanced (30/40/30)', p: 30, c: 40, f: 30 },
  { label: 'Athletic Bulk (30/50/20)', p: 30, c: 50, f: 20 },
  { label: 'Low Carb (40/20/40)', p: 40, c: 20, f: 40 },
];

export const NutritionGoalsModal: React.FC<NutritionGoalsModalProps> = ({
  open,
  goals,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<NutritionGoals>(goals);

  if (!open) return null;

  const macroSum = draft.proteinPct + draft.carbsPct + draft.fatPct;
  const proteinGrams = Math.round((draft.dailyCalories * (draft.proteinPct / 100)) / 4);
  const carbsGrams = Math.round((draft.dailyCalories * (draft.carbsPct / 100)) / 4);
  const fatGrams = Math.round((draft.dailyCalories * (draft.fatPct / 100)) / 9);

  const handleAutoCalculate = () => {
    const rec = calculateRecommendedCalories(draft);
    setDraft((prev) => ({ ...prev, dailyCalories: rec }));
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card food-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>Calorie &amp; Macro Goals</h3>
            <p className="account-modal-subtitle">
              Customize targets manually or auto-calculate from your TDEE
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form
          className="auth-form"
          onSubmit={(e) => {
            e.preventDefault();
            onSave(draft);
            onClose();
          }}
        >
          <div className="tdee-calc-box">
            <div className="tdee-calc-head">
              <strong>
                <Calculator size={14} /> Auto TDEE Calculator
              </strong>
              <button
                type="button"
                className="btn-primary-sm"
                onClick={handleAutoCalculate}
              >
                Calculate
              </button>
            </div>

            <div className="auth-row-3">
              <label className="auth-field">
                <span>Weight (lbs)</span>
                <input
                  type="number"
                  value={draft.currentWeightLbs}
                  onChange={(e) =>
                    setDraft({ ...draft, currentWeightLbs: Number(e.target.value) || 180 })
                  }
                />
              </label>
              <label className="auth-field">
                <span>Goal (lbs)</span>
                <input
                  type="number"
                  value={draft.goalWeightLbs}
                  onChange={(e) =>
                    setDraft({ ...draft, goalWeightLbs: Number(e.target.value) || 180 })
                  }
                />
              </label>
              <label className="auth-field">
                <span>Height (in)</span>
                <input
                  type="number"
                  value={draft.heightInches}
                  onChange={(e) =>
                    setDraft({ ...draft, heightInches: Number(e.target.value) || 70 })
                  }
                />
              </label>
            </div>

            <div className="auth-row-3">
              <label className="auth-field">
                <span>Age</span>
                <input
                  type="number"
                  value={draft.age}
                  onChange={(e) =>
                    setDraft({ ...draft, age: Number(e.target.value) || 26 })
                  }
                />
              </label>
              <label className="auth-field">
                <span>Sex</span>
                <select
                  value={draft.sex}
                  onChange={(e) =>
                    setDraft({ ...draft, sex: e.target.value as 'male' | 'female' })
                  }
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </label>
              <label className="auth-field">
                <span>Activity</span>
                <select
                  value={draft.activityLevel}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      activityLevel: e.target.value as ActivityLevel,
                    })
                  }
                >
                  <option value="sedentary">Sedentary</option>
                  <option value="light">Lightly Active</option>
                  <option value="moderate">Moderate (3-5x/wk)</option>
                  <option value="active">Very Active (6-7x/wk)</option>
                  <option value="athlete">Athlete</option>
                </select>
              </label>
            </div>

            <label className="auth-field">
              <span>Weekly Goal</span>
              <select
                value={draft.pace}
                onChange={(e) =>
                  setDraft({ ...draft, pace: e.target.value as WeightGoalPace })
                }
              >
                <option value="lose_1">Lose 1 lb / week (-500 kcal)</option>
                <option value="lose_0_5">Lose 0.5 lb / week (-250 kcal)</option>
                <option value="maintain">Maintain weight (0 kcal)</option>
                <option value="gain_0_5">Lean Bulk +0.5 lb / week (+250 kcal)</option>
                <option value="gain_1">Bulk +1 lb / week (+500 kcal)</option>
              </select>
            </label>
          </div>

          <div className="auth-row-2">
            <label className="auth-field">
              <span>Daily Calorie Goal (kcal)</span>
              <input
                type="number"
                min="1000"
                step="10"
                value={draft.dailyCalories}
                onChange={(e) =>
                  setDraft({ ...draft, dailyCalories: Number(e.target.value) || 2000 })
                }
              />
            </label>
            <label className="auth-field">
              <span>Water Goal (oz)</span>
              <input
                type="number"
                min="16"
                step="8"
                value={draft.waterOzGoal}
                onChange={(e) =>
                  setDraft({ ...draft, waterOzGoal: Number(e.target.value) || 64 })
                }
              />
            </label>
          </div>

          <div className="food-cat-pills">
            {MACRO_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className={`food-cat-pill ${
                  draft.proteinPct === preset.p &&
                  draft.carbsPct === preset.c &&
                  draft.fatPct === preset.f
                    ? 'active'
                    : ''
                }`}
                onClick={() =>
                  setDraft({
                    ...draft,
                    proteinPct: preset.p,
                    carbsPct: preset.c,
                    fatPct: preset.f,
                  })
                }
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="auth-row-3">
            <label className="auth-field">
              <span>Protein % ({proteinGrams}g)</span>
              <input
                type="number"
                min="5"
                max="80"
                value={draft.proteinPct}
                onChange={(e) =>
                  setDraft({ ...draft, proteinPct: Number(e.target.value) || 0 })
                }
              />
            </label>
            <label className="auth-field">
              <span>Carbs % ({carbsGrams}g)</span>
              <input
                type="number"
                min="5"
                max="80"
                value={draft.carbsPct}
                onChange={(e) =>
                  setDraft({ ...draft, carbsPct: Number(e.target.value) || 0 })
                }
              />
            </label>
            <label className="auth-field">
              <span>Fat % ({fatGrams}g)</span>
              <input
                type="number"
                min="5"
                max="80"
                value={draft.fatPct}
                onChange={(e) =>
                  setDraft({ ...draft, fatPct: Number(e.target.value) || 0 })
                }
              />
            </label>
          </div>

          {macroSum !== 100 && (
            <div className="account-error-banner">
              Macro percentages currently total {macroSum}% (recommended: 100%).
            </div>
          )}

          <label className="mfp-toggle-row">
            <input
              type="checkbox"
              checked={draft.addExerciseCalories}
              onChange={(e) =>
                setDraft({ ...draft, addExerciseCalories: e.target.checked })
              }
            />
            <span>Add burned workout &amp; cardio calories back to daily goal</span>
          </label>

          <button type="submit" className="btn-primary-full">
            Save Nutrition Goals
          </button>
        </form>
      </div>
    </div>
  );
};
