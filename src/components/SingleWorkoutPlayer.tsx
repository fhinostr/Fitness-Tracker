import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  HeartPulse,
  Play,
  RotateCcw,
  Search,
  SkipForward,
  SlidersHorizontal,
  Timer,
  X,
} from 'lucide-react';
import {
  getAllExerciseBank,
  getSubstituteOptions,
} from '../data/substitutions';
import {
  CardioPrescription,
  CardioVerification,
  DayWorkout,
  ExercisePrescription,
  ExerciseSubstitution,
  ExerciseVerification,
  LoggedSetState,
} from '../types/workout';
import {
  computeExerciseProgression,
  computePostWorkoutMilestones,
} from '../utils/autoProgression';
import { ExerciseVisual } from './ExerciseVisual';
import { PostWorkoutSummaryModal } from './PostWorkoutSummaryModal';

interface SingleWorkoutPlayerProps {
  day: DayWorkout;
  allDays: DayWorkout[];
  workoutStartedAt: number | null;
  weekdayLabel: string;
  exercisesState: Record<string, ExerciseVerification>;
  substitutionsState: Record<string, ExerciseSubstitution>;
  exerciseOrdersState?: Record<string, string[]>;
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
  onSetDayExerciseOrder?: (sessionId: string, orderedIds: string[]) => void;
  onCompleteExercise: (
    exercise: ExercisePrescription,
    overrides?: Record<number, { weightLbs?: number | null; reps?: number }>
  ) => void;
  onSkipExercise: (exercise: ExercisePrescription) => void;
  onSkipCardio: (cardio: CardioPrescription) => void;
  onUpdateSetField: (
    exercise: ExercisePrescription,
    setIndex: number,
    field: 'actual_weight_lbs' | 'actual_reps',
    value: string
  ) => void;
  onCompleteCardio: (cardio: CardioPrescription) => void;
  onUpdateCardioField: (
    cardio: CardioPrescription,
    field: 'modality' | 'duration_minutes' | 'avg_hr_bpm',
    value: string
  ) => void;
  onStartRestTimer: (exerciseName: string, seconds: number) => void;
  onBackToDashboard: () => void;
  onBackToHub?: () => void;
  onOpenProgramSettings: () => void;
}

