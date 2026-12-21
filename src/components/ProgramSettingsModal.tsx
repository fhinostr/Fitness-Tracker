import React from 'react';
import { getPhaseForWeek } from '../data/programData';
import { PROTOCOL_OPTIONS } from '../data/protocolsLibrary';
import {
  DayWorkout,
  ProtocolId,
  ProtocolTrack,
  SplitVariant,
  WeeklyProgressionResult,
} from '../types/workout';
import { getDayCalendarLabel, TodayProgramContext } from '../utils/calendar';

interface ProgramSettingsModalProps {
  open: boolean;
  onClose: () => void;
  protocolId: ProtocolId;
  protocolTrack: ProtocolTrack;
  splitVariant: SplitVariant;
  selectedWeek: number;
  weekDays: DayWorkout[];
  currentDay: DayWorkout;
  todayContext: TodayProgramContext;
  progressionAudit: WeeklyProgressionResult[];
  getDayProgress: (day: DayWorkout) => {
    totalRequired: number;
    verifiedRequired: number;
    isDayComplete: boolean;
  };
  onSelectProtocol: (protocolId: ProtocolId) => void;
  onSelectTrack: (track: ProtocolTrack) => void;
  onSelectSplit: (split: SplitVariant) => void;
  onSelectWeek: (week: number) => void;
  onSelectDay: (dayNumber: number) => void;
  onJumpToToday: () => void;
}

