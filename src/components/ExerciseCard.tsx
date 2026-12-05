import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Flame,
  Layers,
  Sparkles,
  Timer,
  Zap,
} from 'lucide-react';
import {
  ExercisePrescription,
  ExerciseVerification,
  LoggedSetState,
} from '../types/workout';

interface ExerciseCardProps {
  index: number;
  exercise: ExercisePrescription;
  verification?: ExerciseVerification;
  getDefaultSetState: (
    exercise: ExercisePrescription,
    setIndex: number
  ) => LoggedSetState;
  onToggleVerifyExercise: (exercise: ExercisePrescription) => void;
  onToggleSet: (exercise: ExercisePrescription, setIndex: number) => boolean;
  onUpdateSetField: (
    exercise: ExercisePrescription,
    setIndex: number,
    field: 'actual_weight_lbs' | 'actual_reps',
    value: string
  ) => void;
  onStartRestTimer: (exerciseName: string, seconds: number) => void;
  autoStartTimer: boolean;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({
  index,
  exercise,
  verification,
  getDefaultSetState,
  onToggleVerifyExercise,
  onToggleSet,
  onUpdateSetField,
  onStartRestTimer,
  autoStartTimer,
}) => {
  // Warm-up ramps collapse nicely once verified, while primary/working exercises stay open by default
  const [expanded, setExpanded] = useState<boolean>(
    exercise.category !== 'recovery'
  );

  const isVerified = verification?.verified ?? false;
  const completedSetsCount = exercise.sets.filter(
    (s) => verification?.sets?.[s.set_index]?.completed
  ).length;
  const totalSetsCount = exercise.sets.length;

  const renderCategoryBadge = () => {
    if (exercise.is_primary_bench) {
      return (
        <span className="badge badge-primary-bench">
          <Flame size={12} />
          PRIMARY BENCH PROTOCOL
        </span>
      );
    }
    if (exercise.superset_badge) {
      return (
        <span className="badge badge-superset">
          <Layers size={12} />
          {exercise.superset_badge.toUpperCase()}
        </span>
      );
    }
    if (exercise.pre_exhaust_order) {
      return (
        <span className="badge badge-preexhaust">
          <Zap size={12} />
          PRE-EXHAUST {exercise.pre_exhaust_order}
        </span>
      );
    }
    if (exercise.category === 'warmup') {
      return (
        <span className="badge badge-warmup">
          <Sparkles size={12} />
          WARM-UP RAMP
        </span>
      );
    }
    if (exercise.category === 'recovery') {
      return <span className="badge badge-cardio">RECOVERY PROTOCOL</span>;
    }
    if (exercise.category === 'secondary_compound') {
      return <span className="badge badge-compound">COMPOUND</span>;
    }
    return <span className="badge badge-muted">ACCESSORY</span>;
  };

  const handleSetClick = (setIndex: number, isWarmup?: boolean) => {
    const becameDone = onToggleSet(exercise, setIndex);
    if (
      becameDone &&
      autoStartTimer &&
      exercise.category !== 'recovery' &&
      !isWarmup &&
      exercise.rest_seconds >= 30
    ) {
      onStartRestTimer(exercise.name, exercise.rest_seconds);
    }
  };

  return (
    <div
      className={`exercise-card ${isVerified ? 'card-verified' : ''} ${
        exercise.is_primary_bench ? 'card-primary-bench' : ''
      }`}
    >
      <div className="exercise-card-header">
        <div className="exercise-title-group">
          <div className="badge-row">
            <span className="exercise-order-chip">#{index + 1}</span>
            {renderCategoryBadge()}
            {exercise.sets.some((s) => s.pause_seconds) && (
              <span className="badge badge-pause">2s CHEST PAUSE</span>
            )}
            {exercise.is_optional && (
              <span className="badge badge-optional">OPTIONAL</span>
            )}
            <span className="sets-progress-chip">
              {completedSetsCount}/{totalSetsCount} sets done
            </span>
          </div>

          <h3 className="exercise-name">{exercise.name}</h3>
          <p className="exercise-cue">{exercise.execution_cue}</p>
        </div>

        <div className="exercise-header-actions">
          <button
            type="button"
            className={`verify-btn ${isVerified ? 'verify-btn-done' : ''}`}
            onClick={() => onToggleVerifyExercise(exercise)}
          >
            {isVerified ? <CheckCircle2 size={18} /> : <Circle size={18} />}
            <span>{isVerified ? 'Verified ✓' : 'Verify Completed'}</span>
          </button>
        </div>
      </div>

      {/* Exact Prescription Strip */}
      <div className="prescription-strip">
        <div className="prescription-pill pill-highlight">
          <span className="pill-label">Prescribed Sets × Reps</span>
          <span className="pill-value">{exercise.sets_summary}</span>
        </div>
        <div className="prescription-pill">
          <span className="pill-label">Target Load / Intensity</span>
          <span className="pill-value">{exercise.load_summary}</span>
        </div>
        <button
          type="button"
          className="prescription-pill pill-timer-trigger"
          onClick={() => onStartRestTimer(exercise.name, exercise.rest_seconds)}
          title="Click to start rest countdown timer"
        >
          <span className="pill-label">
            <Timer size={11} style={{ display: 'inline', marginRight: 4 }} />
            Rest (Tap to Start)
          </span>
          <span className="pill-value">{exercise.rest_display}</span>
        </button>

        {exercise.category !== 'recovery' && (
          <button
            type="button"
            className="expand-sets-btn"
            onClick={() => setExpanded((e) => !e)}
            aria-label={expanded ? 'Collapse sets' : 'Expand sets'}
          >
            <span>{expanded ? 'Hide Sets' : 'Log Sets'}</span>
            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        )}
      </div>

      {/* Set-by-Set Table */}
      {expanded && exercise.category !== 'recovery' && (
        <div className="sets-table-wrap">
          <table className="sets-table">
            <thead>
              <tr>
                <th>Set</th>
                <th>Target Prescription</th>
                <th>Actual Weight (lbs)</th>
                <th>Actual Reps</th>
                <th className="th-verify">Done</th>
              </tr>
            </thead>
            <tbody>
              {exercise.sets.map((setRow) => {
                const logged =
                  verification?.sets?.[setRow.set_index] ??
                  getDefaultSetState(exercise, setRow.set_index);
                const isSetDone = logged.completed;

                return (
                  <tr
                    key={setRow.set_index}
                    className={`${isSetDone ? 'set-row-done' : ''} ${
                      setRow.is_warmup ? 'set-row-warmup' : ''
                    }`}
                  >
                    <td>
                      <span
                        className={`set-badge ${
                          setRow.is_warmup ? 'set-badge-warmup' : ''
                        }`}
                      >
                        {setRow.label ?? `Set ${setRow.set_index}`}
                      </span>
                    </td>
                    <td>
                      <div className="target-cell">
                        <span className="target-main">
                          {setRow.target_weight_lbs != null
                            ? `${setRow.target_weight_lbs} lbs × ${setRow.target_reps_display} reps`
                            : `${setRow.target_reps_display} reps`}
                        </span>
                        <span className="target-sub">
                          {setRow.intensity_label}
                        </span>
                      </div>
                    </td>
                    <td>
                      <input
                        type="number"
                        inputMode="decimal"
                        step="2.5"
                        placeholder={
                          setRow.target_weight_lbs != null
                            ? String(setRow.target_weight_lbs)
                            : 'lbs / BW'
                        }
                        className="set-input"
                        value={logged.actual_weight_lbs}
                        onChange={(e) =>
                          onUpdateSetField(
                            exercise,
                            setRow.set_index,
                            'actual_weight_lbs',
                            e.target.value
                          )
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        placeholder={setRow.target_reps_display}
                        className="set-input"
                        value={logged.actual_reps}
                        onChange={(e) =>
                          onUpdateSetField(
                            exercise,
                            setRow.set_index,
                            'actual_reps',
                            e.target.value
                          )
                        }
                      />
                    </td>
                    <td className="td-verify">
                      <button
                        type="button"
                        className={`set-check-btn ${
                          isSetDone ? 'set-check-btn-done' : ''
                        }`}
                        onClick={() =>
                          handleSetClick(setRow.set_index, setRow.is_warmup)
                        }
                        aria-label={`Mark ${setRow.label ?? `Set ${setRow.set_index}`} completed`}
                      >
                        <Check size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
