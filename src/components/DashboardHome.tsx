import React from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Crown,
  Dumbbell,
  Flame,
  HeartPulse,
  Play,
  Shield,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { getPhaseForWeek } from '../data/programData';
import { PROTOCOL_OPTIONS } from '../data/protocolsLibrary';
import {
  DayWorkout,
  ExerciseVerification,
  ProtocolId,
  ProtocolTrack,
  SplitVariant,
  WeeklyProgressionResult,
} from '../types/workout';
import { getDayCalendarLabel, TodayProgramContext } from '../utils/calendar';
import { AchievementBadge, GamificationSummary } from '../utils/gamification';
import { NutritionAdherenceSummary } from '../utils/nutritionMetrics';
import { ProgressVisual } from './ProgressVisual';

interface DashboardHomeProps {
  protocolId: ProtocolId;
  protocolTrack: ProtocolTrack;
  splitVariant: SplitVariant;
  selectedWeek: number;
  weekDays: DayWorkout[];
  currentDay: DayWorkout;
  exercisesState: Record<string, ExerciseVerification>;
  currentDayProgress: {
    totalRequired: number;
    verifiedRequired: number;
    completedSets: number;
    totalSets: number;
    isDayComplete: boolean;
    percent: number;
  };
  todayContext: TodayProgramContext;
  gamification: GamificationSummary;
  nutritionAdherence: NutritionAdherenceSummary;
  progressionAudit: WeeklyProgressionResult[];
  getDayProgress: (day: DayWorkout) => {
    totalRequired: number;
    verifiedRequired: number;
    isDayComplete: boolean;
  };
  onSelectProtocol: (protocolId: ProtocolId) => void;
  onSelectTrack: (track: ProtocolTrack) => void;
  onSelectSplit: (split: SplitVariant) => void;
  onSelectWeek: (week: number) => void;
  onSelectDay: (dayNumber: number) => void;
  onJumpToToday: () => void;
  onStartWorkout: () => void;
  onOpenCalories: () => void;
}

