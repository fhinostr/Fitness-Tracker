import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  ListChecks,
} from 'lucide-react';
import {
  DayWorkout,
  ExerciseSubstitution,
  ExerciseVerification,
} from '../types/workout';
import { WorkoutMilestoneHighlight } from '../utils/autoProgression';
import { getShortWorkoutTitle } from '../utils/workoutTitle';

interface PostWorkoutSummaryModalProps {
  open: boolean;
  day: DayWorkout;
  durationMinutes: number;
  exercisesState: Record<string, ExerciseVerification>;
  substitutionsState: Record<string, ExerciseSubstitution>;
  milestones: WorkoutMilestoneHighlight[];
  onDone: () => void;
  onStay: () => void;
}

export const PostWorkoutSummaryModal: React.FC<PostWorkoutSummaryModalProps> = ({
  open,
  day,
  durationMinutes,
  exercisesState,
  substitutionsState,
  milestones,
  onDone,
  onStay,
}) => {
  const [showActivity, setShowActivity] = useState(false);

  if (!open) return null;

  let totalSetsCompleted = 0;
  let totalRepsCompleted = 0;
  const exerciseRows: Array<{
    id: string;
    name: string;
    setsDone: number;
    targetSets: number;
    setSummaries: string[];
  }> = [];

  for (const ex of day.exercises) {
    const verify = exercisesState[ex.id];
    const sub = substitutionsState[ex.id];
    const name = sub ? sub.name : ex.name;
    const setSummaries: string[] = [];
    let setsDone = 0;

    for (const s of ex.sets) {
      const logged = verify?.sets?.[s.set_index];
      if (logged?.completed) {
        setsDone += 1;
        totalSetsCompleted += 1;
        const r = parseInt(logged.actual_reps, 10) || 0;
        const w = parseFloat(logged.actual_weight_lbs) || 0;
        totalRepsCompleted += r;
        setSummaries.push(w > 0 ? `${w}lb × ${r}` : `${r} reps`);
      }
    }

    if (setsDone > 0 || verify?.verified) {
      exerciseRows.push({
        id: ex.id,
        name,
        setsDone,
        targetSets: ex.sets.length,
        setSummaries,
      });
    }
  }

  return (
    <div className="modal-backdrop" onClick={onStay}>
      <div
        className="modal-card post-workout-modal aesthetic"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Aesthetic Hero */}
        <div className="pws-hero-centered">
          <div className="pws-badge-glow">
            <CheckCircle2 size={28} />
          </div>
          <span className="eyebrow-red">SESSION COMPLETE</span>
          <h3 className="och-title">{getShortWorkoutTitle(day.title)}</h3>
          <div className="och-meta-stack">
            <span className="och-meta-line och-meta-sub">{day.title}</span>
            <span className="och-meta-line">
              {exerciseRows.length} exercises logged · Great work today
            </span>
          </div>
        </div>

        {/* Clean 3-Stat KPI Grid */}
        <div className="pws-kpi-strip">
          <div className="pws-kpi-box">
            <Clock size={16} className="text-red" />
            <div>
              <strong>{Math.max(1, durationMinutes)} min</strong>
              <span>Duration</span>
            </div>
          </div>
          <div className="pws-kpi-box">
            <Dumbbell size={16} className="text-white" />
            <div>
              <strong>{totalSetsCompleted}</strong>
              <span>Sets Hit</span>
            </div>
          </div>
          <div className="pws-kpi-box">
            <CheckCircle2 size={16} className="text-red" />
            <div>
              <strong>{totalRepsCompleted}</strong>
              <span>Total Reps</span>
            </div>
          </div>
        </div>

        {/* PR & Milestone Highlights */}
        {milestones.length > 0 && (
          <div className="pws-section">
            <h4>
              <Award size={15} /> PR &amp; Milestone Highlights
            </h4>
            <div className="pws-milestones">
              {milestones.map((m, idx) => (
                <div key={`${m.exerciseName}-${idx}`} className="pws-milestone-row">
                  <span className="pws-ms-tag">{m.badge}</span>
                  <div>
                    <strong>{m.exerciseName}</strong>
                    <span>{m.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Collapsible "See Activity" Toggle for Exercise Logs */}
        <div className="pws-activity-wrap">
          <button
            type="button"
            className="pws-see-activity-btn"
            onClick={() => setShowActivity((v) => !v)}
          >
            <span className="pws-see-act-left">
              <ListChecks size={15} />
              <span>See Activity ({exerciseRows.length} exercises)</span>
            </span>
            {showActivity ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showActivity && (
            <div className="pws-ex-list">
              {exerciseRows.map((row) => (
                <div key={row.id} className="pws-ex-row">
                  <div className="pws-ex-head">
                    <strong>{row.name}</strong>
                    <span>
                      {row.setsDone}/{row.targetSets} sets
                    </span>
                  </div>
                  {row.setSummaries.length > 0 && (
                    <div className="pws-ex-sets">
                      {row.setSummaries.join('  ·  ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pws-actions">
          <button type="button" className="btn-secondary-sm" onClick={onStay}>
            Review Sets
          </button>
          <button type="button" className="btn-primary-full" onClick={onDone}>
            Back to Overview
          </button>
        </div>
      </div>
    </div>
  );
};
