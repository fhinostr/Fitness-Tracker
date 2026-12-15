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
  gamification,
  nutritionAdherence,
  onOpenCalories,
}) => {
  const [metric, setMetric] = useState<ProgressMetric>('workouts');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pulseActive, setPulseActive] = useState(false);

  const series = useMemo(
    () =>
      buildProgressSeries({
        metric,
        protocolId,
        protocolTrack,
        splitVariant,
        exercisesState,
        nutritionState,
        todayContext,
      }),
    [
      exercisesState,
      metric,
      nutritionState,
      protocolId,
      protocolTrack,
      splitVariant,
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

  const { points, calloutText } = series;
  const width = 620;
  const height = 190;
  const padL = 14;
  const padR = 14;
  const padT = 18;
  const padB = 26;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxY = useMemo(() => {
    return (
      Math.max(
        5,
        ...points.map((p) => Math.max(p.cumulativeValue, p.cumulativeGoal))
      ) * 1.15
    );
  }, [points]);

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

  const cumulativeGoalPath = useMemo(() => {
    if (points.length === 0) return '';
    return points
      .map(
        (p, i) =>
          `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.cumulativeGoal).toFixed(1)}`
      )
      .join(' ');
  }, [points, maxY]);

  const activeIdx =
    hoveredIdx !== null && hoveredIdx < points.length
      ? hoveredIdx
      : points.length - 1;
  const activePoint = points[activeIdx];

  return (
    <section
      className={`dash-card progress-visual-card ${pulseActive ? 'pv-pulse' : ''}`}
    >
      {/* Header Controls: Cumulative Title + 2 Metric Filter Pills */}
      <div className="pv-header">
        <div className="pv-title-badge">
          <TrendingUp size={14} className="text-red" />
          <span>Cumulative Progress</span>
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

      {/* Dynamic 1-Line Encouragement Banner */}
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
              Target Pace: {Math.round(activePoint.cumulativeGoal)}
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

          {cumulativeGoalPath && (
            <path
              d={cumulativeGoalPath}
              fill="none"
              className="pv-adaptive-goal-line pv-anim"
            />
          )}

          {primaryPath && (
            <path
              d={primaryPath}
              fill="none"
              className="pv-primary-line pv-anim"
            />
          )}

          {points.map((p, idx) => {
            const cx = getX(idx);
            const cy = getY(p.cumulativeValue);
            const isLatest = idx === points.length - 1;
            const isActive = idx === activeIdx;

            return (
              <g
                key={p.isoDate}
                onMouseEnter={() => setHoveredIdx(idx)}
                onClick={() => setHoveredIdx(idx)}
                style={{ cursor: 'pointer' }}
              >
                <circle cx={cx} cy={cy} r={12} fill="transparent" />
                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? 5 : isLatest ? 4.2 : 2.5}
                  className={`pv-dot ${isLatest ? 'latest' : ''} ${
                    isActive ? 'active' : ''
                  } ${pulseActive && isLatest ? 'pulsing' : ''}`}
                />
              </g>
            );
          })}

          {points.length > 0 && (
            <>
              <text x={padL} y={height - 6} className="pv-axis-lbl">
                {points[0].shortDate}
              </text>
              {points.length > 2 && (
                <text
                  x={padL + innerW / 2}
                  y={height - 6}
                  textAnchor="middle"
                  className="pv-axis-lbl"
                >
                  {points[Math.floor(points.length / 2)].shortDate}
                </text>
              )}
              <text
                x={width - padR}
                y={height - 6}
                textAnchor="end"
                className="pv-axis-lbl"
              >
                {points[points.length - 1].shortDate}
              </text>
            </>
          )}
        </svg>
      </div>

      {/* Legend */}
      <div className="pv-legend">
        <span>
          <i className="pv-leg-dot red" />{' '}
          {metric === 'workouts'
            ? 'Cumulative Workouts (flat on rest days)'
            : 'Cumulative Calorie Goal Days'}
        </span>
        <span>
          <i className="pv-leg-dash" /> Personal Benchmark Pace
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
