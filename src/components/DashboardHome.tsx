import React from 'react';
import {
  Award,
  Calendar,
  Camera,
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
import { NutritionStoreState } from '../types/nutrition';
import {
  DayWorkout,
  ExerciseVerification,
  ProtocolId,
  ProtocolTrack,
  SplitVariant,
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
  currentDay: DayWorkout;
  exercisesState: Record<string, ExerciseVerification>;
  nutritionState: NutritionStoreState;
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
  onSelectWeek: (week: number) => void;
  onSelectDay: (dayNumber: number) => void;
  onStartWorkout: () => void;
  onOpenCalories: () => void;
  onOpenCheckIns: () => void;
}

const SPLIT_LABELS: Record<SplitVariant, string> = {
  PPL_UL_5DAY: '5-Day PPL-UL',
  BENCH_2DAY: '2-Day Bench',
  UL_UL_4DAY: '4-Day Upper/Lower',
};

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
  currentDay,
  exercisesState,
  nutritionState,
  currentDayProgress,
  todayContext,
  gamification,
  nutritionAdherence,
  onSelectWeek,
  onSelectDay,
  onStartWorkout,
  onOpenCalories,
  onOpenCheckIns,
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

  // Group heatmap cells into 8 rows
  const weeksHeatmap: Record<number, typeof gamification.heatmapCells> = {};
  for (const cell of gamification.heatmapCells) {
    if (!weeksHeatmap[cell.week]) weeksHeatmap[cell.week] = [];
    weeksHeatmap[cell.week].push(cell);
  }

  const splitText = isBenchProtocol
    ? SPLIT_LABELS[splitVariant]
    : activeProtocolMeta.shortName;
  const phaseText = isBenchProtocol
    ? `Phase ${phase.number}: ${phase.short_name} · Wk ${selectedWeek}`
    : protocolTrack === 'strength'
    ? 'Track A · Strength'
    : 'Track B · Hypertrophy';

  return (
    <div className="dashboard-clean">
      {/* 0. QUICK TOP BANNER: CURRENT SPLIT · PHASE · CURRENT DATE */}
      <section className="dash-card overview-quick-banner">
        <div className="oqb-chips">
          <span className="oqb-pill red">{splitText}</span>
          <span className="oqb-pill">{phaseText}</span>
        </div>
        <div className="oqb-date">
          <Calendar size={13} />
          <span>{todayContext.formattedFullDate}</span>
        </div>
      </section>

      {/* 1. START WORKOUT BANNER (Right after Current Split banner) */}
      <section
        className={`dash-card today-workout-callout start-workout-banner ${
          currentDayProgress.isDayComplete ? 'is-complete' : ''
        }`}
      >
        <div className="callout-info">
          <div className="callout-day-line">
            <span>
              {isBenchProtocol
                ? `WEEK ${selectedWeek} · `
                : `${activeProtocolMeta.shortName.toUpperCase()} · `}
              {currentCal.weekdayName.toUpperCase()} · {currentCal.shortDate}
            </span>
            {isTodaySelected && <span className="live-today-tag">TODAY</span>}
            {currentDayProgress.isDayComplete && (
              <span className="live-done-tag">LOGGED ✓</span>
            )}
          </div>
          <h3 className="callout-workout-title">{currentDay.title}</h3>
          <div className="callout-meta">
            {currentDayProgress.isDayComplete
              ? `All ${currentDayProgress.verifiedRequired} exercises & ${currentDayProgress.completedSets} sets logged!`
              : `${currentDayProgress.verifiedRequired}/${currentDayProgress.totalRequired} exercises · ${currentDayProgress.completedSets}/${currentDayProgress.totalSets} sets done`}
          </div>
        </div>

        <button
          type="button"
          className={`primary-workout-cta ${
            currentDayProgress.isDayComplete ? 'done' : ''
          }`}
          onClick={onStartWorkout}
        >
          <Play size={18} fill="currentColor" />
          <span>
            {currentDayProgress.isDayComplete
              ? 'WORKOUT COMPLETE ✓'
              : currentDayProgress.completedSets > 0
              ? 'CONTINUE WORKOUT'
              : 'START WORKOUT'}
          </span>
        </button>
      </section>

      {/* 2. STACKED PROGRESS GRAPHS + STREAKS */}
      <ProgressVisual
        protocolId={protocolId}
        protocolTrack={protocolTrack}
        splitVariant={splitVariant}
        exercisesState={exercisesState}
        nutritionState={nutritionState}
        todayContext={todayContext}
        selectedWeek={selectedWeek}
        gamification={gamification}
        nutritionAdherence={nutritionAdherence}
        onOpenCalories={onOpenCalories}
      />

      {/* 3. WORKOUT GRID */}
      <section className="dash-card">
        <div className="plan-row-between">
          <span className="section-micro-label">
            {isBenchProtocol ? '8-WEEK WORKOUT GRID' : 'WEEKLY WORKOUT GRID'}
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

      {/* 4. LAST 14 DAYS · CALORIES & LOGGING */}
      <section className="dash-card">
        <div className="plan-row-between">
          <span className="section-micro-label">LAST 14 DAYS · CALORIES &amp; LOGGING</span>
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

      {/* 5. WEEKLY CHECK-INS (PROGRESS PHOTOS & VIDEOS) */}
      <section
        className="dash-card checkin-banner-card"
        onClick={onOpenCheckIns}
        role="button"
        tabIndex={0}
      >
        <div className="checkin-banner-left">
          <div className="checkin-banner-icon">
            <Camera size={18} />
          </div>
          <div>
            <strong>Weekly Progress Check-Ins</strong>
            <span>Add photos &amp; videos · Side-by-side week comparison</span>
          </div>
        </div>
        <span className="btn-primary-sm">Open Check-Ins</span>
      </section>

      {/* 6. MILESTONES */}
      <section className="dash-card">
        <div className="plan-row-between">
          <span className="section-micro-label">MILESTONES</span>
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
