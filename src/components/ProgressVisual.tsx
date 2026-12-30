import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart2,
  CheckCircle2,
  Dumbbell,
  Flame,
  TrendingUp,
} from 'lucide-react';
import { NutritionStoreState } from '../types/nutrition';
import {
  ExerciseVerification,
  ProtocolId,
  ProtocolTrack,
  SplitVariant,
} from '../types/workout';
import { TodayProgramContext } from '../utils/calendar';
import { GamificationSummary } from '../utils/gamification';
import { NutritionAdherenceSummary } from '../utils/nutritionMetrics';
import {
  buildProgressSeries,
  ProgressMetric,
  ProgressSeriesResult,
  ProgressTimeframe,
} from '../utils/progressSeries';

interface ProgressVisualProps {
  mode?: 'summary' | 'full';
  protocolId: ProtocolId;
  protocolTrack: ProtocolTrack;
  splitVariant: SplitVariant;
  exercisesState: Record<string, ExerciseVerification>;
  nutritionState: NutritionStoreState;
  todayContext: TodayProgramContext;
  selectedWeek: number;
  gamification: GamificationSummary;
  nutritionAdherence: NutritionAdherenceSummary;
  onOpenCalories: () => void;
  onShowProgress?: () => void;
}

interface CumulativeChartBlockProps {
  metric: ProgressMetric;
  title: string;
  timeframe: ProgressTimeframe;
  series: ProgressSeriesResult;
  pulseActive: boolean;
  onHeaderClick?: () => void;
}

