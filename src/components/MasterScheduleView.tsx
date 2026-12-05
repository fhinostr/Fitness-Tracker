import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Clock } from 'lucide-react';
import { MASTER_SCHEDULE_ROWS, MasterScheduleRow } from '../data/programData';
import { ExerciseVerification, SplitVariant } from '../types/workout';

interface MasterScheduleViewProps {
  exercisesState: Record<string, ExerciseVerification>;
  splitVariant: SplitVariant;
  onJumpToSession: (week: number, day: number) => void;
}

function resolveSharedId(row: MasterScheduleRow): string {
  const { week, session, exercise, id } = row;
  if (id.endsWith('_1') && session === 'Day 1') return `bench_primary_w${week}_d1`;
  if (exercise.includes('Heavy Singles')) return `bench_singles_w${week}_d1`;
  if (
    session === 'Day 2' &&
    (exercise.includes('Paused') || exercise.includes('Speed'))
  ) {
    return `bench_secondary_w${week}_d2`;
  }
  if (id === 'ms_w8_3') return 'bench_w8_max_warmup';
  if (id === 'ms_w8_4') return 'bench_w8_attempt_1';
  if (id === 'ms_w8_5') return 'bench_w8_attempt_2';
  if (id === 'ms_w8_6') return 'bench_w8_attempt_3';
  return id;
}

export const MasterScheduleView: React.FC<MasterScheduleViewProps> = ({
  exercisesState,
  splitVariant,
  onJumpToSession,
}) => {
  const [phaseFilter, setPhaseFilter] = useState<string>('ALL');

  const filtered = MASTER_SCHEDULE_ROWS.filter((row) => {
    if (phaseFilter === 'ALL') return true;
    return row.phase === phaseFilter;
  });

  const handleOpen = (row: MasterScheduleRow) => {
    if (splitVariant === 'BENCH_2DAY') {
      onJumpToSession(row.week, row.session === 'Day 1' ? 1 : 2);
    } else if (splitVariant === 'UL_UL_4DAY') {
      onJumpToSession(row.week, row.session === 'Day 1' ? 1 : 4);
    } else {
      onJumpToSession(row.week, row.linkedPplDay);
    }
  };

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">8-Week Bench Peaking Master Schedule</h2>
          <p className="panel-subtitle">
            Complete linear-intensification table from your protocol document (Weeks 1–8 · 185 lbs → 275 lbs).
          </p>
        </div>

        <div className="filter-pills">
          {[
            { key: 'ALL', label: 'All 8 Weeks' },
            { key: 'Accumulation', label: 'Phase 1 · W1–4' },
            { key: 'Intensification', label: 'Phase 2 · W5–7' },
            { key: 'Peak / Max Test', label: 'Phase 3 · W8' },
          ].map((f) => (
            <button
              key={f.key}
              type="button"
              className={`filter-pill ${phaseFilter === f.key ? 'active' : ''}`}
              onClick={() => setPhaseFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="master-table-wrap">
        <table className="master-table">
          <thead>
            <tr>
              <th>Wk</th>
              <th>Phase</th>
              <th>Session</th>
              <th>Exercise</th>
              <th>Sets × Reps</th>
              <th>Intensity</th>
              <th>Prescribed Load</th>
              <th>Rest</th>
              <th>Execution Cue</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => {
              const sharedId = resolveSharedId(row);
              const isVerified = exercisesState[sharedId]?.verified ?? false;

              return (
                <tr key={row.id} className={isVerified ? 'master-row-done' : ''}>
                  <td className="mono-cell">W{row.week}</td>
                  <td>
                    <span
                      className={`phase-chip phase-${
                        row.week <= 4 ? '1' : row.week <= 7 ? '2' : '3'
                      }`}
                    >
                      {row.phase}
                    </span>
                  </td>
                  <td className="mono-cell">{row.session}</td>
                  <td className="strong-cell">{row.exercise}</td>
                  <td className="mono-cell">
                    {row.sets} × {row.reps}
                  </td>
                  <td className="mono-cell">{row.intensity}</td>
                  <td className="mono-cell load-cell">{row.loadDisplay}</td>
                  <td className="mono-cell">{row.rest}</td>
                  <td className="notes-cell">{row.notes}</td>
                  <td>
                    <button
                      type="button"
                      className={`jump-btn ${isVerified ? 'jump-btn-done' : ''}`}
                      onClick={() => handleOpen(row)}
                    >
                      {isVerified ? (
                        <>
                          <CheckCircle2 size={13} />
                          <span>Verified</span>
                        </>
                      ) : (
                        <>
                          <Clock size={13} />
                          <span>Open</span>
                          <ArrowUpRight size={12} />
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
