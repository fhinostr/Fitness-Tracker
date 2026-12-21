import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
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
  ProgressTimeframe,
} from '../utils/progressSeries';

interface ProgressVisualProps {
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
}

export const ProgressVisual: React.FC<ProgressVisualProps> = ({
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
}) => {
  const [metric, setMetric] = useState<ProgressMetric>('workouts');
  const [timeframe, setTimeframe] = useState<ProgressTimeframe>('week');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pulseActive, setPulseActive] = useState(false);

  const series = useMemo(
    () =>
      buildProgressSeries({
        metric,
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
      metric,
      nutritionState,
      protocolId,
      protocolTrack,
      selectedWeek,
      splitVariant,
      timeframe,
      todayContext,
    ]
  );

  // Immediate <1s visual feedback pulse whenever cumulative total updates
  const prevTotalRef = useRef<number>(series.cumulativeTotal);
  useEffect(() => {
    if (prevTotalRef.current !== series.cumulativeTotal) {
      prevTotalRef.current = series.cumulativeTotal;
      setPulseActive(true);
      const t = window.setTimeout(() => setPulseActive(false), 850);
      return () => window.clearTimeout(t);
    }
  }, [series.cumulativeTotal]);

  const { points, goalTarget, calloutText } = series;
  const width = 620;
  const height = 196;
  const padL = 22;
  const padR = 22;
  const padT = 20;
  const padB = 28;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxY = useMemo(() => {
    return (
      Math.max(
        4,
        goalTarget,
        ...points.map((p) => p.cumulativeValue)
      ) * 1.16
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

  const activeIdx =
    hoveredIdx !== null && hoveredIdx < points.length
      ? hoveredIdx
      : points.length - 1;
  const activePoint = points[activeIdx];

  return (
    <section
      className={`dash-card progress-visual-card ${pulseActive ? 'pv-pulse' : ''}`}
    >
      {/* Header Controls: Timeframe (Week default | Month | Year) + Metric Pills */}
      <div className="pv-header">
        <div className="pv-left-controls">
          <div className="pv-title-badge">
            <TrendingUp size={14} className="text-red" />
            <span>Progress</span>
          </div>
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
                onClick={() => {
                  setTimeframe(tf.id);
                  setHoveredIdx(null);
                }}
              >
                {tf.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pv-metric-pills" role="tablist" aria-label="Progress Metric">
          <button
            type="button"
            role="tab"
            aria-selected={metric === 'workouts'}
            className={`pv-metric-pill ${metric === 'workouts' ? 'active' : ''}`}
            onClick={() => setMetric('workouts')}
          >
            Workouts Hit
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={metric === 'calories'}
            className={`pv-metric-pill ${metric === 'calories' ? 'active' : ''}`}
            onClick={() => setMetric('calories')}
          >
            Calories
          </button>
        </div>
      </div>

      {/* Dynamic Layman-Friendly 1-Line Encouragement Banner */}
      <div className={`pv-callout-line ${pulseActive ? 'flash' : ''}`}>
        {calloutText}
      </div>

      {/* Summary Readout Row */}
      {activePoint && (
        <div className="pv-readout-row">
          <span className="pv-readout-date">
            {activePoint.label}
            {activePoint.isRestDay && activePoint.dailyValue === 0 ? ' · Rest' : ''}
          </span>
          <div className="pv-readout-vals">
            <strong>
              {metric === 'workouts' ? 'Total Workouts' : 'Goal Days Hit'}:{' '}
              {activePoint.cumulativeValue}
            </strong>
            <span className="pv-goal-tag">
              {timeframe === 'week' ? 'Weekly Goal' : 'Goal'}: {goalTarget}
            </span>
          </div>
        </div>
      )}

      {/* Responsive SVG Chart */}
      <div className="pv-svg-wrap">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="pv-svg"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="pvAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef233c" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#ef233c" stopOpacity="0.02" />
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
            <path d={cumulativeAreaPath} fill="url(#pvAreaGrad)" className="pv-anim" />
          )}

          {/* Plan Goal Line */}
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
                y={Math.max(12, goalY - 6)}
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
              className="pv-primary-line pv-anim"
            />
          )}

          {/* Clear, High-Contrast Data Points */}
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
                <circle cx={cx} cy={cy} r={14} fill="transparent" />
                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? 6.5 : steppedUp ? 5.5 : 4}
                  className={`pv-dot ${steppedUp ? 'stepped' : 'flat'} ${
                    isLatest ? 'latest' : ''
                  } ${isActive ? 'active' : ''} ${
                    pulseActive && isLatest ? 'pulsing' : ''
                  }`}
                />
              </g>
            );
          })}

          {/* X-axis Labels (all 7 days in Week view, or evenly spaced in Month/Year) */}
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

      {/* Legend */}
      <div className="pv-legend">
        <span>
          <i className="pv-leg-dot red" />{' '}
          {metric === 'workouts'
            ? 'Workouts Completed'
            : 'Calorie Goal Days Hit'}
        </span>
        <span>
          <i className="pv-leg-dash" />{' '}
          {timeframe === 'week'
            ? `Weekly Plan Goal (${goalTarget})`
            : `${timeframe === 'month' ? '30-Day' : 'Yearly'} Goal (${goalTarget})`}
        </span>
      </div>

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