const CumulativeChartBlock: React.FC<CumulativeChartBlockProps> = ({
  metric,
  title,
  timeframe,
  series,
  pulseActive,
  onHeaderClick,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const { points, goalTarget, calloutText } = series;

  useEffect(() => {
    setHoveredIdx(null);
  }, [timeframe]);

  const width = 620;
  const height = 215;
  const padL = 26;
  const padR = 26;
  const padT = 22;
  const padB = 28;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxY = useMemo(() => {
    return (
      Math.max(4, goalTarget, ...points.map((p) => p.cumulativeValue)) * 1.16
    );
  }, [goalTarget, points]);

  const getX = (idx: number) => {
    if (points.length <= 1) return padL + innerW / 2;
    return padL + (idx / (points.length - 1)) * innerW;
  };

  const getY = (val: number) => {
    const clamped = Math.max(0, val);
    return padT + innerH - (clamped / Math.max(1, maxY)) * innerH;
  };

  const primaryPath = useMemo(() => {
    if (points.length === 0) return '';
    return points
      .map(
        (p, i) =>
          `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.cumulativeValue).toFixed(1)}`
      )
      .join(' ');
  }, [points, maxY]);

  const cumulativeAreaPath = useMemo(() => {
    if (points.length === 0) return '';
    const baseLine = (padT + innerH).toFixed(1);
    const firstX = getX(0).toFixed(1);
    const lastX = getX(points.length - 1).toFixed(1);
    return `${primaryPath} L ${lastX} ${baseLine} L ${firstX} ${baseLine} Z`;
  }, [points.length, primaryPath, innerH]);

  const goalY = getY(goalTarget);
  const gradId = `pvAreaGrad_${metric}`;

  const activeIdx =
    hoveredIdx !== null && hoveredIdx < points.length
      ? hoveredIdx
      : points.length - 1;
  const activePoint = points[activeIdx];

  const latestVal = points[points.length - 1]?.cumulativeValue ?? 0;
  const progressRatio = goalTarget > 0 ? latestVal / goalTarget : 1;
  const reinforcerTier: 'hit' | 'near' | 'start' =
    progressRatio >= 1 ? 'hit' : progressRatio >= 0.55 ? 'near' : 'start';
  const tierColor =
    reinforcerTier === 'hit'
      ? '#4ade80'
      : reinforcerTier === 'near'
      ? '#fbbf24'
      : '#ef233c';
  const tierBadgeText =
    reinforcerTier === 'hit'
      ? 'ON TARGET ✓'
      : reinforcerTier === 'near'
      ? 'NEAR TARGET ⚡'
      : 'BUILD MOMENTUM';
  const progressPct = Math.min(100, Math.max(4, Math.round(progressRatio * 100)));

  return (
    <div className={`pv-stacked-block tier-${reinforcerTier}`}>
      <div className="pv-block-head">
        <div
          className={`pv-graph-title-pill tier-${reinforcerTier}`}
          onClick={onHeaderClick}
          style={onHeaderClick ? { cursor: 'pointer' } : undefined}
        >
          {metric === 'workouts' ? (
            <Dumbbell size={15} />
          ) : (
            <Flame size={15} />
          )}
          <span>{title}</span>
        </div>

        {activePoint && (
          <div className="pv-readout-vals">
            <strong>
              {metric === 'workouts' ? 'Total Workouts' : 'Goal Days Hit'}:{' '}
              {activePoint.cumulativeValue}
            </strong>
            <span className="pv-goal-tag">
              {timeframe === 'week' ? 'Weekly Goal' : 'Goal'}: {goalTarget}
            </span>
          </div>
        )}
      </div>

      <div
        className={`pv-callout-line tier-${reinforcerTier} ${
          pulseActive ? 'flash' : ''
        }`}
      >
        <div className="pv-callout-top">
          <span className={`pv-tier-badge tier-${reinforcerTier}`}>
            {tierBadgeText}
          </span>
          <span className="pv-callout-msg">{calloutText}</span>
        </div>
        <div className="pv-callout-meter">
          <div
            className={`pv-callout-meter-fill tier-${reinforcerTier}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="pv-svg-wrap pv-svg-wrap-lg">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="pv-svg"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={tierColor} stopOpacity="0.42" />
              <stop offset="100%" stopColor={tierColor} stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75, 1].map((frac) => {
            const y = padT + innerH * (1 - frac);
            return (
              <line
                key={frac}
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                className="pv-grid-line"
              />
            );
          })}

          {cumulativeAreaPath && (
            <path d={cumulativeAreaPath} fill={`url(#${gradId})`} className="pv-anim" />
          )}

          {goalTarget > 0 && (
            <>
              <line
                x1={padL}
                y1={goalY}
                x2={width - padR}
                y2={goalY}
                className="pv-adaptive-goal-line pv-anim"
              />
              <text
                x={width - padR - 2}
                y={Math.max(14, goalY - 7)}
                textAnchor="end"
                className="pv-goal-label"
              >
                Goal: {goalTarget}{' '}
                {metric === 'workouts'
                  ? goalTarget === 1
                    ? 'workout'
                    : 'workouts'
                  : 'days'}
              </text>
            </>
          )}

          {primaryPath && (
            <path
              d={primaryPath}
              fill="none"
              style={{ stroke: tierColor }}
              className="pv-primary-line pv-anim"
            />
          )}

          {points.map((p, idx) => {
            const cx = getX(idx);
            const cy = getY(p.cumulativeValue);
            const isLatest = idx === points.length - 1;
            const isActive = idx === activeIdx;
            const steppedUp = p.dailyValue > 0;

            return (
              <g
                key={p.isoDate}
                onMouseEnter={() => setHoveredIdx(idx)}
                onClick={() => setHoveredIdx(idx)}
                style={{ cursor: 'pointer' }}
              >
                <circle cx={cx} cy={cy} r={16} fill="transparent" />
                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? 8 : steppedUp ? 6.5 : 4.5}
                  style={
                    steppedUp || isLatest || isActive
                      ? { fill: tierColor, stroke: '#070708' }
                      : undefined
                  }
                  className={`pv-dot ${steppedUp ? 'stepped' : 'flat'} ${
                    isLatest ? 'latest' : ''
                  } ${isActive ? 'active' : ''} ${
                    pulseActive && isLatest ? 'pulsing' : ''
                  }`}
                />
              </g>
            );
          })}

          {points.length > 0 &&
            points.map((p, idx) => {
              const showLabel =
                timeframe === 'week' ||
                timeframe === 'year' ||
                idx === 0 ||
                idx === Math.floor(points.length / 2) ||
                idx === points.length - 1;
              if (!showLabel) return null;
              return (
                <text
                  key={`lbl-${p.isoDate}`}
                  x={getX(idx)}
                  y={height - 6}
                  textAnchor={
                    idx === 0
                      ? 'start'
                      : idx === points.length - 1
                      ? 'end'
                      : 'middle'
                  }
                  className="pv-axis-lbl"
                >
                  {p.axisLabel}
                </text>
              );
            })}
        </svg>
      </div>
    </div>
  );
};