function renderSmallBadgeIcon(key: AchievementBadge['iconKey']) {
  switch (key) {
    case 'zap':
      return <Zap size={15} />;
    case 'flame':
      return <Flame size={15} />;
    case 'shield':
      return <Shield size={15} />;
    case 'trophy':
      return <Trophy size={15} />;
    case 'target':
      return <Target size={15} />;
    case 'heart':
      return <HeartPulse size={15} />;
    case 'crown':
      return <Crown size={15} />;
    case 'dumbbell':
      return <Dumbbell size={15} />;
    case 'calendar':
      return <Calendar size={15} />;
    case 'trending':
      return <TrendingUp size={15} />;
    case 'award':
      return <Award size={15} />;
    case 'star':
      return <Star size={15} />;
  }
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({
  protocolId,
  protocolTrack,
  splitVariant,
  selectedWeek,
  weekDays,
  currentDay,
  exercisesState,
  currentDayProgress,
  todayContext,
  gamification,
  nutritionAdherence,
  progressionAudit,
  getDayProgress,
  onSelectProtocol,
  onSelectTrack,
  onSelectSplit,
  onSelectWeek,
  onSelectDay,
  onJumpToToday,
  onStartWorkout,
  onOpenCalories,
}) => {
  const isBenchProtocol = protocolId === 'bench_275';
  const activeProtocolMeta =
    PROTOCOL_OPTIONS.find((p) => p.id === protocolId) ?? PROTOCOL_OPTIONS[0];
  const effectiveSplit: SplitVariant = isBenchProtocol
    ? splitVariant
    : 'PPL_UL_5DAY';
  const displayWeekForCal = isBenchProtocol
    ? currentDay.week_number
    : todayContext.activeWeek;

  const phase = getPhaseForWeek(selectedWeek);
  const currentCal = getDayCalendarLabel(
    todayContext.programStartMondayIso,
    displayWeekForCal,
    currentDay.day_number,
    effectiveSplit
  );
  const isTodaySelected = currentCal.isoDate === todayContext.todayIso;

  const programCompletionPct = Math.round(
    (gamification.completedDaysCount / Math.max(1, gamification.totalProgramDays)) * 100
  );

  // Progress Ring SVG (Objective Program Adherence)
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference - (programCompletionPct / 100) * circumference;

  // Group heatmap cells into 8 rows
  const weeksHeatmap: Record<number, typeof gamification.heatmapCells> = {};
  for (const cell of gamification.heatmapCells) {
    if (!weeksHeatmap[cell.week]) weeksHeatmap[cell.week] = [];
    weeksHeatmap[cell.week].push(cell);
  }

  const calPctToday = Math.min(
    100,
    Math.round(
      (nutritionAdherence.today.foodCalories /
        Math.max(1, nutritionAdherence.today.effectiveGoal)) *
        100
    )
  );

  return (
    <div className="dashboard-clean">
      {/* 1. OBJECTIVE CONSISTENCY & STREAK DASHBOARD */}
      <section className="dash-card hero-progress-card">
        <div className="hero-progress-top">
          <div className="xp-ring-box">
            <svg width="114" height="114" viewBox="0 0 114 114">
              <circle
                cx="57"
                cy="57"
                r={radius}
                className="ring-track"
                strokeWidth="9"
                fill="none"
              />
              <circle
                cx="57"
                cy="57"
                r={radius}
                className="ring-fill"
                strokeWidth="9"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                transform="rotate(-90 57 57)"
              />
            </svg>
            <div className="ring-inner-text">
              <span className="ring-lv">{programCompletionPct}%</span>
              <span className="ring-pct">
                {gamification.completedDaysCount}/{gamification.totalProgramDays}d
              </span>
            </div>
          </div>

          <div className="hero-progress-meta">
            <span className="eyebrow-red">CONSISTENCY &amp; STREAKS</span>
            <h2 className="rank-headline">
              {gamification.verifiedSetsCount.toLocaleString()} Sets ·{' '}
              {gamification.totalTonnageLbs.toLocaleString()} lbs
            </h2>

            <div className="obj-today-cal-row" onClick={onOpenCalories} role="button" tabIndex={0}>
              <div className="obj-cal-head">
                <span>Today&apos;s Calories</span>
                <strong>
                  {nutritionAdherence.today.foodCalories.toLocaleString()} /{' '}
                  {nutritionAdherence.today.effectiveGoal.toLocaleString()} kcal
                </strong>
              </div>
              <div className="clean-xp-bar">
                <div
                  className={`clean-xp-fill ${
                    nutritionAdherence.today.logged &&
                    !nutritionAdherence.today.withinGoal
                      ? 'over'
                      : ''
                  }`}
                  style={{ width: `${calPctToday}%` }}
                />
              </div>
              <div className="obj-cal-sub">
                <span>
                  P {nutritionAdherence.today.protein}/
                  {nutritionAdherence.today.targetProteinG}g · C{' '}
                  {nutritionAdherence.today.carbs}/
                  {nutritionAdherence.today.targetCarbsG}g · F{' '}
                  {nutritionAdherence.today.fat}/
                  {nutritionAdherence.today.targetFatG}g
                </span>
                <span
                  className={`obj-cal-badge ${
                    !nutritionAdherence.today.logged
                      ? 'neutral'
                      : nutritionAdherence.today.withinGoal
                      ? 'pass'
                      : 'over'
                  }`}
                >
                  {!nutritionAdherence.today.logged
                    ? 'Not Logged'
                    : nutritionAdherence.today.withinGoal
                    ? 'Within Goal'
                    : `Over ${Math.abs(nutritionAdherence.today.remainingCalories)}`}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-stat-strip">
          <div className="hero-stat-box">
            <Dumbbell size={16} className="text-red" />
            <div>
              <div className="stat-num">{gamification.currentStreakDays}d</div>
              <div className="stat-lbl">
                Workout Streak (Best {gamification.bestStreakDays}d)
              </div>
            </div>
          </div>
          <div className="hero-stat-box">
            <CheckCircle2 size={16} className="text-white" />
            <div>
              <div className="stat-num">{nutritionAdherence.loggingStreakDays}d</div>
              <div className="stat-lbl">
                Logging Streak (Best {nutritionAdherence.bestLoggingStreakDays}d)
              </div>
            </div>
          </div>
          <div className="hero-stat-box" onClick={onOpenCalories} style={{ cursor: 'pointer' }}>
            <Flame size={16} className="text-red" />
            <div>
              <div className="stat-num">
                {nutritionAdherence.calorieGoalStreakDays}d
              </div>
              <div className="stat-lbl">
                Calorie Goal Streak (Best{' '}
                {nutritionAdherence.bestCalorieGoalStreakDays}d)
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1B. DUAL-VIEW PROGRESS VISUAL (Cumulative Curve & Daily + 70th Pct Goal) */}
      <ProgressVisual
        protocolId={protocolId}
        protocolTrack={protocolTrack}
        splitVariant={splitVariant}
        exercisesState={exercisesState}
        todayContext={todayContext}
        selectedWeek={selectedWeek}
      />

      {/* 2. START WORKOUT BANNER (Directly Under Progress Dashboard & Above Current Split) */}
      <section className="dash-card today-workout-callout start-workout-banner">
        <div className="callout-info">
          <div className="callout-day-line">
            <span>
              {isBenchProtocol
                ? `WEEK ${selectedWeek} · `
                : `${activeProtocolMeta.shortName.toUpperCase()} · `}
              {currentCal.weekdayName.toUpperCase()} · {currentCal.shortDate}
            </span>
            {isTodaySelected && <span className="live-today-tag">TODAY</span>}
          </div>
          <h3 className="callout-workout-title">{currentDay.title}</h3>
          <div className="callout-meta">
            {currentDayProgress.verifiedRequired}/
            {currentDayProgress.totalRequired} exercises ·{' '}
            {currentDayProgress.completedSets}/{currentDayProgress.totalSets}{' '}
            sets done
          </div>
        </div>

        <button
          type="button"
          className="primary-workout-cta"
          onClick={onStartWorkout}
        >
          <Play size={18} fill="currentColor" />
          <span>
            {currentDayProgress.isDayComplete
              ? 'REVIEW WORKOUT'
              : currentDayProgress.completedSets > 0
              ? 'CONTINUE WORKOUT'
              : 'START WORKOUT'}
          </span>
        </button>
      </section>

      {/* 3. WORKOUT PROTOCOL · SPLIT / TRACK · WEEK & DAY SELECTOR */}
      <section className="dash-card plan-focus-card">
        {/* Protocol Library Switcher */}
        <div className="plan-row-between">
          <span className="section-micro-label">WORKOUT PROTOCOL</span>
          <span className="section-micro-value">
            {activeProtocolMeta.durationBadge}
          </span>
        </div>

        <div className="protocol-pills-grid">
          {PROTOCOL_OPTIONS.map((proto) => (
            <button
              key={proto.id}
              type="button"
              className={`protocol-pill ${
                protocolId === proto.id ? 'active' : ''
              }`}
              onClick={() => onSelectProtocol(proto.id)}
            >
              <span className="proto-pill-name">{proto.shortName}</span>
              <span className="proto-pill-dur">{proto.durationBadge}</span>
            </button>
          ))}
        </div>

        {isBenchProtocol ? (
          <>
            {/* Split Switcher */}
            <div className="plan-row-between" style={{ marginTop: 6 }}>
              <span className="section-micro-label">CURRENT SPLIT</span>
              {!isTodaySelected && (
                <button
                  type="button"
                  className="today-reset-link"
                  onClick={onJumpToToday}
                >
                  Jump to Today ({todayContext.weekdayShort})
                </button>
              )}
            </div>

            <div className="split-pills-row">
              {(
                [
                  { id: 'PPL_UL_5DAY', label: '5-Day PPL-UL' },
                  { id: 'BENCH_2DAY', label: '2-Day Bench' },
                  { id: 'UL_UL_4DAY', label: '4-Day Upper/Lower' },
                ] as Array<{ id: SplitVariant; label: string }>
              ).map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  className={`clean-pill ${
                    splitVariant === sp.id ? 'active' : ''
                  }`}
                  onClick={() => onSelectSplit(sp.id)}
                >
                  {sp.label}
                </button>
              ))}
            </div>

            {/* Week & Phase Selector */}
            <div className="plan-row-between" style={{ marginTop: 6 }}>
              <span className="section-micro-label">
                PHASE {phase.number}: {phase.short_name.toUpperCase()}
              </span>
              <span className="section-micro-value">
                WEEK {selectedWeek} OF 8
              </span>
            </div>

            <div className="week-chips-strip">
              {Array.from({ length: 8 }, (_, idx) => {
                const w = idx + 1;
                const isCur = w === selectedWeek;
                const isCalWk = w === todayContext.activeWeek;
                return (
                  <button
                    key={w}
                    type="button"
                    className={`wk-chip ${isCur ? 'active' : ''} ${
                      isCalWk ? 'is-cal-wk' : ''
                    }`}
                    onClick={() => onSelectWeek(w)}
                  >
                    W{w}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            {/* Track A / Track B Switcher for Library Protocols */}
            <div className="plan-row-between" style={{ marginTop: 6 }}>
              <span className="section-micro-label">TRAINING TRACK</span>
              {!isTodaySelected && (
                <button
                  type="button"
                  className="today-reset-link"
                  onClick={onJumpToToday}
                >
                  Jump to Today ({todayContext.weekdayShort})
                </button>
              )}
            </div>

            <div className="track-pills-row">
              <button
                type="button"
                className={`clean-pill ${
                  protocolTrack === 'strength' ? 'active' : ''
                }`}
                onClick={() => onSelectTrack('strength')}
              >
                Track A · Strength (5–8 Reps)
              </button>
              <button
                type="button"
                className={`clean-pill ${
                  protocolTrack === 'hypertrophy' ? 'active' : ''
                }`}
                onClick={() => onSelectTrack('hypertrophy')}
              >
                Track B · Hypertrophy (8–15 Reps)
              </button>
            </div>
          </>
        )}

        {/* Day Selector Pills */}
        <div className="day-chips-strip">
          {weekDays.map((d) => {
            const cal = getDayCalendarLabel(
              todayContext.programStartMondayIso,
              displayWeekForCal,
              d.day_number,
              effectiveSplit
            );
            const prog = getDayProgress(d);
            const isCur = d.day_number === currentDay.day_number;
            const isToday = cal.isoDate === todayContext.todayIso;

            return (
              <button
                key={d.session_id}
                type="button"
                className={`day-chip ${isCur ? 'active' : ''} ${
                  prog.isDayComplete ? 'done' : ''
                }`}
                onClick={() => onSelectDay(d.day_number)}
              >
                <span className="day-chip-name">{cal.weekdayShort}</span>
                <span className="day-chip-num">
                  {cal.shortDate.split(' ')[1]}
                </span>
                {isToday && <span className="today-dot" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. ROAD TO 275 LBS & CONSISTENCY MATRIX */}
      <div className={isBenchProtocol ? 'dash-two-col' : ''}>
        {isBenchProtocol && (
          <section className="dash-card">
            <div className="plan-row-between">
              <span className="section-micro-label">BENCH ROAD TO 275 LBS</span>
              <span className="section-micro-value">
                {gamification.passedProgressionWeeks}/8 STAGES
              </span>
            </div>
            <div className="stages-mini-grid">
              {progressionAudit.map((st) => (
                <button
                  key={st.week}
                  type="button"
                  className={`stage-tile ${st.allSetsVerified ? 'cleared' : ''} ${
                    st.week === selectedWeek ? 'selected' : ''
                  }`}
                  onClick={() => {
                    onSelectWeek(st.week);
                    onSelectDay(
                      st.week === 8 && splitVariant === 'PPL_UL_5DAY' ? 5 : 1
                    );
                  }}
                >
                  <span className="stage-wk">W{st.week}</span>
                  <span className="stage-lbs">{st.prescribedWeightLbs}</span>
                  <span className="stage-reps">
                    {st.prescribedSets}×{st.prescribedReps}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="dash-card">
          <div className="plan-row-between">
            <span className="section-micro-label">
              {isBenchProtocol ? '8-WEEK HABIT GRID' : 'WEEKLY HABIT GRID'}
            </span>
            <span className="section-micro-value">
              {gamification.completedDaysCount} CLEARED
            </span>
          </div>
          <div className="clean-habit-grid">
            {Object.entries(weeksHeatmap).map(([wk, cells]) => (
              <div key={wk} className="habit-row">
                <span className="habit-wk-lbl">W{wk}</span>
                <div className="habit-squares">
                  {cells.map((c) => {
                    const lv = c.isComplete
                      ? 3
                      : c.completionRatio >= 0.5
                      ? 2
                      : c.completionRatio > 0
                      ? 1
                      : 0;
                    return (
                      <button
                        key={`${c.week}_${c.dayNumber}`}
                        type="button"
                        className={`habit-sq sq-lv-${lv} ${
                          c.isToday ? 'sq-today' : ''
                        }`}
                        title={`W${c.week} ${c.weekdayShort}: ${c.title}`}
                        onClick={() => {
                          onSelectWeek(c.week);
                          onSelectDay(c.dayNumber);
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 4. 14-DAY CALORIE & LOGGING ADHERENCE */}
      <section className="dash-card">
        <div className="plan-row-between">
          <span className="section-micro-label">14-DAY CALORIE &amp; LOGGING ADHERENCE</span>
          <span className="section-micro-value">
            {nutritionAdherence.totalDaysWithinGoal} WITHIN GOAL ·{' '}
            {nutritionAdherence.totalDaysLogged} LOGGED
          </span>
        </div>
        <div className="cal-14day-strip">
          {nutritionAdherence.last14Days.map((d) => {
            const statusCls = !d.logged
              ? 'unlogged'
              : d.withinGoal
              ? 'within'
              : 'over';
            return (
              <button
                key={d.dateIso}
                type="button"
                className={`cal-14day-cell ${statusCls}`}
                onClick={onOpenCalories}
                title={`${d.label}: ${
                  d.logged
                    ? `${d.foodCalories} / ${d.effectiveGoal} kcal`
                    : 'Not logged'
                }`}
              >
                <span className="cal-14day-dot" />
                <span className="cal-14day-lbl">{d.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. OBJECTIVE MILESTONES */}
      <section className="dash-card">
        <div className="plan-row-between">
          <span className="section-micro-label">OBJECTIVE MILESTONES</span>
          <span className="section-micro-value">
            {gamification.unlockedAchievementsCount}/
            {gamification.achievements.length} HIT
          </span>
        </div>
        <div className="compact-trophies-grid">
          {gamification.achievements.map((b) => (
            <div
              key={b.id}
              className={`compact-trophy ${b.unlocked ? 'unlocked' : ''}`}
              title={`${b.title}: ${b.description}`}
            >
              <div className="ct-icon">{renderSmallBadgeIcon(b.iconKey)}</div>
              <div className="ct-meta">
                <div className="ct-title">{b.title}</div>
                <div className="ct-sub">
                  {b.unlocked ? 'Achieved ✓' : b.progressLabel}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
