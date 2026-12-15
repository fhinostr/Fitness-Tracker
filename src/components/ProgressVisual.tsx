import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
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

type ChartViewMode = 'daily' | 'cumulative';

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
  const [viewMode, setViewMode] = useState<ChartViewMode>('daily');
  const [metric, setMetric] = useState<ProgressMetric>('sets');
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
      todayContext,
    ]
  );

  // Immediate <1s visual feedback pulse whenever a set/workout is logged
  const prevTotalRef = useRef<number>(series.cumulativeTotal);
  useEffect(() => {
    if (prevTotalRef.current !== series.cumulativeTotal) {
      prevTotalRef.current = series.cumulativeTotal;
      setPulseActive(true);
      const t = window.setTimeout(() => setPulseActive(false), 850);
      return () => window.clearTimeout(t);
    }
  }, [series.cumulativeTotal]);

  const { points, adaptiveGoal, calloutText } = series;
  const width = 620;
  const height = 190;
  const padL = 14;
  const padR = 14;
  const padT = 18;
  const padB = 26;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const unitLabel =
    metric === 'calories' ? 'kcal' : metric === 'sets' ? 'sets' : 'reps';

  const maxY = useMemo(() => {
    if (viewMode === 'cumulative') {
      return (
        Math.max(
          10,
          ...points.map((p) => Math.max(p.cumulativeValue, p.cumulativeGoal))
        ) * 1.1
      );
    }
    return (
      Math.max(
        10,
        adaptiveGoal,
        ...points.map((p) => Math.max(p.dailyValue, p.movingAvg7))
      ) * 1.15
    );
  }, [adaptiveGoal, points, viewMode]);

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
      .map((p, i) => {
        const val =
          viewMode === 'cumulative' ? p.cumulativeValue : p.dailyValue;
        return `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(val).toFixed(1)}`;
      })
      .join(' ');
  }, [points, viewMode, maxY]);

  const cumulativeAreaPath = useMemo(() => {
    if (points.length === 0 || viewMode !== 'cumulative') return '';
    const baseLine = (padT + innerH).toFixed(1);
    const firstX = getX(0).toFixed(1);
    const lastX = getX(points.length - 1).toFixed(1);
    return `${primaryPath} L ${lastX} ${baseLine} L ${firstX} ${baseLine} Z`;
  }, [points.length, primaryPath, viewMode, innerH]);

  const cumulativeGoalPath = useMemo(() => {
    if (points.length === 0 || viewMode !== 'cumulative') return '';
    return points
      .map(
        (p, i) =>
          `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.cumulativeGoal).toFixed(1)}`
      )
      .join(' ');
  }, [points, viewMode, maxY]);

  const movingAvgPath = useMemo(() => {
    if (points.length === 0 || viewMode !== 'daily') return '';
    return points
      .map(
        (p, i) =>
          `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.movingAvg7).toFixed(1)}`
      )
      .join(' ');
  }, [points, viewMode, maxY]);

  const activeIdx =
    hoveredIdx !== null && hoveredIdx < points.length
      ? hoveredIdx
      : points.length - 1;
  const activePoint = points[activeIdx];
  const goalY = getY(adaptiveGoal);

  return (
    <section className={`dash-card progress-visual-card ${pulseActive ? 'pv-pulse' : ''}`}>
      {/* Header Controls: View Toggle & Metric Switcher */}
      <div className="pv-header">
        <div className="pv-view-toggle" role="tablist" aria-label="Progress Chart Mode">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'daily'}
            className={`pv-toggle-btn ${viewMode === 'daily' ? 'active' : ''}`}
            onClick={() => setViewMode('daily')}
          >
            <Activity size={13} /> Daily + Goal
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'cumulative'}
            className={`pv-toggle-btn ${viewMode === 'cumulative' ? 'active' : ''}`}
            onClick={() => setViewMode('cumulative')}
          >
            <TrendingUp size={13} /> Cumulative
          </button>
        </div>

        <div className="pv-metric-pills">
          {(
            [
              { id: 'sets', label: 'Sets Hit' },
              { id: 'calories', label: 'Calories' },
              { id: 'reps', label: 'Reps' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              className={`pv-metric-pill ${metric === m.id ? 'active' : ''}`}
              onClick={() => setMetric(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Layman-Friendly 1-Line Progress Callout directly above the chart */}
      <div className={`pv-callout-line ${pulseActive ? 'flash' : ''}`}>
        {calloutText}
      </div>

      {/* Active Point Readout */}
      {activePoint && (
        <div className="pv-readout-row">
          <span className="pv-readout-date">
            {activePoint.label}
            {activePoint.isRestDay && activePoint.dailyValue === 0 ? ' · Rest' : ''}
          </span>
          <div className="pv-readout-vals">
            {viewMode === 'cumulative' ? (
              <>
                <strong>
                  Running Total: {activePoint.cumulativeValue.toLocaleString()}{' '}
                  {unitLabel}
                </strong>
                <span className="pv-goal-tag">
                  Goal Pace: {activePoint.cumulativeGoal.toLocaleString()}{' '}
                  {unitLabel}
                </span>
              </>
            ) : (
              <>
                <strong>
                  {metric === 'calories' ? 'Logged' : 'Session'}:{' '}
                  {activePoint.dailyValue.toLocaleString()} {unitLabel}
                </strong>
                <span className="pv-ma-tag">
                  7d Avg: {activePoint.movingAvg7.toLocaleString()}
                </span>
                <span className="pv-goal-tag">
                  {metric === 'calories' ? 'Calorie Goal' : '70th Pct Goal'}:{' '}
                  {adaptiveGoal.toLocaleString()}
                </span>
              </>
            )}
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

          {/* Subtle horizontal reference grid */}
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

          {/* Cumulative Area Fill + Cumulative Goal Pace Line */}
          {viewMode === 'cumulative' && cumulativeAreaPath && (
            <path d={cumulativeAreaPath} fill="url(#pvAreaGrad)" className="pv-anim" />
          )}
          {viewMode === 'cumulative' && cumulativeGoalPath && (
            <path
              d={cumulativeGoalPath}
              fill="none"
              className="pv-adaptive-goal-line pv-anim"
            />
          )}

          {/* Daily + Goal Mode: Dashed Adaptive Goal Line + 7d Moving Avg */}
          {viewMode === 'daily' && adaptiveGoal > 0 && (
            <>
              <line
                x1={padL}
                y1={goalY}
                x2={width - padR}
                y2={goalY}
                className="pv-adaptive-goal-line pv-anim"
              />
              <text
                x={width - padR - 4}
                y={Math.max(12, goalY - 5)}
                textAnchor="end"
                className="pv-goal-label"
              >
                {metric === 'calories' ? 'Calorie Goal' : '70th Pct Goal'} (
                {adaptiveGoal.toLocaleString()} {unitLabel})
              </text>
            </>
          )}

          {viewMode === 'daily' && movingAvgPath && (
            <path
              d={movingAvgPath}
              fill="none"
              className="pv-ma-line pv-anim"
            />
          )}

          {/* Primary Line */}
          {primaryPath && (
            <path
              d={primaryPath}
              fill="none"
              className="pv-primary-line pv-anim"
            />
          )}

          {/* Interactive Data Points */}
          {points.map((p, idx) => {
            const cx = getX(idx);
            const val =
              viewMode === 'cumulative' ? p.cumulativeValue : p.dailyValue;
            const cy = getY(val);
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

          {/* X-axis start / mid / end labels */}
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
        {viewMode === 'cumulative' ? (
          <>
            <span>
              <i className="pv-leg-dot red" /> Cumulative Total (flat plateaus on rest days)
            </span>
            <span>
              <i className="pv-leg-dash" /> Cumulative Goal Pace
            </span>
          </>
        ) : (
          <>
            <span>
              <i className="pv-leg-dot red" />{' '}
              {metric === 'calories' ? 'Daily Calories' : 'Daily Session'}
            </span>
            <span>
              <i className="pv-leg-dot blue" /> 7-Day Avg
            </span>
            <span>
              <i className="pv-leg-dash" />{' '}
              {metric === 'calories'
                ? 'Daily Calorie Goal'
                : '70th Pct Goal (prior 9 sessions)'}
            </span>
          </>
        )}
      </div>

      {/* Unified Objective Streaks + Today's Calorie Status */}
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