function isPlateLoadedExercise(name: string): boolean {
  const lower = name.toLowerCase();
  if (lower.includes('plate')) return true;

  const nonPlateKeywords = [
    'dumbbell',
    'db ',
    'cable',
    'band',
    'bodyweight',
    'push-up',
    'pushup',
    'pull-up',
    'pullup',
    'chin-up',
    'dip',
    'plank',
    'crunch',
    'kettlebell',
    'goblet',
    'pec deck',
    'leg extension',
    'leg curl',
    'adductor',
    'abductor',
    'pulldown',
    'face pull',
    'lateral raise',
    'tricep pushdown',
    'rope ',
  ];
  if (nonPlateKeywords.some((kw) => lower.includes(kw))) {
    return false;
  }

  const plateKeywords = [
    'barbell',
    'bench press',
    'incline press',
    'decline press',
    'floor press',
    'squat',
    'hack',
    'pendulum',
    'leg press',
    'deadlift',
    'rdl',
    'romanian',
    'hip thrust',
    'smith',
    't-bar',
    't bar',
    'seal row',
    'pendlay',
    'meadows',
    'ohp',
    'overhead press',
    'military press',
    'push press',
    'ez-bar',
    'ez bar',
    'skullcrusher',
    'preacher',
    'landmine',
    'trap bar',
    'shrug',
    'calf',
    'row',
    'chest press',
    'shoulder press',
  ];
  return plateKeywords.some((kw) => lower.includes(kw));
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
  allDays,
  workoutStartedAt,
  weekdayLabel,
  exercisesState,
  substitutionsState,
  exerciseOrdersState,
  cardioState,
  getRecommendedSetWeightLbs,
  getDefaultSetState,
  onSetSubstitution,
  onSetDayExerciseOrder,
  onCompleteExercise,
  onSkipExercise,
  onSkipCardio,
  onUpdateSetField,
  onCompleteCardio,
  onUpdateCardioField,
  onStartRestTimer,
  onBackToDashboard,
  onBackToHub,
  onOpenProgramSettings,
}) => {
  const orderedExercises = useMemo(() => {
    const orderIds = exerciseOrdersState?.[day.session_id];
    if (!orderIds || orderIds.length === 0) return day.exercises;
    const rank = new Map<string, number>();
    orderIds.forEach((id, idx) => rank.set(id, idx));
    return [...day.exercises].sort((a, b) => {
      const ra = rank.has(a.id) ? rank.get(a.id)! : 9999;
      const rb = rank.has(b.id) ? rank.get(b.id)! : 9999;
      return ra - rb;
    });
  }, [day.exercises, day.session_id, exerciseOrdersState]);

  const hasCardio = Boolean(day.cardio);
  const totalSteps = orderedExercises.length + (hasCardio ? 1 : 0);

  const findInitialStep = (list = orderedExercises) => {
    const firstPending = list.findIndex(
      (ex) =>
        !exercisesState[ex.id]?.verified && !exercisesState[ex.id]?.skipped
    );
    return firstPending >= 0 ? firstPending : 0;
  };

  const [viewMode, setViewMode] = useState<'overview' | 'player'>('overview');
  const [stepIndex, setStepIndex] = useState<number>(() => findInitialStep());
  const [swapTargetExercise, setSwapTargetExercise] =
    useState<ExercisePrescription | null>(null);
  const [bankSearch, setBankSearch] = useState<string>('');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [summaryOpen, setSummaryOpen] = useState<boolean>(false);
  const [summaryDurationMin, setSummaryDurationMin] = useState<number>(1);
  const [plateMode, setPlateMode] = useState<'+' | '-'>('+');
  const [focusedSetIndex, setFocusedSetIndex] = useState<number | null>(null);
  const sessionStartRef = useRef<number>(Date.now());
  const lineupRowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stepperBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setViewMode('overview');
    setStepIndex(findInitialStep());
    setSwapTargetExercise(null);
    setBankSearch('');
    setSummaryOpen(false);
    setFocusedSetIndex(null);
    sessionStartRef.current = Date.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day.session_id]);

  useEffect(() => {
    setSwapTargetExercise(null);
    setBankSearch('');
    setFocusedSetIndex(null);
  }, [stepIndex]);

  const safeIndex = Math.min(Math.max(0, stepIndex), totalSteps - 1);
  const isCardioStep = hasCardio && safeIndex === orderedExercises.length;
  const activeExercise = !isCardioStep ? orderedExercises[safeIndex] : null;
  const activeCardio = isCardioStep ? day.cardio! : null;

  useEffect(() => {
    if (viewMode !== 'player' || !stepperBarRef.current) return;
    const activePill = stepperBarRef.current.querySelector(
      '.step-dot-pill.active'
    ) as HTMLElement | null;
    if (activePill) {
      activePill.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [safeIndex, viewMode]);

  const moveExerciseOrder = (fromIdx: number, toIdx: number) => {
    if (
      fromIdx === toIdx ||
      fromIdx < 0 ||
      toIdx < 0 ||
      fromIdx >= orderedExercises.length ||
      toIdx >= orderedExercises.length
    ) {
      return;
    }
    const nextIds = orderedExercises.map((ex) => ex.id);
    const [moved] = nextIds.splice(fromIdx, 1);
    nextIds.splice(toIdx, 0, moved);
    onSetDayExerciseOrder?.(day.session_id, nextIds);
  };

  useEffect(() => {
    if (dragIndex === null) return;
    const handlePointerMove = (e: PointerEvent) => {
      const y = e.clientY;
      for (let i = 0; i < lineupRowRefs.current.length; i++) {
        if (i === dragIndex) continue;
        const el = lineupRowRefs.current[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        if ((i < dragIndex && y < midY) || (i > dragIndex && y > midY)) {
          moveExerciseOrder(dragIndex, i);
          setDragIndex(i);
          break;
        }
      }
    };
    const handlePointerUp = () => setDragIndex(null);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragIndex, orderedExercises]);

  const activeSub = activeExercise
    ? substitutionsState[activeExercise.id]
    : undefined;
  const effectiveName = activeSub
    ? activeSub.name
    : activeExercise?.name ?? '';

  const isFirst = safeIndex === 0;
  const isLast = safeIndex === totalSteps - 1;

  const openPostWorkoutSummary = () => {
    const startMs = workoutStartedAt ?? sessionStartRef.current;
    const mins = Math.max(
      1,
      Math.round((Date.now() - startMs) / 60000)
    );
    setSummaryDurationMin(mins);
    setSummaryOpen(true);
  };

  // Hitting NEXT (or FINISH) automatically verifies & saves the exercise!
  const handleNextOrFinishExercise = (exercise: ExercisePrescription) => {
    const overrides: Record<number, { weightLbs?: number | null; reps?: number }> = {};
    if (activeProgression && activeProgression.lastSessionLabel) {
      for (const s of exercise.sets) {
        if (!s.is_warmup) {
          overrides[s.set_index] = {
            weightLbs: activeProgression.recommendedWeightLbs,
            reps: activeProgression.recommendedReps,
          };
        } else if (
          activeProgression.recommendedWeightLbs != null &&
          activeProgression.recommendedWeightLbs > 0
        ) {
          overrides[s.set_index] = {
            weightLbs:
              Math.round((activeProgression.recommendedWeightLbs * 0.6) / 5) * 5,
          };
        }
      }
    }
    onCompleteExercise(exercise, overrides);
    if (isLast) {
      window.setTimeout(() => {
        openPostWorkoutSummary();
      }, 220);
    } else {
      setStepIndex((i) => Math.min(totalSteps - 1, i + 1));
    }
  };

  const handleNextOrFinishCardio = (cardio: CardioPrescription) => {
    onCompleteCardio(cardio);
    window.setTimeout(() => {
      openPostWorkoutSummary();
    }, 220);
  };

  const advanceOrFinish = () => {
    if (isLast) {
      window.setTimeout(() => {
        openPostWorkoutSummary();
      }, 180);
    } else {
      setStepIndex((i) => Math.min(totalSteps - 1, i + 1));
    }
  };

  const handleSkipExercise = (exercise: ExercisePrescription) => {
    onSkipExercise(exercise);
    advanceOrFinish();
  };

  const handleSkipCardio = (cardio: CardioPrescription) => {
    onSkipCardio(cardio);
    advanceOrFinish();
  };

  const exerciseBank = useMemo(() => getAllExerciseBank(allDays), [allDays]);

  const swapSuggestedOptions = useMemo(
    () => (swapTargetExercise ? getSubstituteOptions(swapTargetExercise) : []),
    [swapTargetExercise]
  );

  const filteredBankOptions = useMemo(() => {
    if (!swapTargetExercise) return [];
    const q = bankSearch.trim().toLowerCase();
    const suggestedNames = new Set(
      swapSuggestedOptions.map((o) => o.name.toLowerCase())
    );
    return exerciseBank.filter((item) => {
      if (suggestedNames.has(item.name.toLowerCase()) && !q) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q);
    });
  }, [bankSearch, exerciseBank, swapSuggestedOptions, swapTargetExercise]);

  const hasAnyLoggedProgress = orderedExercises.some(
    (ex) =>
      exercisesState[ex.id]?.verified ||
      Object.values(exercisesState[ex.id]?.sets ?? {}).some((s) => s.completed)
  );

  const activeProgression = useMemo(() => {
    if (!activeExercise) return null;
    const firstWorking =
      activeExercise.sets.find((s) => !s.is_warmup) ?? activeExercise.sets[0];
    const fallbackWeight = firstWorking
      ? getRecommendedSetWeightLbs(activeExercise, firstWorking.set_index)
      : null;
    return computeExerciseProgression({
      exercise: activeExercise,
      currentDay: day,
      allDays,
      exercisesState,
      substitutionsState,
      fallbackWeightLbs: fallbackWeight,
    });
  }, [
    activeExercise,
    allDays,
    day,
    exercisesState,
    getRecommendedSetWeightLbs,
    substitutionsState,
  ]);

  const postWorkoutMilestones = useMemo(() => {
    if (!summaryOpen) return [];
    return computePostWorkoutMilestones({
      currentDay: day,
      allDays,
      exercisesState,
      substitutionsState,
    });
  }, [allDays, day, exercisesState, substitutionsState, summaryOpen]);

  const renderSwapModal = () => {
    if (!swapTargetExercise) return null;
    const currentSub = substitutionsState[swapTargetExercise.id];
    const q = bankSearch.trim().toLowerCase();
    const matchingSuggested = q
      ? swapSuggestedOptions.filter((o) =>
          o.name.toLowerCase().includes(q)
        )
      : swapSuggestedOptions;

    return (
      <div className="substitute-overlay-sheet lineup-swap-sheet">
        <div className="sub-overlay-header">
          <span>SWAP FROM EXERCISE BANK</span>
          <div className="sub-overlay-actions">
            {currentSub && (
              <button
                type="button"
                className="reset-sub-link"
                onClick={() => {
                  onSetSubstitution(swapTargetExercise, null);
                  setSwapTargetExercise(null);
                  setBankSearch('');
                }}
              >
                <RotateCcw size={11} /> Reset Original
              </button>
            )}
            <button
              type="button"
              className="sub-close-btn"
              onClick={() => {
                setSwapTargetExercise(null);
                setBankSearch('');
              }}
            >
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="bank-search-wrap">
          <Search size={14} className="bank-search-icon" />
          <input
            type="text"
            value={bankSearch}
            onChange={(e) => setBankSearch(e.target.value)}
            placeholder="Look up exercise (e.g. plate, machine, press)..."
            className="bank-search-input"
            autoFocus
          />
          {bankSearch && (
            <button
              type="button"
              className="bank-search-clear"
              onClick={() => setBankSearch('')}
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="sub-options-scroll">
          {matchingSuggested.length > 0 && (
            <>
              <div className="bank-section-lbl">SUGGESTED SWAPS</div>
              {matchingSuggested.map((opt) => {
                const isCurrentSub = currentSub?.name === opt.name;
                return (
                  <button
                    key={`sug-${opt.name}`}
                    type="button"
                    className={`sub-option-btn sub-option-with-cartoon ${
                      isCurrentSub ? 'selected' : ''
                    }`}
                    onClick={() => {
                      onSetSubstitution(swapTargetExercise, {
                        name: opt.name,
                        recommendedWorkingLbs: opt.recommendedWorkingLbs,
                        unitHint: opt.unitHint,
                      });
                      setSwapTargetExercise(null);
                      setBankSearch('');
                    }}
                  >
                    <div className="sub-opt-cartoon">
                      <ExerciseVisual exerciseName={opt.name} compact />
                    </div>
                    <div className="sub-opt-main">
                      <span className="sub-opt-name">{opt.name}</span>
                      <span className="sub-opt-reason">{opt.reason}</span>
                    </div>
                    <span className="sub-opt-lbs">
                      {opt.recommendedWorkingLbs != null
                        ? formatRecWeight(opt.recommendedWorkingLbs, opt.name)
                        : 'BW'}
                    </span>
                  </button>
                );
              })}
            </>
          )}

          {filteredBankOptions.length > 0 && (
            <>
              <div className="bank-section-lbl">EXERCISE BANK</div>
              {filteredBankOptions.map((item) => {
                const isCurrentSub = currentSub?.name === item.name;
                return (
                  <button
                    key={`bank-${item.name}`}
                    type="button"
                    className={`sub-option-btn sub-option-with-cartoon ${
                      isCurrentSub ? 'selected' : ''
                    }`}
                    onClick={() => {
                      onSetSubstitution(swapTargetExercise, {
                        name: item.name,
                        recommendedWorkingLbs: item.recommendedWorkingLbs,
                        unitHint: item.unitHint,
                      });
                      setSwapTargetExercise(null);
                      setBankSearch('');
                    }}
                  >
                    <div className="sub-opt-cartoon">
                      <ExerciseVisual exerciseName={item.name} compact />
                    </div>
                    <div className="sub-opt-main">
                      <span className="sub-opt-name">{item.name}</span>
                      {item.unitHint && (
                        <span className="sub-opt-reason">{item.unitHint}</span>
                      )}
                    </div>
                    <span className="sub-opt-lbs">
                      {item.recommendedWorkingLbs != null
                        ? formatRecWeight(item.recommendedWorkingLbs, item.name)
                        : 'BW'}
                    </span>
                  </button>
                );
              })}
            </>
          )}

          {matchingSuggested.length === 0 && filteredBankOptions.length === 0 && (
            <div className="bank-empty-msg">
              No exercises in the bank match &ldquo;{bankSearch}&rdquo;.
            </div>
          )}
        </div>
      </div>
    );
  };

  if (viewMode === 'overview') {
    return (
      <div className="player-wrap">
        <div className="player-compact-bar">
          <div className="player-session-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
              {onBackToHub && (
                <button
                  type="button"
                  className="player-plan-btn"
                  onClick={onBackToHub}
                  title="Back to Workout Hub"
                >
                  <ChevronLeft size={13} />
                </button>
              )}
              <div className="player-session-tag">
                W{day.week_number} · {weekdayLabel} · <strong>{day.title}</strong>
              </div>
            </div>
            <button
              type="button"
              className="player-plan-btn"
              onClick={onOpenProgramSettings}
              title="Change Protocol, Split, Week or Day"
            >
              <SlidersHorizontal size={12} />
              <span>Plan</span>
            </button>
          </div>
        </div>

        <div className="lineup-overview-card">
          <div className="lineup-header">
            <div>
              <h2 className="lineup-title">WORKOUT LINEUP</h2>
              <p className="lineup-sub">
                Drag handles to reorder · Tap Swap to pick from exercise bank
              </p>
            </div>
            <span className="lineup-count-pill">
              {orderedExercises.length} exercises
            </span>
          </div>

          <div className="lineup-list">
            {orderedExercises.map((ex, idx) => {
              const sub = substitutionsState[ex.id];
              const exName = sub ? sub.name : ex.name;
              const isDone = exercisesState[ex.id]?.verified ?? false;
              const isSkipped = !isDone && (exercisesState[ex.id]?.skipped ?? false);
              return (
                <div
                  key={ex.id}
                  ref={(el) => {
                    lineupRowRefs.current[idx] = el;
                  }}
                  className={`lineup-row ${dragIndex === idx ? 'is-dragging' : ''} ${
                    isDone ? 'is-done' : ''
                  }`}
                >
                  <button
                    type="button"
                    className="lineup-drag-handle"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      setDragIndex(idx);
                    }}
                    aria-label={`Reorder ${exName}`}
                    title="Drag to reorder"
                  >
                    <GripVertical size={16} />
                  </button>

                  <span className="lineup-num">{idx + 1}</span>

                  <div className="lineup-info">
                    <div className="lineup-name-row">
                      <span className="lineup-ex-name">{exName}</span>
                      {sub && <span className="lineup-sub-tag">SWAPPED</span>}
                      {isDone && <span className="lineup-done-tag">DONE</span>}
                      {isSkipped && <span className="lineup-skip-tag">SKIPPED</span>}
                    </div>
                    <span className="lineup-ex-meta">
                      {ex.sets_summary} · {ex.rest_display}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="lineup-swap-btn"
                    onClick={() => {
                      setBankSearch('');
                      setSwapTargetExercise(ex);
                    }}
                  >
                    <ArrowLeftRight size={13} />
                    <span>Swap</span>
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="lineup-begin-cta"
            onClick={() => {
              setStepIndex(findInitialStep(orderedExercises));
              setViewMode('player');
            }}
          >
            <Play size={16} fill="currentColor" />
            <span>
              {hasAnyLoggedProgress ? 'CONTINUE WORKOUT' : 'BEGIN WORKOUT'}
            </span>
          </button>
        </div>

        {renderSwapModal()}
      </div>
    );
  }

  return (
    <div className="player-wrap">
      {/* Compact Session Strip + Stepper Dots */}
      <div className="player-compact-bar">
        <div className="player-session-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
            <button
              type="button"
              className="player-plan-btn"
              onClick={() => setViewMode('overview')}
              title="Back to Workout Lineup"
            >
              <ChevronLeft size={13} />
            </button>
            <div className="player-session-tag">
              W{day.week_number} · {weekdayLabel} · <strong>{day.title}</strong>
            </div>
          </div>
          <button
            type="button"
            className="player-plan-btn"
            onClick={onOpenProgramSettings}
            title="Change Protocol, Split, Week or Day"
          >
            <SlidersHorizontal size={12} />
            <span>Plan</span>
          </button>
        </div>

        <div className="stepper-pills-bar" ref={stepperBarRef}>
          {orderedExercises.map((ex, idx) => {
            const done = exercisesState[ex.id]?.verified ?? false;
            const skipped = !done && (exercisesState[ex.id]?.skipped ?? false);
            const active = idx === safeIndex;
            return (
              <button
                key={ex.id}
                type="button"
                className={`step-dot-pill ${active ? 'active' : ''} ${
                  done ? 'done' : ''
                } ${skipped ? 'skipped' : ''}`}
                onClick={() => setStepIndex(idx)}
              >
                {done ? (
                  <Check size={12} />
                ) : skipped ? (
                  <SkipForward size={11} />
                ) : (
                  idx + 1
                )}
              </button>
            );
          })}
          {hasCardio && day.cardio && (
            <button
              type="button"
              className={`step-dot-pill ${isCardioStep ? 'active' : ''} ${
                cardioState[day.cardio.id]?.verified ? 'done' : ''
              } ${
                !cardioState[day.cardio.id]?.verified &&
                cardioState[day.cardio.id]?.skipped
                  ? 'skipped'
                  : ''
              }`}
              onClick={() => setStepIndex(orderedExercises.length)}
              title="Cardio"
            >
              {!cardioState[day.cardio.id]?.verified &&
              cardioState[day.cardio.id]?.skipped ? (
                <SkipForward size={11} />
              ) : (
                <HeartPulse size={12} />
              )}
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
          {/* TOP HERO: Animated Motion Graph + Exercise Title & Quick Pills */}
          <div className="focus-hero-split">
            <div className="focus-hero-visual">
              <ExerciseVisual exerciseName={effectiveName} />
            </div>

            <div className="focus-hero-meta">
              <div className="focus-tags-bar">
                <div className="focus-tags">
                  <span className="tag-step">
                    {safeIndex + 1}/{orderedExercises.length}
                  </span>
                  {activeExercise.is_primary_bench && (
                    <span className="tag-red">BENCH</span>
                  )}
                  {activeSub && <span className="tag-red">SWAPPED</span>}
                  {activeExercise.is_optional && (
                    <span className="tag-outline">OPT</span>
                  )}
                  {!exercisesState[activeExercise.id]?.verified &&
                    exercisesState[activeExercise.id]?.skipped && (
                      <span className="tag-skipped">SKIPPED</span>
                    )}
                </div>

                {activeExercise.category !== 'recovery' && (
                  <button
                    type="button"
                    className="swap-trigger-btn"
                    onClick={() => {
                      setBankSearch('');
                      setSwapTargetExercise(activeExercise);
                    }}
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

          {/* SMART AUTO-PROGRESSION: LAST SESSION vs. TODAY'S TARGET */}
          {activeExercise.category !== 'recovery' && activeProgression && (
            <div className="progression-inline-bar" title={activeProgression.progressionCue}>
              <div className="prog-pill">
                <span className="prog-lbl">Last Session</span>
                <strong>{activeProgression.lastSessionLabel ?? 'First time'}</strong>
              </div>
              <div className="prog-pill target">
                <span className="prog-lbl">Today&apos;s Target</span>
                <strong>{activeProgression.todayTargetLabel}</strong>
              </div>
            </div>
          )}

          {/* UP-TOP RECOMMENDED WEIGHT PER SET RIBBON */}
          {activeExercise.category !== 'recovery' && (
            <div className="rec-ribbon">
              <span className="rec-ribbon-lbl">REC LBS</span>
              <div className="rec-ribbon-pills">
                {activeExercise.sets.map((s) => {
                  const staticRec = getRecommendedSetWeightLbs(
                    activeExercise,
                    s.set_index
                  );
                  const recLbs =
                    activeProgression?.lastSessionLabel &&
                    activeProgression.recommendedWeightLbs !== undefined
                      ? s.is_warmup
                        ? activeProgression.recommendedWeightLbs &&
                          activeProgression.recommendedWeightLbs > 0
                          ? Math.round(
                              (activeProgression.recommendedWeightLbs * 0.6) / 5
                            ) * 5
                          : staticRec
                        : activeProgression.recommendedWeightLbs
                      : staticRec;
                  return (
                    <button
                      key={s.set_index}
                      type="button"
                      className="rec-mini-pill"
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

          {/* AUTO-FITTING 4-COLUMN SET INPUT ROWS (Zero Per-Set Checkboxes!) */}
          {activeExercise.category !== 'recovery' ? (
            <div className="sets-flex-box">
              {isPlateLoadedExercise(effectiveName) &&
                activeExercise.sets.length > 0 && (() => {
                  const targetSetObj =
                    activeExercise.sets.find(
                      (s) => s.set_index === focusedSetIndex
                    ) ??
                    activeExercise.sets.find((s) => !s.is_warmup) ??
                    activeExercise.sets[0];

                  const getCurrentWeightForSet = (sIdx: number): number => {
                    const ver = exercisesState[activeExercise.id];
                    const hasSaved = Boolean(ver?.sets?.[sIdx]);
                    const staticRec = getRecommendedSetWeightLbs(
                      activeExercise,
                      sIdx
                    );
                    const setMeta = activeExercise.sets.find(
                      (s) => s.set_index === sIdx
                    );
                    const recLbs =
                      activeProgression?.lastSessionLabel &&
                      activeProgression.recommendedWeightLbs !== undefined
                        ? setMeta?.is_warmup
                          ? activeProgression.recommendedWeightLbs &&
                            activeProgression.recommendedWeightLbs > 0
                            ? Math.round(
                                (activeProgression.recommendedWeightLbs * 0.6) /
                                  5
                              ) * 5
                            : staticRec
                          : activeProgression.recommendedWeightLbs
                        : staticRec;
                    const defState = getDefaultSetState(activeExercise, sIdx);
                    const savedVal = ver?.sets?.[sIdx]?.actual_weight_lbs ?? '';
                    const rawStr =
                      hasSaved && savedVal !== ''
                        ? savedVal
                        : recLbs != null
                        ? String(recLbs)
                        : defState.actual_weight_lbs;
                    const parsed = parseFloat(rawStr);
                    return Number.isFinite(parsed) ? parsed : 0;
                  };

                  const handleApplyPlate = (plateLbs: number) => {
                    const current = getCurrentWeightForSet(
                      targetSetObj.set_index
                    );
                    const delta = plateMode === '+' ? plateLbs : -plateLbs;
                    const next = Math.max(
                      0,
                      Math.round((current + delta) * 10) / 10
                    );
                    onUpdateSetField(
                      activeExercise,
                      targetSetObj.set_index,
                      'actual_weight_lbs',
                      String(next)
                    );
                  };

                  const cycleTargetSet = () => {
                    const idx = activeExercise.sets.findIndex(
                      (s) => s.set_index === targetSetObj.set_index
                    );
                    const nextSet =
                      activeExercise.sets[
                        (idx + 1) % activeExercise.sets.length
                      ];
                    if (nextSet) setFocusedSetIndex(nextSet.set_index);
                  };

                  return (
                    <div
                      className="plate-mod-bar"
                      aria-label="Plate weight modifier"
                    >
                      <button
                        type="button"
                        className="plate-set-chip"
                        onClick={cycleTargetSet}
                        title="Tap to switch target set"
                      >
                        {shortSetLabel(
                          targetSetObj.label,
                          targetSetObj.set_index
                        )}
                      </button>

                      <div
                        className="plate-sign-group"
                        role="group"
                        aria-label="Add or subtract plate weight"
                      >
                        <button
                          type="button"
                          className={`plate-sign-btn ${
                            plateMode === '+' ? 'active' : ''
                          }`}
                          onClick={() => setPlateMode('+')}
                          aria-label="Add plate weight"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          className={`plate-sign-btn ${
                            plateMode === '-' ? 'active' : ''
                          }`}
                          onClick={() => setPlateMode('-')}
                          aria-label="Subtract plate weight"
                        >
                          −
                        </button>
                      </div>

                      <div className="plate-chips-group">
                        {[5, 10, 25, 45].map((plate) => (
                          <button
                            key={plate}
                            type="button"
                            className="plate-chip-btn"
                            onClick={() => handleApplyPlate(plate)}
                          >
                            {plateMode === '+' ? '+' : '−'}
                            {plate}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()}

              <div className="sets-grid-head four-cols">
                <span>SET</span>
                <span>TARGET</span>
                <span>WEIGHT (LB)</span>
                <span>REPS</span>
              </div>

              <div className="sets-rows-stack">
                {activeExercise.sets.map((setRow) => {
                  const ver = exercisesState[activeExercise.id];
                  const hasSavedSet = Boolean(ver?.sets?.[setRow.set_index]);
                  const staticRec = getRecommendedSetWeightLbs(
                    activeExercise,
                    setRow.set_index
                  );
                  const recLbs =
                    activeProgression?.lastSessionLabel &&
                    activeProgression.recommendedWeightLbs !== undefined
                      ? setRow.is_warmup
                        ? activeProgression.recommendedWeightLbs &&
                          activeProgression.recommendedWeightLbs > 0
                          ? Math.round(
                              (activeProgression.recommendedWeightLbs * 0.6) / 5
                            ) * 5
                          : staticRec
                        : activeProgression.recommendedWeightLbs
                      : staticRec;

                  const targetRepsStr =
                    !setRow.is_warmup && activeProgression?.lastSessionLabel
                      ? String(activeProgression.recommendedReps)
                      : setRow.target_reps_display;

                  const defaultState = getDefaultSetState(
                    activeExercise,
                    setRow.set_index
                  );
                  const logged = ver?.sets?.[setRow.set_index] ?? {
                    ...defaultState,
                    actual_weight_lbs:
                      recLbs != null ? String(recLbs) : defaultState.actual_weight_lbs,
                    actual_reps:
                      !setRow.is_warmup && activeProgression?.lastSessionLabel
                        ? String(activeProgression.recommendedReps)
                        : defaultState.actual_reps,
                  };
                  const displayWeight =
                    hasSavedSet && logged.actual_weight_lbs !== ''
                      ? logged.actual_weight_lbs
                      : recLbs != null
                      ? String(recLbs)
                      : logged.actual_weight_lbs;

                  return (
                    <div
                      key={setRow.set_index}
                      className={`set-grid-row four-cols ${
                        ver?.verified ? 'row-done' : ''
                      }`}
                    >
                      <span className="set-badge-compact">
                        {shortSetLabel(setRow.label, setRow.set_index)}
                      </span>

                      <span className="set-target-compact">
                        {formatRecWeight(recLbs, effectiveName)} × {targetRepsStr}
                      </span>

                      <input
                        type="number"
                        inputMode="decimal"
                        step="2.5"
                        placeholder={recLbs != null ? String(recLbs) : 'lbs'}
                        className="set-input-compact"
                        value={displayWeight}
                        onFocus={() => setFocusedSetIndex(setRow.set_index)}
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

          {/* SIMPLE BOTTOM ACTION ROW: Prev | Skip | NEXT → (Auto-Verifies!) */}
          <div className="player-bottom-auto">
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
              className="nav-step-btn skip-opt-btn"
              onClick={() => handleSkipExercise(activeExercise)}
              title="Skip this exercise and move to the next"
            >
              <SkipForward size={15} />
              <span>Skip</span>
            </button>

            <button
              type="button"
              className="focus-next-cta"
              onClick={() => handleNextOrFinishExercise(activeExercise)}
            >
              <span>{isLast ? 'FINISH WORKOUT' : 'NEXT'}</span>
              {isLast ? <Check size={18} /> : <ChevronRight size={18} />}
            </button>
          </div>
        </div>
      )}

      {/* SINGLE CARDIO STEP CARD — Also Auto-Verifies on Finish */}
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

          <div className="player-bottom-auto">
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
              className="nav-step-btn skip-opt-btn"
              onClick={() => handleSkipCardio(activeCardio)}
              title="Skip cardio and finish workout"
            >
              <SkipForward size={15} />
              <span>Skip</span>
            </button>

            <button
              type="button"
              className="focus-next-cta"
              onClick={() => handleNextOrFinishCardio(activeCardio)}
            >
              <span>FINISH WORKOUT</span>
              <Check size={18} />
            </button>
          </div>
        </div>
      )}

      <PostWorkoutSummaryModal
        open={summaryOpen}
        day={day}
        durationMinutes={summaryDurationMin}
        exercisesState={exercisesState}
        substitutionsState={substitutionsState}
        milestones={postWorkoutMilestones}
        onDone={() => {
          setSummaryOpen(false);
          onBackToDashboard();
        }}
        onStay={() => setSummaryOpen(false)}
      />

      {renderSwapModal()}
    </div>
  );
};
