import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  HeartPulse,
  RotateCcw,
  Timer,
  X,
} from 'lucide-react';
import { getSubstituteOptions } from '../data/substitutions';
import {
  CardioPrescription,
  CardioVerification,
  DayWorkout,
  ExercisePrescription,
  ExerciseSubstitution,
  ExerciseVerification,
  LoggedSetState,
} from '../types/workout';
import { ExerciseVisual } from './ExerciseVisual';

interface SingleWorkoutPlayerProps {
  day: DayWorkout;
  weekdayLabel: string;
  exercisesState: Record<string, ExerciseVerification>;
  substitutionsState: Record<string, ExerciseSubstitution>;
  cardioState: Record<string, CardioVerification>;
  getRecommendedSetWeightLbs: (
    exercise: ExercisePrescription,
    setIndex: number
  ) => number | null;
  getDefaultSetState: (
    exercise: ExercisePrescription,
    setIndex: number
  ) => LoggedSetState;
  onSetSubstitution: (
    exercise: ExercisePrescription,
    sub: ExerciseSubstitution | null
  ) => void;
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

function formatRecWeight(lbs: number | null, exName: string): string {
  if (lbs === null) return 'BW';
  if (lbs === 0) return 'BW';
  const lower = exName.toLowerCase();
  if (
    (lower.includes('pull-up') ||
      lower.includes('chin-up') ||
      lower.includes('weighted tricep dips')) &&
    lbs <= 90
  ) {
    return `+${lbs} lb`;
  }
  return `${lbs} lb`;
}

function shortSetLabel(label: string | undefined, idx: number): string {
  if (!label) return `S${idx}`;
  if (label.toLowerCase().startsWith('warm-up')) {
    const num = label.replace(/[^0-9]/g, '');
    return num ? `WU${num}` : 'WU';
  }
  if (label.toLowerCase().startsWith('ramp')) {
    const num = label.replace(/[^0-9]/g, '');
    return `R${num || idx}`;
  }
  if (label.toLowerCase().startsWith('set')) {
    const num = label.replace(/[^0-9]/g, '');
    return `S${num || idx}`;
  }
  return label;
}

export const SingleWorkoutPlayer: React.FC<SingleWorkoutPlayerProps> = ({
  day,
  weekdayLabel,
  exercisesState,
  substitutionsState,
  cardioState,
  getRecommendedSetWeightLbs,
  getDefaultSetState,
  onSetSubstitution,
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

  const findInitialStep = () => {
    const firstUnverified = day.exercises.findIndex(
      (ex) => !exercisesState[ex.id]?.verified
    );
    return firstUnverified >= 0 ? firstUnverified : 0;
  };

  const [stepIndex, setStepIndex] = useState<number>(findInitialStep);
  const [swapOpen, setSwapOpen] = useState<boolean>(false);
  const [customSubName, setCustomSubName] = useState<string>('');
  const [customSubWeight, setCustomSubWeight] = useState<string>('');

  useEffect(() => {
    setStepIndex(findInitialStep());
    setSwapOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day.session_id]);

  useEffect(() => {
    setSwapOpen(false);
    setCustomSubName('');
    setCustomSubWeight('');
  }, [stepIndex]);

  const safeIndex = Math.min(Math.max(0, stepIndex), totalSteps - 1);
  const isCardioStep = hasCardio && safeIndex === day.exercises.length;
  const activeExercise = !isCardioStep ? day.exercises[safeIndex] : null;
  const activeCardio = isCardioStep ? day.cardio! : null;

  const activeSub = activeExercise
    ? substitutionsState[activeExercise.id]
    : undefined;
  const effectiveName = activeSub
    ? activeSub.name
    : activeExercise?.name ?? '';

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
      onStartRestTimer(effectiveName, exercise.rest_seconds);
    }
  };