export const ProgressVisual: React.FC<ProgressVisualProps> = ({
  mode = 'full',
  protocolId,
  protocolTrack,
  splitVariant,
  exercisesState,
  nutritionState,
  todayContext,
  selectedWeek,
  gamification,
  nutritionAdherence,
  onOpenCalories,
  onShowProgress,
}) => {
  const [timeframe, setTimeframe] = useState<ProgressTimeframe>('week');
  const [pulseActive, setPulseActive] = useState(false);
  const isFull = mode === 'full';

  const workoutsSeries = useMemo(
    () =>
      buildProgressSeries({
        metric: 'workouts',
        timeframe,
        protocolId,
        protocolTrack,
        splitVariant,
        exercisesState,
        nutritionState,
        todayContext,
        selectedWeek,
      }),
    [
      exercisesState,
      nutritionState,
      protocolId,
      protocolTrack,
      selectedWeek,
      splitVariant,
      timeframe,
      todayContext,
    ]
  );

  const caloriesSeries = useMemo(
    () =>
      buildProgressSeries({
        metric: 'calories',
        timeframe,
        protocolId,
        protocolTrack,
        splitVariant,
        exercisesState,
        nutritionState,
        todayContext,
        selectedWeek,
      }),
    [
      exercisesState,
      nutritionState,
      protocolId,
      protocolTrack,
      selectedWeek,
      splitVariant,
      timeframe,
      todayContext,
    ]
  );

  const combinedTotal =
    workoutsSeries.cumulativeTotal + caloriesSeries.cumulativeTotal;
  const prevTotalRef = useRef<number>(combinedTotal);
  useEffect(() => {
    if (prevTotalRef.current !== combinedTotal) {
      prevTotalRef.current = combinedTotal;
      setPulseActive(true);
      const t = window.setTimeout(() => setPulseActive(false), 850);
      return () => window.clearTimeout(t);
    }
  }, [combinedTotal]);

  return (
    <section
      className={`dash-card progress-visual-card ${pulseActive ? 'pv-pulse' : ''}`}
    >
      {/* Shared Header: Progress Title + Show Progress Toggle */}
      <div className="pv-header">
        <div className="pv-title-badge">
          <TrendingUp size={14} className="text-red" />
          <span>Progress &amp; Streaks</span>
        </div>

        {isFull && (
          <div className="pv-view-toggle" role="tablist" aria-label="Timeframe">
            {(
              [
                { id: 'week', label: 'Week' },
                { id: 'month', label: 'Month' },
                { id: 'year', label: 'Year' },
              ] as const
            ).map((tf) => (
              <button
                key={tf.id}
                type="button"
                role="tab"
                aria-selected={timeframe === tf.id}
                className={`pv-toggle-btn ${timeframe === tf.id ? 'active' : ''}`}
                onClick={() => setTimeframe(tf.id)}
              >
                {tf.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Overview Summary Mode: General Encouragement + Centered Red Pill "Show Progress" -> Progress Tab */}
      {!isFull && (
        <>
          <div className={`pv-general-callout ${pulseActive ? 'flash' : ''}`}>
            {workoutsSeries.cumulativeTotal >= workoutsSeries.goalTarget &&
            caloriesSeries.cumulativeTotal > 0
              ? "You're firing on all cylinders—training and nutrition are both locked in. Keep crushing it!"
              : workoutsSeries.cumulativeTotal > 0 ||
                nutritionAdherence.today.logged
              ? "You're building real momentum—every workout and meal logged moves you closer to your best self. Keep showing up!"
              : "Stay locked in—small daily wins stack up faster than you think. Let's make today count!"}
          </div>

          {onShowProgress && (
            <div className="pv-show-progress-center">
              <button
                type="button"
                className="show-progress-btn"
                onClick={onShowProgress}
              >
                <BarChart2 size={15} />
                <span>Show Progress</span>
                <ArrowRight size={15} />
              </button>
            </div>
          )}
        </>
      )}

      {/* Full Progress Tab Mode: Stacked Graphs + Specific Data Feedback */}
      {isFull && (
        <>
          <CumulativeChartBlock
            metric="workouts"
            title="Workouts Hit"
            timeframe={timeframe}
            series={workoutsSeries}
            pulseActive={pulseActive}
          />

          <div className="pv-stack-divider" />

          <CumulativeChartBlock
            metric="calories"
            title="Calories Goal Hit"
            timeframe={timeframe}
            series={caloriesSeries}
            pulseActive={pulseActive}
            onHeaderClick={onOpenCalories}
          />
        </>
      )}

      {/* Unified Streaks + Today's Calorie Status */}
      <div className="hero-stat-strip pv-streaks-strip">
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
        <div
          className="hero-stat-box"
          onClick={onOpenCalories}
          style={{ cursor: 'pointer' }}
        >
          <Flame size={16} className="text-red" />
          <div>
            <div className="stat-num">
              {nutritionAdherence.calorieGoalStreakDays}d
            </div>
            <div className="stat-lbl">
              Calorie Goal Streak ·{' '}
              {nutritionAdherence.today.foodCalories.toLocaleString()}/
              {nutritionAdherence.today.effectiveGoal.toLocaleString()} kcal
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
