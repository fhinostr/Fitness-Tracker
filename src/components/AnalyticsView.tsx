import React from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Dumbbell,
  HeartPulse,
  TrendingUp,
} from 'lucide-react';
import { getAllWeeksWorkouts, PROGRAM_METADATA } from '../data/programData';
import {
  CardioVerification,
  DayWorkout,
  ExerciseVerification,
  SplitVariant,
  WeeklyProgressionResult,
} from '../types/workout';

interface AnalyticsViewProps {
  splitVariant: SplitVariant;
  exercisesState: Record<string, ExerciseVerification>;
  cardioState: Record<string, CardioVerification>;
  progressionAudit: WeeklyProgressionResult[];
  getDayProgress: (day: DayWorkout) => {
    totalRequired: number;
    verifiedRequired: number;
    totalAll: number;
    verifiedAll: number;
    totalSets: number;
    completedSets: number;
    isDayComplete: boolean;
    percent: number;
  };
  onSelectWeek: (week: number) => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  splitVariant,
  exercisesState,
  cardioState,
  progressionAudit,
  getDayProgress,
  onSelectWeek,
}) => {
  const allWeeks = getAllWeeksWorkouts(splitVariant);

  // Aggregate total tonnage lifted (lbs), total verified exercises, total verified sets, cardio minutes
  let totalTonnageLbs = 0;
  let totalVerifiedExercises = 0;
  let totalPrescribedExercises = 0;
  let totalCompletedSets = 0;

  for (const weekDays of allWeeks) {
    for (const day of weekDays) {
      for (const ex of day.exercises) {
        if (!ex.is_optional) totalPrescribedExercises += 1;
        const exState = exercisesState[ex.id];
        if (exState?.verified) totalVerifiedExercises += 1;
        for (const s of ex.sets) {
          const logged = exState?.sets?.[s.set_index];
          if (logged?.completed) {
            totalCompletedSets += 1;
            const w = parseFloat(logged.actual_weight_lbs);
            const r = parseInt(logged.actual_reps, 10);
            if (!Number.isNaN(w) && !Number.isNaN(r) && w > 0 && r > 0) {
              totalTonnageLbs += w * r;
            }
          }
        }
      }
    }
  }

  const verifiedCardioSessions = Object.values(cardioState).filter(
    (c) => c.verified
  );
  const totalCardioMinutes = verifiedCardioSessions.reduce((acc, c) => {
    const mins = parseInt(c.duration_minutes, 10);
    return acc + (Number.isNaN(mins) ? 0 : mins);
  }, 0);

  // Bench Peaking Chart Data (Planned Top Load vs Actual Verified Top Load per Week)
  const chartPoints = [
    { week: 1, plannedTop: 185, label: 'W1 · 185×4' },
    { week: 2, plannedTop: 190, label: 'W2 · 190×4' },
    { week: 3, plannedTop: 195, label: 'W3 · 195×4' },
    { week: 4, plannedTop: 200, label: 'W4 · 200×4' },
    { week: 5, plannedTop: 215, label: 'W5 · 215×1' },
    { week: 6, plannedTop: 220, label: 'W6 · 220×1' },
    { week: 7, plannedTop: 225, label: 'W7 · 225×1' },
    { week: 8, plannedTop: 275, label: 'W8 · 275 1RM' },
  ].map((pt) => {
    // Check highest verified bench weight in that week
    const candidateIds =
      pt.week <= 4
        ? [`bench_primary_w${pt.week}_d1`]
        : pt.week <= 7
        ? [`bench_singles_w${pt.week}_d1`, `bench_primary_w${pt.week}_d1`]
        : ['bench_w8_attempt_3', 'bench_w8_attempt_2', 'bench_w8_attempt_1'];

    let maxActual: number | null = null;
    for (const id of candidateIds) {
      const st = exercisesState[id];
      if (!st) continue;
      for (const s of Object.values(st.sets)) {
        if (s.completed) {
          const val = parseFloat(s.actual_weight_lbs);
          if (!Number.isNaN(val) && (maxActual === null || val > maxActual)) {
            maxActual = val;
          }
        }
      }
    }
    return { ...pt, actualTop: maxActual };
  });

  // SVG Chart dimensions
  const svgW = 680;
  const svgH = 230;
  const padL = 48;
  const padR = 26;
  const padT = 24;
  const padB = 36;
  const minLoad = 170;
  const maxLoad = 285;

  const getX = (idx: number) =>
    padL + (idx / (chartPoints.length - 1)) * (svgW - padL - padR);
  const getY = (lbs: number) =>
    padT + (1 - (lbs - minLoad) / (maxLoad - minLoad)) * (svgH - padT - padB);

  const plannedPath = chartPoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(pt.plannedTop)}`)
    .join(' ');

  const actualPoints = chartPoints
    .map((pt, i) =>
      pt.actualTop != null ? { x: getX(i), y: getY(pt.actualTop), lbs: pt.actualTop } : null
    )
    .filter((p): p is { x: number; y: number; lbs: number } => p !== null);

  const actualPath = actualPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');

  return (
    <div className="analytics-grid">
      {/* Top KPI Cards (Finance-Tracker Style) */}
      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Verified Exercises</span>
            <CheckCircle2 size={16} className="icon-emerald" />
          </div>
          <div className="kpi-value">
            {totalVerifiedExercises}{' '}
            <span className="kpi-denom">/ {totalPrescribedExercises}</span>
          </div>
          <div className="kpi-foot">
            {totalCompletedSets} individual sets verified
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Tonnage Lifted</span>
            <Dumbbell size={16} className="icon-blue" />
          </div>
          <div className="kpi-value">
            {totalTonnageLbs.toLocaleString()} <span className="kpi-denom">lbs</span>
          </div>
          <div className="kpi-foot">Cumulative verified bar volume</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Bench Peaking Target</span>
            <Award size={16} className="icon-amber" />
          </div>
          <div className="kpi-value">
            {PROGRAM_METADATA.target_1rm_lbs} <span className="kpi-denom">lbs</span>
          </div>
          <div className="kpi-foot">
            +{PROGRAM_METADATA.target_1rm_lbs - PROGRAM_METADATA.baseline_1rm_lbs} lbs over{' '}
            {PROGRAM_METADATA.baseline_1rm_lbs} lbs baseline
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">VO2 Max & Zone 2</span>
            <HeartPulse size={16} className="icon-cyan" />
          </div>
          <div className="kpi-value">
            {totalCardioMinutes} <span className="kpi-denom">mins</span>
          </div>
          <div className="kpi-foot">
            {verifiedCardioSessions.length} cardio sessions verified
          </div>
        </div>
      </div>

      {/* Bench Peaking Curve + Weekly Adherence */}
      <div className="charts-two-col">
        <div className="panel-card">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Bench Press Peaking Trajectory</h2>
              <p className="panel-subtitle">
                Prescribed peak working / single load vs. your verified lifts (lbs)
              </p>
            </div>
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-dot dot-planned" /> Planned Protocol
              </span>
              <span className="legend-item">
                <span className="legend-dot dot-actual" /> Verified Lifts
              </span>
            </div>
          </div>

          <div className="svg-chart-container">
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="peaking-svg">
              {[185, 210, 235, 255, 275].map((gridLbs) => {
                const y = getY(gridLbs);
                return (
                  <g key={gridLbs}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={svgW - padR}
                      y2={y}
                      className="chart-grid-line"
                    />
                    <text x={padL - 8} y={y + 4} className="chart-axis-text" textAnchor="end">
                      {gridLbs}
                    </text>
                  </g>
                );
              })}

              {/* Planned trajectory */}
              <path d={plannedPath} className="chart-line-planned" fill="none" />

              {/* Actual trajectory */}
              {actualPoints.length > 1 && (
                <path d={actualPath} className="chart-line-actual" fill="none" />
              )}

              {chartPoints.map((pt, i) => {
                const x = getX(i);
                const yPlan = getY(pt.plannedTop);
                return (
                  <g key={pt.week}>
                    <circle cx={x} cy={yPlan} r={4.5} className="chart-node-planned" />
                    <text
                      x={x}
                      y={svgH - 10}
                      className="chart-axis-text"
                      textAnchor="middle"
                    >
                      W{pt.week}
                    </text>
                    <text
                      x={x}
                      y={yPlan - 10}
                      className="chart-value-label"
                      textAnchor="middle"
                    >
                      {pt.plannedTop}
                    </text>
                  </g>
                );
              })}

              {actualPoints.map((ap, idx) => (
                <circle
                  key={idx}
                  cx={ap.x}
                  cy={ap.y}
                  r={6}
                  className="chart-node-actual"
                />
              ))}
            </svg>
          </div>
        </div>

        <div className="panel-card">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">8-Week Completion Breakdown</h2>
              <p className="panel-subtitle">
                Required exercises verified per microcycle (click week to open)
              </p>
            </div>
          </div>

          <div className="weekly-bars-list">
            {allWeeks.map((days, idx) => {
              const weekNum = idx + 1;
              let req = 0;
              let ver = 0;
              for (const d of days) {
                const prog = getDayProgress(d);
                req += prog.totalRequired;
                ver += prog.verifiedRequired;
              }
              const pct = req > 0 ? Math.round((ver / req) * 100) : 0;

              return (
                <button
                  key={weekNum}
                  type="button"
                  className="week-bar-row"
                  onClick={() => onSelectWeek(weekNum)}
                >
                  <div className="week-bar-meta">
                    <span className="week-bar-title">
                      Week {weekNum}{' '}
                      <span className="week-bar-phase">
                        · {weekNum <= 4 ? 'Accumulation' : weekNum <= 7 ? 'Intensification' : 'Peak Test'}
                      </span>
                    </span>
                    <span className="week-bar-count">
                      {ver}/{req} ({pct}%)
                    </span>
                  </div>
                  <div className="week-bar-track">
                    <div className="week-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Auto-Progression Verification Table (from Section 4 of Doc) */}
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <TrendingUp size={18} style={{ display: 'inline', marginRight: 8 }} />
              Auto-Progression Verification Ledger (+5 lbs/wk Rule)
            </h2>
            <p className="panel-subtitle">
              Evaluates your logged primary Bench Press sets against Section 4’s{' '}
              <code>evaluateWeeklyProgression</code> rule: all prescribed sets must meet or exceed target reps & load.
            </p>
          </div>
        </div>

        <div className="master-table-wrap">
          <table className="master-table">
            <thead>
              <tr>
                <th>Week</th>
                <th>Phase</th>
                <th>Primary Lift</th>
                <th>Prescription</th>
                <th>Verified Sets</th>
                <th>Auto-Progression Status</th>
              </tr>
            </thead>
            <tbody>
              {progressionAudit.map((row) => {
                const isPhaseBoundary = row.week === 4 || row.week === 7 || row.week === 8;
                return (
                  <tr key={row.week}>
                    <td className="mono-cell">Week {row.week}</td>
                    <td>{row.phaseName}</td>
                    <td className="strong-cell">{row.primaryExerciseName}</td>
                    <td className="mono-cell">
                      {row.prescribedSets} × {row.prescribedReps} @ {row.prescribedWeightLbs} lbs
                    </td>
                    <td className="mono-cell">
                      {row.completedSets} / {row.prescribedSets} sets
                    </td>
                    <td>
                      {row.allSetsVerified ? (
                        row.advanceLoad ? (
                          <span className="status-pill status-pass">
                            <CheckCircle2 size={13} /> Passed · Advance +5 lbs →{' '}
                            {row.nextWeightLbs} lbs
                          </span>
                        ) : isPhaseBoundary ? (
                          <span className="status-pill status-pass">
                            <CheckCircle2 size={13} /> Phase Target Verified
                          </span>
                        ) : (
                          <span className="status-pill status-hold">
                            Hold @ {row.nextWeightLbs} lbs (Check reps/load)
                          </span>
                        )
                      ) : (
                        <span className="status-pill status-pending">
                          <Clock size={13} /> Pending Verification
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
