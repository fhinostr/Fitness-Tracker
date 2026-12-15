import React, { useEffect, useRef, useState } from 'react';
import { Award, CheckCircle2, Flame, Trophy, Zap } from 'lucide-react';
import { GamificationSummary } from '../utils/gamification';
import { NutritionAdherenceSummary } from '../utils/nutritionMetrics';
import {
  playExerciseVerifiedChord,
  playLevelUpFanfare,
  playSetReinforcerPing,
} from '../utils/reinforcerAudio';

export interface RewardToast {
  id: number;
  badgeText: string;
  headline: string;
  subline?: string;
  tier: 'set' | 'exercise' | 'epic';
}

interface ReinforcerOverlayProps {
  gamification: GamificationSummary;
  nutritionAdherence: NutritionAdherenceSummary;
  soundEnabled: boolean;
}

const CONFETTI_COLORS = [
  '#ef233c',
  '#ffffff',
  '#dc2626',
  '#e4e4e7',
  '#ff3b56',
];

export const ReinforcerOverlay: React.FC<ReinforcerOverlayProps> = ({
  gamification,
  nutritionAdherence,
  soundEnabled,
}) => {
  const initializedRef = useRef(false);
  const prevRef = useRef({
    sets: gamification.verifiedSetsCount,
    exercises: gamification.verifiedExercisesCount,
    days: gamification.completedDaysCount,
    tonnage: gamification.totalTonnageLbs,
    logStreak: nutritionAdherence.loggingStreakDays,
    calGoalStreak: nutritionAdherence.calorieGoalStreakDays,
    foodCals: nutritionAdherence.today.foodCalories,
    unlockedIds: new Set(
      gamification.achievements.filter((a) => a.unlocked).map((a) => a.id)
    ),
  });

  const [toasts, setToasts] = useState<RewardToast[]>([]);
  const [confettiBurstKey, setConfettiBurstKey] = useState<number | null>(null);

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      prevRef.current = {
        sets: gamification.verifiedSetsCount,
        exercises: gamification.verifiedExercisesCount,
        days: gamification.completedDaysCount,
        tonnage: gamification.totalTonnageLbs,
        logStreak: nutritionAdherence.loggingStreakDays,
        calGoalStreak: nutritionAdherence.calorieGoalStreakDays,
        foodCals: nutritionAdherence.today.foodCalories,
        unlockedIds: new Set(
          gamification.achievements.filter((a) => a.unlocked).map((a) => a.id)
        ),
      };
      return;
    }

    const prev = prevRef.current;
    const setDelta = gamification.verifiedSetsCount - prev.sets;
    const exerciseCompleted =
      gamification.verifiedExercisesCount > prev.exercises;
    const dayCompleted = gamification.completedDaysCount > prev.days;
    const newlyUnlockedBadge = gamification.achievements.find(
      (a) => a.unlocked && !prev.unlockedIds.has(a.id)
    );
    const foodLoggedJustNow =
      nutritionAdherence.today.foodCalories > prev.foodCals;
    const logStreakIncreased =
      nutritionAdherence.loggingStreakDays > prev.logStreak;

    if (setDelta > 0 || exerciseCompleted || dayCompleted || newlyUnlockedBadge) {
      let headline = 'Set Logged';
      let subline: string | undefined = `${gamification.verifiedSetsCount} total sets · ${gamification.totalTonnageLbs.toLocaleString()} lbs`;
      let badgeText = `+${Math.max(1, setDelta)} Set`;
      let tier: RewardToast['tier'] = 'set';

      if (dayCompleted) {
        tier = 'epic';
        headline = 'Workout Complete';
        badgeText = `${gamification.currentStreakDays}d Streak`;
        subline = `${gamification.completedDaysCount}/${gamification.totalProgramDays} program days completed`;
        playLevelUpFanfare(soundEnabled);
        setConfettiBurstKey(Date.now());
      } else if (newlyUnlockedBadge) {
        tier = 'epic';
        headline = `Milestone: ${newlyUnlockedBadge.title}`;
        badgeText = 'Achieved ✓';
        subline = newlyUnlockedBadge.description;
        playLevelUpFanfare(soundEnabled);
        setConfettiBurstKey(Date.now());
      } else if (exerciseCompleted) {
        tier = 'exercise';
        headline = 'Exercise Complete';
        badgeText = `${gamification.verifiedExercisesCount} Done`;
        playExerciseVerifiedChord(soundEnabled);
      } else {
        tier = 'set';
        headline = 'Set Locked In';
        playSetReinforcerPing(soundEnabled);
      }

      const id = Date.now() + Math.random();
      setToasts((cur) => [...cur.slice(-2), { id, badgeText, headline, subline, tier }]);

      window.setTimeout(() => {
        setToasts((cur) => cur.filter((t) => t.id !== id));
      }, tier === 'epic' ? 4300 : 2500);
    } else if (foodLoggedJustNow || logStreakIncreased) {
      const within = nutritionAdherence.today.withinGoal;
      const headline = logStreakIncreased
        ? `${nutritionAdherence.loggingStreakDays}-Day Logging Streak`
        : 'Nutrition Logged';
      const badgeText = within
        ? `${nutritionAdherence.calorieGoalStreakDays}d Cal Goal`
        : `${nutritionAdherence.today.foodCalories} kcal`;
      const subline = `${nutritionAdherence.today.foodCalories.toLocaleString()} / ${nutritionAdherence.today.effectiveGoal.toLocaleString()} kcal · P ${nutritionAdherence.today.protein}g`;
      playSetReinforcerPing(soundEnabled);

      const id = Date.now() + Math.random();
      setToasts((cur) => [
        ...cur.slice(-2),
        { id, badgeText, headline, subline, tier: logStreakIncreased ? 'exercise' : 'set' },
      ]);
      window.setTimeout(() => {
        setToasts((cur) => cur.filter((t) => t.id !== id));
      }, 2800);
    }

    prevRef.current = {
      sets: gamification.verifiedSetsCount,
      exercises: gamification.verifiedExercisesCount,
      days: gamification.completedDaysCount,
      tonnage: gamification.totalTonnageLbs,
      logStreak: nutritionAdherence.loggingStreakDays,
      calGoalStreak: nutritionAdherence.calorieGoalStreakDays,
      foodCals: nutritionAdherence.today.foodCalories,
      unlockedIds: new Set(
        gamification.achievements.filter((a) => a.unlocked).map((a) => a.id)
      ),
    };
  }, [gamification, nutritionAdherence, soundEnabled]);

  useEffect(() => {
    if (!confettiBurstKey) return;
    const id = window.setTimeout(() => setConfettiBurstKey(null), 2600);
    return () => window.clearTimeout(id);
  }, [confettiBurstKey]);

  return (
    <>
      {/* Celebratory Confetti Particle Burst on Epic Reinforcers */}
      {confettiBurstKey && (
        <div className="confetti-layer" key={confettiBurstKey} aria-hidden="true">
          {Array.from({ length: 34 }, (_, idx) => {
            const left = `${4 + ((idx * 97) % 92)}%`;
            const delay = `${(idx % 7) * 0.04}s`;
            const duration = `${1.35 + (idx % 5) * 0.22}s`;
            const color = CONFETTI_COLORS[idx % CONFETTI_COLORS.length];
            const drift = `${((idx % 9) - 4) * 22}px`;
            return (
              <span
                key={idx}
                className="confetti-piece"
                style={
                  {
                    left,
                    animationDelay: delay,
                    animationDuration: duration,
                    backgroundColor: color,
                    '--drift-x': drift,
                  } as React.CSSProperties
                }
              />
            );
          })}
        </div>
      )}

      {/* Floating Conditioned-Reinforcer XP Toasts */}
      {toasts.length > 0 && (
        <div className="reinforcer-toast-stack" aria-live="polite">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`reinforcer-toast toast-${toast.tier}`}
            >
              <div className="toast-icon-wrap">
                {toast.tier === 'epic' ? (
                  <Trophy size={18} />
                ) : toast.tier === 'exercise' ? (
                  <Award size={18} />
                ) : (
                  <Zap size={17} />
                )}
              </div>
              <div className="toast-body">
                <div className="toast-headline">{toast.headline}</div>
                {toast.subline && (
                  <div className="toast-subline">{toast.subline}</div>
                )}
              </div>
              <div className="toast-xp-pill">
                <CheckCircle2 size={12} /> {toast.badgeText}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

interface GamifiedHudStripProps {
  gamification: GamificationSummary;
  onOpenDashboard: () => void;
}

/**
 * Compact persistent HUD bar right below the header so every single checked set
 * visibly advances the XP progress bar in real time (immediate conditioned reinforcer!).
 */
export const GamifiedHudStrip: React.FC<GamifiedHudStripProps> = ({
  gamification,
  onOpenDashboard,
}) => {
  const {
    totalXp,
    currentRank,
    nextRank,
    levelProgressPct,
    currentStreakDays,
    unlockedAchievementsCount,
    achievements,
  } = gamification;

  const xpRemaining = nextRank ? nextRank.minXp - totalXp : 0;

  return (
    <button
      type="button"
      className="gamified-hud-strip"
      onClick={onOpenDashboard}
      title="Open Gamified Rewards & Progress Dashboard"
    >
      <div className="hud-rank-badge">
        <span className="hud-level-chip">LV.{currentRank.level}</span>
        <span className="hud-rank-name">{currentRank.title}</span>
      </div>

      <div className="hud-xp-center">
        <div className="hud-xp-labels">
          <span className="hud-xp-total">{totalXp.toLocaleString()} XP</span>
          <span className="hud-xp-next">
            {nextRank
              ? `${xpRemaining.toLocaleString()} XP to ${nextRank.title}`
              : 'MAX RANK · 275 SOVEREIGN'}
          </span>
        </div>
        <div className="hud-xp-track">
          <div
            className="hud-xp-fill"
            style={{ width: `${levelProgressPct}%` }}
          />
        </div>
      </div>

      <div className="hud-stats-pills">
        <span
          className={`hud-stat-pill ${
            currentStreakDays > 0 ? 'hud-streak-active' : ''
          }`}
        >
          <Flame size={14} />
          <span>{currentStreakDays}d Streak</span>
        </span>
        <span className="hud-stat-pill">
          <Trophy size={14} className="icon-amber" />
          <span>
            {unlockedAchievementsCount}/{achievements.length}
          </span>
        </span>
      </div>
    </button>
  );
};
