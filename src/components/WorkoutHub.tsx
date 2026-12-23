import React from 'react';
import { Calendar, CheckCircle2, Dumbbell, Play } from 'lucide-react';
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

interface WorkoutHubProps {
  protocolId: ProtocolId;
  protocolTrack: ProtocolTrack;
  splitVariant: SplitVariant;
  selectedWeek: number;
  weekDays: DayWorkout[];
  currentDay: DayWorkout;
  currentDayProgress: {
    totalRequired: number;
    verifiedRequired: number;
    completedSets: number;
    totalSets: number;
    isDayComplete: boolean;
    percent: number;
  };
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
  onStartOrContinueWorkout: () => void;
}

export const WorkoutHub: React.FC<WorkoutHubProps> = ({
  protocolId,
  protocolTrack,
  splitVariant,
  selectedWeek,
  weekDays,
  currentDay,
  currentDayProgress,
  todayContext,
  progressionAudit,
  getDayProgress,
  onSelectProtocol,
  onSelectTrack,
  onSelectSplit,
  onSelectWeek,
  onSelectDay,
  onJumpToToday,
  onStartOrContinueWorkout,
}) => {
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

  const isStartedNotFinished =
    !currentDayProgress.isDayComplete && currentDayProgress.completedSets > 0;

  return (
    <div className="dashboard-clean">
      {/* 1. BIG BOLD HERO BANNER: THAT DAY'S WORKOUT + START / CONTINUE */}
      <section
        className={`dash-card tab-hero-banner ${
          currentDayProgress.isDayComplete ? 'is-complete' : ''
        }`}
      >
        <div className="thb-top-row">
          <div className="oqb-chips">
            <span className="oqb-pill red">
              {isBenchProtocol
                ? `WEEK ${selectedWeek} · PHASE ${phase.number}`
                : activeProtocolMeta.shortName.toUpperCase()}
            </span>
            {isTodaySelected && <span className="live-today-tag">TODAY</span>}
            {currentDayProgress.isDayComplete && (
              <span className="live-done-tag">LOGGED ✓</span>
            )}
          </div>
          <div className="oqb-date">
            <Calendar size={13} />
            <span>
              {currentCal.weekdayName} · {currentCal.shortDate}
            </span>
          </div>
        </div>

        <div className="thb-main-row">
          <div>
            <span className="thb-eyebrow">TODAY&apos;S SESSION</span>
            <h2 className="thb-headline">{currentDay.title}</h2>
            <p className="thb-sub">
              {currentDayProgress.isDayComplete
                ? `All ${currentDayProgress.verifiedRequired} exercises & ${currentDayProgress.completedSets} sets logged!`
                : `${currentDay.exercises.length} exercises · ${currentDayProgress.completedSets}/${currentDayProgress.totalSets} sets done`}
            </p>
          </div>

          <button
            type="button"
            className={`primary-workout-cta ${
              currentDayProgress.isDayComplete ? 'done' : ''
            }`}
            onClick={onStartOrContinueWorkout}
          >
            <Play size={18} fill="currentColor" />
            <span>
              {currentDayProgress.isDayComplete
                ? 'REVIEW WORKOUT ✓'
                : isStartedNotFinished
                ? 'CONTINUE WORKOUT'
                : 'START WORKOUT'}
            </span>
          </button>
        </div>
      </section>

      {/* 2. WORKOUT DATA: PHASE, CURRENT WEEK & SESSION LINEUP */}
      <section className="dash-card workout-hub-info-card">
        <div className="plan-row-between">
          <span className="section-micro-label">
            {isBenchProtocol
              ? `PHASE ${phase.number}: ${phase.short_name.toUpperCase()} · WEEK ${selectedWeek} OF 8`
              : `${activeProtocolMeta.name.toUpperCase()}`}
          </span>
          <span className="section-micro-value">
            <Calendar size={12} /> {currentCal.shortDate}
          </span>
        </div>

        <p className="workout-hub-objective">
          {isBenchProtocol
            ? phase.objective
            : `${activeProtocolMeta.durationBadge} · ${
                protocolTrack === 'strength'
                  ? 'Track A: Strength (5–8 Reps)'
                  : 'Track B: Hypertrophy (8–15 Reps)'
              }`}
        </p>

        <div className="workout-hub-lineup">
          {currentDay.exercises.map((ex, idx) => (
            <div key={ex.id} className="wh-lineup-row">
              <span className="wh-lineup-num">{idx + 1}</span>
              <span className="wh-lineup-name">{ex.name}</span>
              <span className="wh-lineup-sets">
                <Dumbbell size={11} /> {ex.sets_summary}
              </span>
            </div>
          ))}
          {currentDay.cardio && (
            <div className="wh-lineup-row cardio">
              <span className="wh-lineup-num">
                <CheckCircle2 size={11} />
              </span>
              <span className="wh-lineup-name">{currentDay.cardio.title}</span>
              <span className="wh-lineup-sets">
                {currentDay.cardio.duration_display}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* 3. PROTOCOL, SPLITS, WEEK & DAY SELECTOR */}
      <section className="dash-card plan-focus-card">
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
            <div className="plan-row-between" style={{ marginTop: 6 }}>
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

            <div className="plan-row-between" style={{ marginTop: 6 }}>
              <span className="section-micro-label">CURRENT WEEK</span>
              <span className="section-micro-value">WEEK {selectedWeek} OF 8</span>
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
            <div className="plan-row-between" style={{ marginTop: 6 }}>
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

        <div className="day-chips-strip">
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
                onClick={() => onSelectDay(d.day_number)}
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
      </section>

      {isBenchProtocol && (
        <section className="dash-card">
          <div className="plan-row-between">
            <span className="section-micro-label">BENCH ROAD TO 275 LBS</span>
            <span className="section-micro-value">
              {progressionAudit.filter((s) => s.allSetsVerified).length}/8 STAGES
            </span>
          </div>
          <div className="stages-mini-grid">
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
        </section>
      )}
    </div>
  );
};
