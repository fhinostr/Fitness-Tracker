import React from 'react';
import {
  Award,
  Calendar,
  Camera,
  Crown,
  Dumbbell,
  Flame,
  HeartPulse,
  Shield,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { NutritionStoreState } from '../types/nutrition';
import {
  ExerciseVerification,
  ProtocolId,
  ProtocolTrack,
  SplitVariant,
} from '../types/workout';
import { TodayProgramContext } from '../utils/calendar';
import { AchievementBadge, GamificationSummary } from '../utils/gamification';
import { NutritionAdherenceSummary } from '../utils/nutritionMetrics';
import { ProgressVisual } from './ProgressVisual';

interface ProgressTabProps {
  protocolId: ProtocolId;
  protocolTrack: ProtocolTrack;
  splitVariant: SplitVariant;
  selectedWeek: number;
  exercisesState: Record<string, ExerciseVerification>;
  nutritionState: NutritionStoreState;
  todayContext: TodayProgramContext;
  gamification: GamificationSummary;
  nutritionAdherence: NutritionAdherenceSummary;
  onSelectWeek: (week: number) => void;
  onSelectDay: (dayNumber: number) => void;
  onOpenWorkout: () => void;
  onOpenCalories: () => void;
  onOpenCheckIns: () => void;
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

export const ProgressTab: React.FC<ProgressTabProps> = ({
  protocolId,
  protocolTrack,
  splitVariant,
  selectedWeek,
  exercisesState,
  nutritionState,
  todayContext,
  gamification,
  nutritionAdherence,
  onSelectWeek,
  onSelectDay,
  onOpenWorkout,
  onOpenCalories,
  onOpenCheckIns,
}) => {
  const isBenchProtocol = protocolId === 'bench_275';

  const weeksHeatmap: Record<number, typeof gamification.heatmapCells> = {};
  for (const cell of gamification.heatmapCells) {
    if (!weeksHeatmap[cell.week]) weeksHeatmap[cell.week] = [];
    weeksHeatmap[cell.week].push(cell);
  }

  return (
    <div className="dashboard-clean">
      {/* Bold Hero Banner */}
      <section className="dash-card tab-hero-banner">
        <div className="thb-top-row">
          <div className="oqb-chips">
            <span className="oqb-pill red">PROGRESS &amp; STATS</span>
            <span className="oqb-pill">
              {gamification.completedDaysCount}/{gamification.totalProgramDays} Days
            </span>
          </div>
          <span className="oqb-date">
            {gamification.verifiedSetsCount} sets · {gamification.verifiedRepsCount} reps
          </span>
        </div>
        <div className="thb-main-row">
          <div>
            <h2 className="thb-headline">YOUR PROGRESS</h2>
            <p className="thb-sub">
              Workouts hit, calorie goal consistency, check-ins &amp; milestones
            </p>
          </div>
        </div>
      </section>

      {/* Full Graphs & Specific Data Feedback */}
      <ProgressVisual
        mode="full"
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

      {/* Workout Grid */}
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
                        onOpenWorkout();
                      }}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Last 14 Days · Calories & Logging */}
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

      {/* Weekly Check-Ins */}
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

      {/* Milestones */}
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
