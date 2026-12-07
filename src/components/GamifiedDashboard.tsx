import React from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Crown,
  Dumbbell,
  Flame,
  HeartPulse,
  Lock,
  Shield,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { WeeklyProgressionResult } from '../types/workout';
import {
  AchievementBadge,
  GamificationSummary,
  RANK_TIERS,
} from '../utils/gamification';

interface GamifiedDashboardProps {
  gamification: GamificationSummary;
  progressionAudit: WeeklyProgressionResult[];
  onJumpToSession: (week: number, day: number) => void;
  onJumpToToday: () => void;
}

function renderBadgeIcon(key: AchievementBadge['iconKey']) {
  switch (key) {
    case 'zap':
      return <Zap size={18} />;
    case 'flame':
      return <Flame size={18} />;
    case 'shield':
      return <Shield size={18} />;
    case 'trophy':
      return <Trophy size={18} />;
    case 'target':
      return <Target size={18} />;
    case 'heart':
      return <HeartPulse size={18} />;
    case 'crown':
      return <Crown size={18} />;
    case 'dumbbell':
      return <Dumbbell size={18} />;
    case 'calendar':
      return <Calendar size={18} />;
    case 'trending':
      return <TrendingUp size={18} />;
    case 'award':
      return <Award size={18} />;
    case 'star':
      return <Star size={18} />;
  }
}