  const handleVerifyAndAdvance = (exercise: ExercisePrescription) => {
    const alreadyVerified = exercisesState[exercise.id]?.verified ?? false;
    onToggleVerifyExercise(exercise);
    if (!alreadyVerified && !isLast) {
      window.setTimeout(() => {
        setStepIndex((i) => Math.min(totalSteps - 1, i + 1));
      }, 240);
    }
  };

  const handleApplyCustomSub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeExercise || !customSubName.trim()) return;
    const parsedLbs = parseFloat(customSubWeight);
    onSetSubstitution(activeExercise, {
      name: customSubName.trim(),
      recommendedWorkingLbs: Number.isNaN(parsedLbs) ? null : parsedLbs,
    });
    setSwapOpen(false);
    setCustomSubName('');
    setCustomSubWeight('');
  };

  const substituteOptions = activeExercise
    ? getSubstituteOptions(activeExercise)
    : [];

  return (
    <div className="player-wrap">
      {/* Compact Session Strip + Stepper Dots */}
      <div className="player-compact-bar">
        <div className="player-session-tag">
          W{day.week_number} · {weekdayLabel} · <strong>{day.title}</strong>
        </div>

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
                {done ? <Check size={12} /> : idx + 1}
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
              <HeartPulse size={12} />
            </button>
          )}
        </div>
      </div>

      {/* SINGLE EXERCISE FOCUS CARD — Fits 100% Inside One Screen */}
      {activeExercise && (
        <div
          className={`single-focus-card ${
            exercisesState[activeExercise.id]?.verified ? 'is-verified' : ''
          }`}
        >
          {/* OVERLAY SUBSTITUTE MODAL INSIDE CARD (Never pushes screen height!) */}
          {swapOpen && (
            <div className="substitute-overlay-sheet">
              <div className="sub-overlay-header">
                <span>SUBSTITUTE EXERCISE</span>
                <div className="sub-overlay-actions">
                  {activeSub && (
                    <button
                      type="button"
                      className="reset-sub-link"
                      onClick={() => {
                        onSetSubstitution(activeExercise, null);
                        setSwapOpen(false);
                      }}
                    >
                      <RotateCcw size={11} /> Reset Original
                    </button>
                  )}
                  <button
                    type="button"
                    className="sub-close-btn"
                    onClick={() => setSwapOpen(false)}
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              <div className="sub-options-scroll">
                {substituteOptions.map((opt) => {
                  const isCurrentSub = activeSub?.name === opt.name;
                  return (
                    <button
                      key={opt.name}
                      type="button"
                      className={`sub-option-btn ${
                        isCurrentSub ? 'selected' : ''
                      }`}
                      onClick={() => {
                        onSetSubstitution(activeExercise, {
                          name: opt.name,
                          recommendedWorkingLbs: opt.recommendedWorkingLbs,
                          unitHint: opt.unitHint,
                        });
                        setSwapOpen(false);
                      }}
                    >
                      <div className="sub-opt-main">
                        <span className="sub-opt-name">{opt.name}</span>
                        <span className="sub-opt-reason">{opt.reason}</span>
                      </div>
                      <span className="sub-opt-lbs">
                        {opt.recommendedWorkingLbs != null
                          ? formatRecWeight(
                              opt.recommendedWorkingLbs,
                              opt.name
                            )
                          : 'BW'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <form
                className="custom-sub-form"
                onSubmit={handleApplyCustomSub}
              >
                <input
                  type="text"
                  placeholder="Custom exercise..."
                  value={customSubName}
                  onChange={(e) => setCustomSubName(e.target.value)}
                  className="custom-sub-input"
                />
                <input
                  type="number"
                  inputMode="decimal"
                  step="2.5"
                  placeholder="Rec lb"
                  value={customSubWeight}
                  onChange={(e) => setCustomSubWeight(e.target.value)}
                  className="custom-sub-lbs-input"
                />
                <button type="submit" className="custom-sub-apply">
                  Use
                </button>
              </form>
            </div>
          )}

          {/* TOP HERO: Animated Motion Graph + Exercise Title & Quick Pills */}
          <div className="focus-hero-split">
            <div className="focus-hero-visual">
              <ExerciseVisual exerciseName={effectiveName} />
            </div>

            <div className="focus-hero-meta">
              <div className="focus-tags-bar">
                <div className="focus-tags">
                  <span className="tag-step">
                    {safeIndex + 1}/{day.exercises.length}
                  </span>
                  {activeExercise.is_primary_bench && (
                    <span className="tag-red">BENCH</span>
                  )}
                  {activeSub && <span className="tag-red">SWAPPED</span>}
                  {activeExercise.is_optional && (
                    <span className="tag-outline">OPT</span>
                  )}
                </div>

                {activeExercise.category !== 'recovery' && (
                  <button
                    type="button"
                    className="swap-trigger-btn"
                    onClick={() => setSwapOpen(true)}
                  >
                    <ArrowLeftRight size={12} />
                    <span>Swap</span>
                  </button>
                )}
              </div>

              <h2 className="focus-exercise-name">{effectiveName}</h2>

              {activeSub && (
                <button
                  type="button"
                  className="reset-sub-inline"
                  onClick={() => onSetSubstitution(activeExercise, null)}
                >
                  <RotateCcw size={10} /> Reset to {activeExercise.name}
                </button>
              )}

              <div className="hero-quick-chips">
                <span className="quick-chip chip-red">
                  {activeExercise.sets_summary}
                </span>
                <button
                  type="button"
                  className="quick-chip chip-timer"
                  onClick={() =>
                    onStartRestTimer(effectiveName, activeExercise.rest_seconds)
                  }
                >
                  <Timer size={11} />
                  <span>{activeExercise.rest_display}</span>
                </button>
              </div>
            </div>
          </div>

          {/* UP-TOP RECOMMENDED WEIGHT PER SET RIBBON */}
          {activeExercise.category !== 'recovery' && (
            <div className="rec-ribbon">
              <span className="rec-ribbon-lbl">REC LBS</span>
              <div className="rec-ribbon-pills">
                {activeExercise.sets.map((s) => {
                  const recLbs = getRecommendedSetWeightLbs(
                    activeExercise,
                    s.set_index
                  );
                  const isSetDone =
                    exercisesState[activeExercise.id]?.sets?.[s.set_index]
                      ?.completed ?? false;
                  return (
                    <button
                      key={s.set_index}
                      type="button"
                      className={`rec-mini-pill ${
                        isSetDone ? 'is-done' : ''
                      }`}
                      onClick={() => {
                        if (recLbs != null) {
                          onUpdateSetField(
                            activeExercise,
                            s.set_index,
                            'actual_weight_lbs',
                            String(recLbs)
                          );
                        }
                      }}
                    >
                      <span className="rmp-set">
                        {shortSetLabel(s.label, s.set_index)}
                      </span>
                      <span className="rmp-lbs">
                        {formatRecWeight(recLbs, effectiveName)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* AUTO-FITTING FLEX SET ROWS (Never Overflows Viewport!) */}
          {activeExercise.category !== 'recovery' ? (
            <div className="sets-flex-box">
              <div className="sets-grid-head">
                <span>SET</span>
                <span>TARGET</span>
                <span>LBS</span>
                <span>REPS</span>
                <span className="align-r">✓</span>
              </div>

              <div className="sets-rows-stack">
                {activeExercise.sets.map((setRow) => {
                  const ver = exercisesState[activeExercise.id];
                  const logged =
                    ver?.sets?.[setRow.set_index] ??
                    getDefaultSetState(activeExercise, setRow.set_index);
                  const isSetDone = logged.completed;
                  const recLbs = getRecommendedSetWeightLbs(
                    activeExercise,
                    setRow.set_index
                  );

                  return (
                    <div
                      key={setRow.set_index}
                      className={`set-grid-row ${isSetDone ? 'row-done' : ''}`}
                    >
                      <span className="set-badge-compact">
                        {shortSetLabel(setRow.label, setRow.set_index)}
                      </span>

                      <span className="set-target-compact">
                        {formatRecWeight(recLbs, effectiveName)} ×{' '}
                        {setRow.target_reps_display}
                      </span>

                      <input
                        type="number"
                        inputMode="decimal"
                        step="2.5"
                        placeholder={recLbs != null ? String(recLbs) : 'lbs'}
                        className="set-input-compact"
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

                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        placeholder={setRow.target_reps_display}
                        className="set-input-compact"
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

                      <div className="align-r">
                        <button
                          type="button"
                          className={`set-check-compact ${
                            isSetDone ? 'done' : ''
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
                          <Check size={15} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="recovery-center-note">
              <p>{activeExercise.execution_cue}</p>
            </div>
          )}

          {/* FIXED BOTTOM ACTION ROW */}
          <div className="player-bottom-controls">
            <button
              type="button"
              className="nav-step-btn"
              disabled={isFirst}
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft size={17} />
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
                  <CheckCircle2 size={17} />
                  <span>VERIFIED ✓</span>
                </>
              ) : (
                <>
                  <Circle size={17} />
                  <span>{isLast ? 'VERIFY' : 'VERIFY & NEXT'}</span>
                </>
              )}
            </button>

            {isLast ? (
              <button
                type="button"
                className="nav-step-btn finish-btn"
                onClick={onBackToDashboard}
              >
                <span>Done</span>
                <Check size={16} />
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
                <ChevronRight size={17} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* SINGLE CARDIO STEP CARD — Also Locked Inside Single Screen */}
      {activeCardio && (
        <div
          className={`single-focus-card ${
            cardioState[activeCardio.id]?.verified ? 'is-verified' : ''
          }`}
        >
          <div className="focus-hero-split">
            <div className="focus-hero-visual">
              <ExerciseVisual exerciseName={activeCardio.title} />
            </div>

            <div className="focus-hero-meta">
              <div className="focus-tags">
                <span className="tag-red">
                  {activeCardio.zone === 'Zone2' ? 'ZONE 2' : 'VO2 MAX HIIT'}
                </span>
                {activeCardio.is_optional && (
                  <span className="tag-outline">OPT</span>
                )}
              </div>
              <h2 className="focus-exercise-name">{activeCardio.title}</h2>
              <div className="hero-quick-chips">
                <span className="quick-chip chip-red">
                  {activeCardio.duration_display}
                </span>
                {activeCardio.hr_target_bpm && (
                  <span className="quick-chip">
                    {activeCardio.hr_target_bpm[0]}–
                    {activeCardio.hr_target_bpm[1]} bpm
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="cardio-compact-fields">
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

            <div className="cardio-two-nums">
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
                <span>Avg HR (bpm)</span>
                <input
                  type="number"
                  value={
                    cardioState[activeCardio.id]?.avg_hr_bpm ??
                    (activeCardio.hr_target_bpm
                      ? String(activeCardio.hr_target_bpm[0] + 7)
                      : '134')
                  }
                  onChange={(e) =>
                    onUpdateCardioField(
                      activeCardio,
                      'avg_hr_bpm',
                      e.target.value
                    )
                  }
                />
              </label>
            </div>
          </div>

          <div className="player-bottom-controls">
            <button
              type="button"
              className="nav-step-btn"
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft size={17} />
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
                  <CheckCircle2 size={17} />
                  <span>VERIFIED ✓</span>
                </>
              ) : (
                <>
                  <Circle size={17} />
                  <span>VERIFY CARDIO</span>
                </>
              )}
            </button>

            <button
              type="button"
              className="nav-step-btn finish-btn"
              onClick={onBackToDashboard}
            >
              <span>Done</span>
              <Check size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
