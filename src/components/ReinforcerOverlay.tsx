import React, { useEffect, useRef, useState } from 'react';
import { Award, Flame, Sparkles, Trophy, Zap } from 'lucide-react';
import { GamificationSummary } from '../utils/gamification';
import {
  playExerciseVerifiedChord,
  playLevelUpFanfare,
  playSetReinforcerPing,
} from '../utils/reinforcerAudio';

export interface RewardToast {
  id: number;
  xpGain: number;
  headline: string;
  subline?: string;
  tier: 'set' | 'exercise' | 'epic';
}

interface ReinforcerOverlayProps {
  gamification: GamificationSummary;
  soundEnabled: boolean;
}

const CONFETTI_COLORS = [
  '#10b981',
  '#3b82f6',
  '#f59e0b',
  '#a855f7',
  '#06b6d4',
  '#34d399',
];

export const ReinforcerOverlay: React.FC<ReinforcerOverlayProps> = ({
  gamification,
  soundEnabled,
}) => {
  const initializedRef = useRef(false);
  const prevRef = useRef({
    xp: gamification.totalXp,
    level: gamification.currentRank.level,
    rankTitle: gamification.currentRank.title,
    exercises: gamification.verifiedExercisesCount,
    days: gamification.completedDaysCount,
    badges: gamification.unlockedAchievementsCount,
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
        xp: gamification.totalXp,
        level: gamification.currentRank.level,
        rankTitle: gamification.currentRank.title,
        exercises: gamification.verifiedExercisesCount,
        days: gamification.completedDaysCount,
        badges: gamification.unlockedAchievementsCount,
        unlockedIds: new Set(
          gamification.achievements.filter((a) => a.unlocked).map((a) => a.id)
        ),
      };
      return;
    }

    const prev = prevRef.current;
    const xpGain = gamification.totalXp - prev.xp;

    if (xpGain > 0) {
      const leveledUp = gamification.currentRank.level > prev.level;
      const dayCompleted = gamification.completedDaysCount > prev.days;
      const exerciseCompleted =
        gamification.verifiedExercisesCount > prev.exercises;

      // Find newly unlocked badge if any
      const newlyUnlockedBadge = gamification.achievements.find(
        (a) => a.unlocked && !prev.unlockedIds.has(a.id)
      );

      let headline = 'Set Verified!';
      let subline: string | undefined = `${gamification.currentRank.title} · ${gamification.levelProgressPct}% to next rank`;
      let tier: RewardToast['tier'] = 'set';

      if (leveledUp) {
        tier = 'epic';
        headline = `RANK UP! Lv.${gamification.currentRank.level} ${gamification.currentRank.title}`;
        subline = gamification.currentRank.perk;
        playLevelUpFanfare(soundEnabled);
        setConfettiBurstKey(Date.now());
      } else if (dayCompleted) {
        tier = 'epic';
        headline = 'Daily Workout Quest Complete!';
        subline =
          gamification.currentStreakDays > 1
            ? `${gamification.currentStreakDays}-Day Active Streak Ignited!`
            : '100% of required exercises verified!';
        playLevelUpFanfare(soundEnabled);
        setConfettiBurstKey(Date.now());
      } else if (newlyUnlockedBadge) {
        tier = 'epic';
        headline = `Trophy Unlocked: ${newlyUnlockedBadge.title}`;
        subline = newlyUnlockedBadge.description;
        playLevelUpFanfare(soundEnabled);
        setConfettiBurstKey(Date.now());
      } else if (exerciseCompleted) {
        tier = 'exercise';
        headline = 'Exercise Verified!';
        playExerciseVerifiedChord(soundEnabled);
      } else {
        tier = 'set';
        headline = 'Set Locked In!';
        playSetReinforcerPing(soundEnabled);
      }

      const id = Date.now() + Math.random();
      setToasts((cur) => [...cur.slice(-2), { id, xpGain, headline, subline, tier }]);

      window.setTimeout(() => {
        setToasts((cur) => cur.filter((t) => t.id !== id));
      }, tier === 'epic' ? 4300 : 2500);
    }

    prevRef.current = {
      xp: gamification.totalXp,
      level: gamification.currentRank.level,
      rankTitle: gamification.currentRank.title,
      exercises: gamification.verifiedExercisesCount,
      days: gamification.completedDaysCount,
      badges: gamification.unlockedAchievementsCount,
      unlockedIds: new Set(
        gamification.achievements.filter((a) => a.unlocked).map((a) => a.id)
      ),
    };
  }, [gamification, soundEnabled]);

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
                <Sparkles size={12} />+{toast.xpGain} XP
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