export const GamifiedDashboard: React.FC<GamifiedDashboardProps> = ({
  gamification,
  progressionAudit,
  onJumpToSession,
  onJumpToToday,
}) => {
  const {
    totalXp,
    currentRank,
    nextRank,
    levelProgressPct,
    currentStreakDays,
    bestStreakDays,
    completedDaysCount,
    totalProgramDays,
    todayQuest,
    weeklyBossQuest,
    heatmapCells,
    achievements,
    unlockedAchievementsCount,
  } = gamification;

  // Circular SVG Ring calculations
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference - (levelProgressPct / 100) * circumference;

  // Group heatmap cells by Week 1..8
  const weeksMap: Record<number, typeof heatmapCells> = {};
  for (const cell of heatmapCells) {
    if (!weeksMap[cell.week]) weeksMap[cell.week] = [];
    weeksMap[cell.week].push(cell);
  }

  return (
    <div className="gamified-dashboard">
      {/* 1. HERO ATHLETE RANK & STREAK REINFORCER CARD */}
      <section className="hero-rank-grid">
        <div className="hero-rank-card">
          <div className="xp-ring-wrap">
            <svg width="132" height="132" viewBox="0 0 132 132">
              <circle
                cx="66"
                cy="66"
                r={radius}
                className="xp-ring-bg"
                strokeWidth="10"
                fill="none"
              />
              <circle
                cx="66"
                cy="66"
                r={radius}
                className="xp-ring-progress"
                strokeWidth="10"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                transform="rotate(-90 66 66)"
              />
            </svg>
            <div className="xp-ring-center">
              <span className="xp-ring-lv">LV.{currentRank.level}</span>
              <span className="xp-ring-pct">{levelProgressPct}%</span>
            </div>
          </div>

          <div className="hero-rank-info">
            <div className="hero-rank-eyebrow">
              <Sparkles size={13} />
              <span>ATHLETE RANK · CONDITIONED PROGRESS ENGINE</span>
            </div>
            <h2 className="hero-rank-title">{currentRank.title}</h2>
            <p className="hero-rank-perk">{currentRank.perk}</p>

            <div className="hero-xp-bar-block">
              <div className="hero-xp-numbers">
                <strong>{totalXp.toLocaleString()} Total XP</strong>
                <span>
                  {nextRank
                    ? `${(nextRank.minXp - totalXp).toLocaleString()} XP until Lv.${
                        nextRank.level
                      } ${nextRank.title}`
                    : 'Maximum Rank Unlocked!'}
                </span>
              </div>
              <div className="hero-xp-track">
                <div
                  className="hero-xp-fill"
                  style={{ width: `${levelProgressPct}%` }}
                />
              </div>
            </div>

            <div className="xp-rules-chips">
              <span>+40 XP Bench Set</span>
              <span>+25 XP Accessory Set</span>
              <span>+50 XP Exercise Clear</span>
              <span>+150 XP Daily Quest</span>
              <span>+200 XP Weekly Boss</span>
            </div>
          </div>
        </div>

        {/* Streak & Momentum Stats Card */}
        <div className="streak-vault-card">
          <div className="streak-big-row">
            <div
              className={`streak-flame-orb ${
                currentStreakDays > 0 ? 'orb-lit' : ''
              }`}
            >
              <Flame size={28} />
            </div>
            <div>
              <div className="streak-count-val">
                {currentStreakDays}{' '}
                <span>{currentStreakDays === 1 ? 'Day' : 'Days'}</span>
              </div>
              <div className="streak-count-sub">
                Active Streak (Best: {bestStreakDays}d)
              </div>
            </div>
          </div>

          <div className="streak-mini-stats">
            <div className="streak-mini-box">
              <span className="mini-box-label">Days Cleared</span>
              <span className="mini-box-val">
                {completedDaysCount}/{totalProgramDays}
              </span>
            </div>
            <div className="streak-mini-box">
              <span className="mini-box-label">Trophies</span>
              <span className="mini-box-val">
                {unlockedAchievementsCount}/{achievements.length}
              </span>
            </div>
            <div className="streak-mini-box">
              <span className="mini-box-label">Next Rank</span>
              <span className="mini-box-val">
                Lv.{nextRank ? nextRank.level : RANK_TIERS.length}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DAILY QUEST & WEEKLY BOSS QUEST */}
      <section className="quests-two-col">
        <div
          className={`quest-card ${todayQuest.completed ? 'quest-cleared' : ''}`}
        >
          <div className="quest-top">
            <span className="quest-tag tag-daily">
              <Target size={12} /> TODAY’S QUEST ·{' '}
              {todayQuest.weekdayName.toUpperCase()}
            </span>
            <span className="quest-xp-reward">+{todayQuest.xpReward} XP</span>
          </div>
          <h3 className="quest-title">
            Week {todayQuest.week}: {todayQuest.title}
          </h3>
          <p className="quest-desc">
            Verify all {todayQuest.totalRequired} required items scheduled for
            today to extend your streak and claim your Daily Quest bonus.
          </p>

          <div className="quest-progress-row">
            <div className="quest-bar-track">
              <div
                className="quest-bar-fill"
                style={{
                  width: `${
                    todayQuest.totalRequired > 0
                      ? Math.round(
                          (todayQuest.verifiedRequired /
                            todayQuest.totalRequired) *
                            100
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
            <span className="quest-fraction">
              {todayQuest.verifiedRequired}/{todayQuest.totalRequired}
            </span>
          </div>

          <button
            type="button"
            className={`quest-action-btn ${
              todayQuest.completed ? 'btn-claimed' : ''
            }`}
            onClick={onJumpToToday}
          >
            {todayQuest.completed ? (
              <>
                <CheckCircle2 size={16} />
                <span>Quest Completed & XP Claimed!</span>
              </>
            ) : (
              <>
                <Zap size={16} />
                <span>Complete Today’s Workout →</span>
              </>
            )}
          </button>
        </div>

        <div
          className={`quest-card ${
            weeklyBossQuest.completed ? 'quest-cleared' : ''
          }`}
        >
          <div className="quest-top">
            <span className="quest-tag tag-boss">
              <Crown size={12} /> WEEK {weeklyBossQuest.week} BOSS LIFT
            </span>
            <span className="quest-xp-reward">
              +{weeklyBossQuest.xpReward} XP
            </span>
          </div>
          <h3 className="quest-title">{weeklyBossQuest.liftName}</h3>
          <p className="quest-desc">
            Lock in <strong>{weeklyBossQuest.prescription}</strong> across all
            working sets to pass Auto-Progression (+5 lbs unlock).
          </p>

          <div className="quest-progress-row">
            <div className="quest-bar-track">
              <div
                className="quest-bar-fill fill-boss"
                style={{
                  width: `${
                    weeklyBossQuest.totalSets > 0
                      ? Math.round(
                          (weeklyBossQuest.completedSets /
                            weeklyBossQuest.totalSets) *
                            100
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
            <span className="quest-fraction">
              {weeklyBossQuest.completedSets}/{weeklyBossQuest.totalSets} sets
            </span>
          </div>

          <button
            type="button"
            className={`quest-action-btn ${
              weeklyBossQuest.completed ? 'btn-claimed' : ''
            }`}
            onClick={() =>
              onJumpToSession(
                weeklyBossQuest.week,
                weeklyBossQuest.week === 8 ? 5 : 1
              )
            }
          >
            {weeklyBossQuest.completed ? (
              <>
                <CheckCircle2 size={16} />
                <span>Boss Defeated · +5 lbs Unlocked!</span>
              </>
            ) : (
              <>
                <Dumbbell size={16} />
                <span>Challenge Week {weeklyBossQuest.week} Bench →</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* 3. 8-WEEK "ROAD TO 275 LBS" CAMPAIGN TRAIL */}
      <section className="panel-card">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Road to 275 lbs · 8-Stage Campaign</h2>
            <p className="panel-subtitle">
              Defeat each weekly primary bench milestone to unlock the 275 lbs
              Peak Max stage (tap any stage to open).
            </p>
          </div>
        </div>

        <div className="campaign-trail">
          {progressionAudit.map((stage) => {
            const isFinalBoss = stage.week === 8;
            return (
              <button
                key={stage.week}
                type="button"
                className={`campaign-node ${
                  stage.allSetsVerified ? 'node-cleared' : ''
                } ${isFinalBoss ? 'node-final-boss' : ''}`}
                onClick={() =>
                  onJumpToSession(stage.week, stage.week === 8 ? 5 : 1)
                }
              >
                <div className="node-top">
                  <span className="node-wk">STAGE {stage.week}</span>
                  {stage.allSetsVerified ? (
                    <CheckCircle2 size={15} className="icon-emerald" />
                  ) : isFinalBoss ? (
                    <Crown size={15} className="icon-amber" />
                  ) : (
                    <span className="node-sets">
                      {stage.completedSets}/{stage.prescribedSets}
                    </span>
                  )}
                </div>
                <div className="node-weight">
                  {stage.prescribedWeightLbs} <span>lbs</span>
                </div>
                <div className="node-scheme">
                  {stage.prescribedSets} × {stage.prescribedReps} ·{' '}
                  {stage.phaseName}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. 56-DAY GITHUB-STYLE CONSISTENCY HEATMAP */}
      <section className="panel-card">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Consistency Habit Matrix</h2>
            <p className="panel-subtitle">
              Visual conditioned reinforcer — light up every square emerald by
              verifying your daily workouts & recovery days.
            </p>
          </div>
          <div className="heatmap-legend">
            <span>0%</span>
            <span className="hm-swatch lv-0" />
            <span className="hm-swatch lv-1" />
            <span className="hm-swatch lv-2" />
            <span className="hm-swatch lv-3" />
            <span>100%</span>
          </div>
        </div>

        <div className="heatmap-matrix">
          {Object.entries(weeksMap).map(([wkStr, cells]) => {
            const wk = Number(wkStr);
            return (
              <div key={wk} className="heatmap-week-row">
                <div className="heatmap-week-label">Week {wk}</div>
                <div
                  className="heatmap-days-row"
                  style={{
                    gridTemplateColumns: `repeat(${cells.length}, minmax(0, 1fr))`,
                  }}
                >
                  {cells.map((cell) => {
                    const level = cell.isComplete
                      ? 3
                      : cell.completionRatio >= 0.5
                      ? 2
                      : cell.completionRatio > 0
                      ? 1
                      : 0;

                    return (
                      <button
                        key={`${cell.week}_${cell.dayNumber}`}
                        type="button"
                        className={`heatmap-cell lv-${level} ${
                          cell.isToday ? 'cell-today' : ''
                        }`}
                        onClick={() =>
                          onJumpToSession(cell.week, cell.dayNumber)
                        }
                        title={`Week ${cell.week} · ${cell.weekdayShort} (${cell.shortDate}): ${cell.title}`}
                      >
                        <span className="hm-cell-day">
                          {cell.weekdayShort} · {cell.shortDate}
                        </span>
                        <span className="hm-cell-title">{cell.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. 12-TROPHY ACHIEVEMENT VAULT */}
      <section className="panel-card">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              Trophy & Milestone Vault ({unlockedAchievementsCount}/
              {achievements.length} Unlocked)
            </h2>
            <p className="panel-subtitle">
              Each unlocked achievement awards permanent bonus XP toward Rank
              10: 275 Club Sovereign.
            </p>
          </div>
        </div>

        <div className="badges-vault-grid">
          {achievements.map((badge) => {
            const pct =
              badge.progressTarget > 0
                ? Math.min(
                    100,
                    Math.round(
                      (badge.progressCurrent / badge.progressTarget) * 100
                    )
                  )
                : 0;

            return (
              <div
                key={badge.id}
                className={`trophy-card ${
                  badge.unlocked ? 'trophy-unlocked' : 'trophy-locked'
                }`}
              >
                <div className="trophy-top">
                  <div className="trophy-icon-box">
                    {renderBadgeIcon(badge.iconKey)}
                  </div>
                  <span className="trophy-xp-tag">
                    {badge.unlocked ? (
                      <>
                        <CheckCircle2 size={12} /> +{badge.xpBonus} XP
                      </>
                    ) : (
                      <>
                        <Lock size={11} /> +{badge.xpBonus} XP
                      </>
                    )}
                  </span>
                </div>

                <h3 className="trophy-title">{badge.title}</h3>
                <p className="trophy-desc">{badge.description}</p>

                <div className="trophy-progress-wrap">
                  <div className="trophy-progress-bar">
                    <div
                      className="trophy-progress-fill"
                      style={{ width: `${badge.unlocked ? 100 : pct}%` }}
                    />
                  </div>
                  <span className="trophy-progress-label">
                    {badge.unlocked ? 'Unlocked ✓' : badge.progressLabel}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