export const ProgramSettingsModal: React.FC<ProgramSettingsModalProps> = ({
  open,
  onClose,
  protocolId,
  protocolTrack,
  splitVariant,
  selectedWeek,
  weekDays,
  currentDay,
  todayContext,
  progressionAudit,
  getDayProgress,
  onSelectProtocol,
  onSelectTrack,
  onSelectSplit,
  onSelectWeek,
  onSelectDay,
  onJumpToToday,
}) => {
  if (!open) return null;

  const isBenchProtocol = protocolId === 'bench_275';
  const activeProtocolMeta =
    PROTOCOL_OPTIONS.find((p) => p.id === protocolId) ?? PROTOCOL_OPTIONS[0];
  const effectiveSplit: SplitVariant = isBenchProtocol
    ? splitVariant
    : 'PPL_UL_5DAY';
  const displayWeekForCal = isBenchProtocol
    ? currentDay.week_number
    : todayContext.activeWeek;
  const phase = getPhaseForWeek(selectedWeek);
  const currentCal = getDayCalendarLabel(
    todayContext.programStartMondayIso,
    displayWeekForCal,
    currentDay.day_number,
    effectiveSplit
  );
  const isTodaySelected = currentCal.isoDate === todayContext.todayIso;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card program-settings-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h3>Program, Split &amp; Schedule</h3>
            <p className="account-modal-subtitle">
              {activeProtocolMeta.name} · {activeProtocolMeta.durationBadge}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="plan-focus-card" style={{ padding: 0, border: 'none', background: 'transparent' }}>
          <div className="plan-row-between">
            <span className="section-micro-label">WORKOUT PROTOCOL</span>
            <span className="section-micro-value">
              {activeProtocolMeta.durationBadge}
            </span>
          </div>

          <div className="protocol-pills-grid">
            {PROTOCOL_OPTIONS.map((proto) => (
              <button
                key={proto.id}
                type="button"
                className={`protocol-pill ${
                  protocolId === proto.id ? 'active' : ''
                }`}
                onClick={() => onSelectProtocol(proto.id)}
              >
                <span className="proto-pill-name">{proto.shortName}</span>
                <span className="proto-pill-dur">{proto.durationBadge}</span>
              </button>
            ))}
          </div>

          {isBenchProtocol ? (
            <>
              <div className="plan-row-between" style={{ marginTop: 8 }}>
                <span className="section-micro-label">CURRENT SPLIT</span>
                {!isTodaySelected && (
                  <button
                    type="button"
                    className="today-reset-link"
                    onClick={onJumpToToday}
                  >
                    Jump to Today ({todayContext.weekdayShort})
                  </button>
                )}
              </div>

              <div className="split-pills-row">
                {(
                  [
                    { id: 'PPL_UL_5DAY', label: '5-Day PPL-UL' },
                    { id: 'BENCH_2DAY', label: '2-Day Bench' },
                    { id: 'UL_UL_4DAY', label: '4-Day Upper/Lower' },
                  ] as Array<{ id: SplitVariant; label: string }>
                ).map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    className={`clean-pill ${
                      splitVariant === sp.id ? 'active' : ''
                    }`}
                    onClick={() => onSelectSplit(sp.id)}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>

              <div className="plan-row-between" style={{ marginTop: 8 }}>
                <span className="section-micro-label">
                  PHASE {phase.number}: {phase.short_name.toUpperCase()}
                </span>
                <span className="section-micro-value">
                  WEEK {selectedWeek} OF 8
                </span>
              </div>

              <div className="week-chips-strip">
                {Array.from({ length: 8 }, (_, idx) => {
                  const w = idx + 1;
                  const isCur = w === selectedWeek;
                  const isCalWk = w === todayContext.activeWeek;
                  return (
                    <button
                      key={w}
                      type="button"
                      className={`wk-chip ${isCur ? 'active' : ''} ${
                        isCalWk ? 'is-cal-wk' : ''
                      }`}
                      onClick={() => onSelectWeek(w)}
                    >
                      W{w}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="plan-row-between" style={{ marginTop: 8 }}>
                <span className="section-micro-label">TRAINING TRACK</span>
                {!isTodaySelected && (
                  <button
                    type="button"
                    className="today-reset-link"
                    onClick={onJumpToToday}
                  >
                    Jump to Today ({todayContext.weekdayShort})
                  </button>
                )}
              </div>

              <div className="track-pills-row">
                <button
                  type="button"
                  className={`clean-pill ${
                    protocolTrack === 'strength' ? 'active' : ''
                  }`}
                  onClick={() => onSelectTrack('strength')}
                >
                  Track A · Strength (5–8 Reps)
                </button>
                <button
                  type="button"
                  className={`clean-pill ${
                    protocolTrack === 'hypertrophy' ? 'active' : ''
                  }`}
                  onClick={() => onSelectTrack('hypertrophy')}
                >
                  Track B · Hypertrophy (8–15 Reps)
                </button>
              </div>
            </>
          )}

          <div className="day-chips-strip" style={{ marginTop: 8 }}>
            {weekDays.map((d) => {
              const cal = getDayCalendarLabel(
                todayContext.programStartMondayIso,
                displayWeekForCal,
                d.day_number,
                effectiveSplit
              );
              const prog = getDayProgress(d);
              const isCur = d.day_number === currentDay.day_number;
              const isToday = cal.isoDate === todayContext.todayIso;

              return (
                <button
                  key={d.session_id}
                  type="button"
                  className={`day-chip ${isCur ? 'active' : ''} ${
                    prog.isDayComplete ? 'done' : ''
                  }`}
                  onClick={() => {
                    onSelectDay(d.day_number);
                    onClose();
                  }}
                >
                  <span className="day-chip-name">{cal.weekdayShort}</span>
                  <span className="day-chip-num">
                    {cal.shortDate.split(' ')[1]}
                  </span>
                  {isToday && <span className="today-dot" />}
                </button>
              );
            })}
          </div>

          {isBenchProtocol && (
            <div style={{ marginTop: 10 }}>
              <div className="plan-row-between">
                <span className="section-micro-label">BENCH ROAD TO 275 LBS</span>
              </div>
              <div className="stages-mini-grid" style={{ marginTop: 6 }}>
                {progressionAudit.map((st) => (
                  <button
                    key={st.week}
                    type="button"
                    className={`stage-tile ${st.allSetsVerified ? 'cleared' : ''} ${
                      st.week === selectedWeek ? 'selected' : ''
                    }`}
                    onClick={() => {
                      onSelectWeek(st.week);
                      onSelectDay(
                        st.week === 8 && splitVariant === 'PPL_UL_5DAY' ? 5 : 1
                      );
                    }}
                  >
                    <span className="stage-wk">W{st.week}</span>
                    <span className="stage-lbs">{st.prescribedWeightLbs}</span>
                    <span className="stage-reps">
                      {st.prescribedSets}×{st.prescribedReps}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
