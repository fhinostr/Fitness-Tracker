import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  HeartPulse,
  Timer,
} from 'lucide-react';
import {
  CardioPrescription,
  CardioVerification,
  DayWorkout,
  ExercisePrescription,
  ExerciseVerification,
  LoggedSetState,
} from '../types/workout';
import { ExerciseVisual } from './ExerciseVisual';

interface SingleWorkoutPlayerProps {
  day: DayWorkout;
  weekdayLabel: string;
  exercisesState: Record<string, ExerciseVerification>;
  cardioState: Record<string, CardioVerification>;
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
  onToggleVerifyCardio: (cardio: CardioPrescription) => void;
  onUpdateCardioField: (
    cardio: CardioPrescription,
    field: 'modality' | 'duration_minutes' | 'avg_hr_bpm',
    value: string
  ) => void;
  onStartRestTimer: (exerciseName: string, seconds: number) => void;
  autoStartTimer: boolean;
  onBackToDashboard: () => void;
}

export const SingleWorkoutPlayer: React.FC<SingleWorkoutPlayerProps> = ({
  day,
  weekdayLabel,
  exercisesState,
  cardioState,
  getDefaultSetState,
  onToggleVerifyExercise,
  onToggleSet,
  onUpdateSetField,
  onToggleVerifyCardio,
  onUpdateCardioField,
  onStartRestTimer,
  autoStartTimer,
  onBackToDashboard,
}) => {
  const hasCardio = Boolean(day.cardio);
  const totalSteps = day.exercises.length + (hasCardio ? 1 : 0);

  // Default to first unverified exercise when opening a session!
  const findInitialStep = () => {
    const firstUnverified = day.exercises.findIndex(
      (ex) => !exercisesState[ex.id]?.verified
    );
    return firstUnverified >= 0 ? firstUnverified : 0;
  };

  const [stepIndex, setStepIndex] = useState<number>(findInitialStep);

  useEffect(() => {
    setStepIndex(findInitialStep());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day.session_id]);

  const safeIndex = Math.min(Math.max(0, stepIndex), totalSteps - 1);
  const isCardioStep = hasCardio && safeIndex === day.exercises.length;
  const activeExercise = !isCardioStep ? day.exercises[safeIndex] : null;
  const activeCardio = isCardioStep ? day.cardio! : null;

  const isFirst = safeIndex === 0;
  const isLast = safeIndex === totalSteps - 1;

  const handleSetToggle = (
    exercise: ExercisePrescription,
    setIdx: number,
    isWarmup?: boolean
  ) => {
    const becameDone = onToggleSet(exercise, setIdx);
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

  const handleVerifyAndAdvance = (exercise: ExercisePrescription) => {
    const alreadyVerified = exercisesState[exercise.id]?.verified ?? false;
    onToggleVerifyExercise(exercise);
    if (!alreadyVerified && !isLast) {
      window.setTimeout(() => {
        setStepIndex((i) => Math.min(totalSteps - 1, i + 1));
      }, 260);
    }
  };

  return (
    <div className="player-wrap">
      {/* Top Bar: Back + Day Title + Step Dots */}
      <div className="player-top-nav">
        <button
          type="button"
          className="back-dash-btn"
          onClick={onBackToDashboard}
        >
          <ArrowLeft size={16} />
          <span>Dashboard</span>
        </button>

        <div className="player-session-label">
          W{day.week_number} · {weekdayLabel} · <strong>{day.title}</strong>
        </div>

        <div className="player-step-counter">
          {safeIndex + 1} / {totalSteps}
        </div>
      </div>

      {/* Stepper Numbered Pills */}
      <div className="stepper-pills-bar">
        {day.exercises.map((ex, idx) => {
          const done = exercisesState[ex.id]?.verified ?? false;
          const active = idx === safeIndex;
          return (
            <button
              key={ex.id}
              type="button"
              className={`step-dot-pill ${active ? 'active' : ''} ${
                done ? 'done' : ''
              }`}
              onClick={() => setStepIndex(idx)}
            >
              {done ? <Check size={13} /> : idx + 1}
            </button>
          );
        })}
        {hasCardio && day.cardio && (
          <button
            type="button"
            className={`step-dot-pill ${isCardioStep ? 'active' : ''} ${
              cardioState[day.cardio.id]?.verified ? 'done' : ''
            }`}
            onClick={() => setStepIndex(day.exercises.length)}
            title="Cardio"
          >
            <HeartPulse size={13} />
          </button>
        )}
      </div>

      {/* SINGLE EXERCISE FOCUS CARD */}
      {activeExercise && (
        <div
          className={`single-focus-card ${
            exercisesState[activeExercise.id]?.verified ? 'is-verified' : ''
          }`}
        >
          {/* Visual Exercise Picture */}
          <ExerciseVisual exerciseName={activeExercise.name} />

          {/* Tags & Title */}
          <div className="focus-header">
            <div className="focus-tags">
              <span className="tag-step">
                EXERCISE {safeIndex + 1} OF {day.exercises.length}
              </span>
              {activeExercise.is_primary_bench && (
                <span className="tag-red">PRIMARY BENCH</span>
              )}
              {activeExercise.superset_badge && (
                <span className="tag-outline">
                  {activeExercise.superset_badge.toUpperCase()}
                </span>
              )}
              {activeExercise.is_optional && (
                <span className="tag-outline">OPTIONAL</span>
              )}
            </div>

            <h2 className="focus-exercise-name">{activeExercise.name}</h2>
            <p className="focus-short-cue">{activeExercise.execution_cue}</p>
          </div>

          {/* 3 Punchy Stat Blocks */}
          <div className="focus-stats-row">
            <div className="focus-stat-tile tile-red">
              <span className="tile-lbl">SETS × REPS</span>
              <span className="tile-val">{activeExercise.sets_summary}</span>
            </div>
            <div className="focus-stat-tile">
              <span className="tile-lbl">TARGET</span>
              <span className="tile-val">{activeExercise.load_summary}</span>
            </div>
            <button
              type="button"
              className="focus-stat-tile tile-timer"
              onClick={() =>
                onStartRestTimer(activeExercise.name, activeExercise.rest_seconds)
              }
            >
              <span className="tile-lbl">
                <Timer size={11} /> REST TIMER
              </span>
              <span className="tile-val">{activeExercise.rest_display}</span>
            </button>
          </div>

          {/* Set-by-Set Input Table */}
          {activeExercise.category !== 'recovery' && (
            <div className="sets-table-wrap">
              <table className="sets-table">
                <thead>
                  <tr>
                    <th>Set</th>
                    <th>Target</th>
                    <th>Weight (lbs)</th>
                    <th>Reps</th>
                    <th className="th-verify">Done</th>
                  </tr>
                </thead>
                <tbody>
                  {activeExercise.sets.map((setRow) => {
                    const ver = exercisesState[activeExercise.id];
                    const logged =
                      ver?.sets?.[setRow.set_index] ??
                      getDefaultSetState(activeExercise, setRow.set_index);
                    const isSetDone = logged.completed;

                    return (
                      <tr
                        key={setRow.set_index}
                        className={isSetDone ? 'set-row-done' : ''}
                      >
                        <td>
                          <span className="set-badge">
                            {setRow.label ?? `S${setRow.set_index}`}
                          </span>
                        </td>
                        <td>
                          <div className="target-cell">
                            <span className="target-main">
                              {setRow.target_weight_lbs != null
                                ? `${setRow.target_weight_lbs} lbs × ${setRow.target_reps_display}`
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
                                : 'lbs'
                            }
                            className="set-input"
                            value={logged.actual_weight_lbs}
                            onChange={(e) =>
                              onUpdateSetField(
                                activeExercise,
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
                                activeExercise,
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
                              handleSetToggle(
                                activeExercise,
                                setRow.set_index,
                                setRow.is_warmup
                              )
                            }
                            aria-label={`Verify ${setRow.label ?? `Set ${setRow.set_index}`}`}
                          >
                            <Check size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Prev / Verify / Next Controls */}
          <div className="player-bottom-controls">
            <button
              type="button"
              className="nav-step-btn"
              disabled={isFirst}
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft size={18} />
              <span>Prev</span>
            </button>

            <button
              type="button"
              className={`focus-verify-btn ${
                exercisesState[activeExercise.id]?.verified ? 'verified' : ''
              }`}
              onClick={() => handleVerifyAndAdvance(activeExercise)}
            >
              {exercisesState[activeExercise.id]?.verified ? (
                <>
                  <CheckCircle2 size={18} />
                  <span>VERIFIED ✓</span>
                </>
              ) : (
                <>
                  <Circle size={18} />
                  <span>{isLast ? 'VERIFY EXERCISE' : 'VERIFY & NEXT'}</span>
                </>
              )}
            </button>

            {isLast ? (
              <button
                type="button"
                className="nav-step-btn finish-btn"
                onClick={onBackToDashboard}
              >
                <span>Finish</span>
                <Check size={17} />
              </button>
            ) : (
              <button
                type="button"
                className="nav-step-btn"
                onClick={() =>
                  setStepIndex((i) => Math.min(totalSteps - 1, i + 1))
                }
              >
                <span>Next</span>
                <ChevronRight size={18} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* SINGLE CARDIO STEP CARD (When day has Cardio) */}
      {activeCardio && (
        <div
          className={`single-focus-card ${
            cardioState[activeCardio.id]?.verified ? 'is-verified' : ''
          }`}
        >
          <ExerciseVisual exerciseName={activeCardio.title} />

          <div className="focus-header">
            <div className="focus-tags">
              <span className="tag-red">
                {activeCardio.zone === 'Zone2' ? 'ZONE 2 CARDIO' : 'VO2 MAX HIIT'}
              </span>
              {activeCardio.is_optional && (
                <span className="tag-outline">OPTIONAL</span>
              )}
            </div>
            <h2 className="focus-exercise-name">{activeCardio.title}</h2>
            <p className="focus-short-cue">{activeCardio.modalities}</p>
          </div>

          <div className="focus-stats-row">
            <div className="focus-stat-tile tile-red">
              <span className="tile-lbl">DURATION</span>
              <span className="tile-val">{activeCardio.duration_display}</span>
            </div>
            {activeCardio.hr_target_bpm && (
              <div className="focus-stat-tile">
                <span className="tile-lbl">TARGET HR</span>
                <span className="tile-val">
                  {activeCardio.hr_target_bpm[0]}–{activeCardio.hr_target_bpm[1]}{' '}
                  bpm
                </span>
              </div>
            )}
          </div>

          <div className="cardio-inputs-row">
            <label className="cardio-field">
              <span>Modality</span>
              <select
                value={
                  cardioState[activeCardio.id]?.modality ??
                  (activeCardio.zone === 'Zone2'
                    ? 'Step Climber'
                    : 'HIIT Intervals')
                }
                onChange={(e) =>
                  onUpdateCardioField(activeCardio, 'modality', e.target.value)
                }
              >
                {activeCardio.zone === 'Zone2' ? (
                  <>
                    <option value="Step Climber">Step Climber</option>
                    <option value="Easy Jog / Run">Easy Jog / Run</option>
                    <option value="Zone 2 Spin Class">Zone 2 Spin</option>
                    <option value="Incline Walk">Incline Walk</option>
                  </>
                ) : (
                  <>
                    <option value="HIIT Intervals">HIIT Intervals</option>
                    <option value="Gym Spin Class">Spin Class</option>
                    <option value="Row / Bike Sprints">Bike Sprints</option>
                  </>
                )}
              </select>
            </label>

            <label className="cardio-field">
              <span>Minutes</span>
              <input
                type="number"
                value={
                  cardioState[activeCardio.id]?.duration_minutes ??
                  String(activeCardio.duration_minutes)
                }
                onChange={(e) =>
                  onUpdateCardioField(
                    activeCardio,
                    'duration_minutes',
                    e.target.value
                  )
                }
              />
            </label>

            <label className="cardio-field">
              <span>Avg HR</span>
              <input
                type="number"
                value={
                  cardioState[activeCardio.id]?.avg_hr_bpm ??
                  (activeCardio.hr_target_bpm
                    ? String(activeCardio.hr_target_bpm[0] + 7)
                    : '134')
                }
                onChange={(e) =>
                  onUpdateCardioField(activeCardio, 'avg_hr_bpm', e.target.value)
                }
              />
            </label>
          </div>

          <div className="player-bottom-controls">
            <button
              type="button"
              className="nav-step-btn"
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft size={18} />
              <span>Prev</span>
            </button>

            <button
              type="button"
              className={`focus-verify-btn ${
                cardioState[activeCardio.id]?.verified ? 'verified' : ''
              }`}
              onClick={() => onToggleVerifyCardio(activeCardio)}
            >
              {cardioState[activeCardio.id]?.verified ? (
                <>
                  <CheckCircle2 size={18} />
                  <span>CARDIO VERIFIED ✓</span>
                </>
              ) : (
                <>
                  <Circle size={18} />
                  <span>VERIFY CARDIO</span>
                </>
              )}
            </button>

            <button
              type="button"
              className="nav-step-btn finish-btn"
              onClick={onBackToDashboard}
            >
              <span>Finish</span>
              <Check size={17} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
