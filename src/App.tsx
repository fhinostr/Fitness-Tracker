import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  CalendarCheck2,
  CalendarDays,
  CheckCheck,
  CheckCircle2,
  Clock,
  Download,
  Dumbbell,
  ExternalLink,
  Flame,
  Moon,
  RotateCcw,
  Smartphone,
  Sparkles,
  Sun,
  Table2,
  Timer,
  TrendingUp,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnalyticsView } from './components/AnalyticsView';
import { CardioCard } from './components/CardioCard';
import { ExerciseCard } from './components/ExerciseCard';
import { GamifiedDashboard } from './components/GamifiedDashboard';
import { MasterScheduleView } from './components/MasterScheduleView';
import {
  BeforeInstallPromptEvent,
  PhoneInstallModal,
} from './components/PhoneInstallModal';
import {
  GamifiedHudStrip,
  ReinforcerOverlay,
} from './components/ReinforcerOverlay';
import { ActiveTimer, RestTimerBar } from './components/RestTimerBar';
import {
  getPhaseForWeek,
  getWeekWorkouts,
  PROGRAM_METADATA,
} from './data/programData';
import { useWorkoutStore } from './hooks/useWorkoutStore';
import { SplitVariant } from './types/workout';
import { getDayCalendarLabel } from './utils/calendar';
import { computeGamificationSummary } from './utils/gamification';

type ActiveTab = 'workout' | 'gamified' | 'schedule' | 'analytics';

export const App: React.FC = () => {
  const {
    state,
    todayContext,
    setSplitVariant,
    setSelectedWeek,
    setSelectedDay,
    setProgramStartDate,
    jumpToToday,
    toggleTheme,
    getDefaultSetState,
    toggleVerifyExercise,
    toggleSetCompleted,
    updateSetField,
    verifyEntireDay,
    toggleVerifyCardio,
    updateCardioField,
    setSessionNote,
    resetAllProgress,
    getDayProgress,
    getWeeklyProgressionAudit,
  } = useWorkoutStore();

  const [activeTab, setActiveTab] = useState<ActiveTab>('workout');
  const [activeTimer, setActiveTimer] = useState<ActiveTimer | null>(null);
  const [autoStartTimer, setAutoStartTimer] = useState<boolean>(true);
  const [soundFxEnabled, setSoundFxEnabled] = useState<boolean>(true);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [phoneModalOpen, setPhoneModalOpen] = useState<boolean>(false);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleNativeInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
    setPhoneModalOpen(false);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  const weekDays = getWeekWorkouts(state.splitVariant, state.selectedWeek);
  const currentDay =
    weekDays.find((d) => d.day_number === state.selectedDay) ?? weekDays[0];
  const currentPhase = getPhaseForWeek(state.selectedWeek);
  const currentDayProgress = getDayProgress(currentDay);
  const progressionAudit = getWeeklyProgressionAudit();
  const currentWeekAudit = progressionAudit[state.selectedWeek - 1];

  const gamification = computeGamificationSummary({
    splitVariant: state.splitVariant,
    exercisesState: state.exercises,
    cardioState: state.cardio,
    progressionAudit,
    todayContext,
    selectedWeek: state.selectedWeek,
    getDayProgress,
  });

  // Live "Today" recognized workout from the program
  const todayWeekDays = getWeekWorkouts(
    state.splitVariant,
    todayContext.activeWeek
  );
  const todayScheduledWorkout =
    todayWeekDays.find(
      (d) => d.day_number === todayContext.scheduledDayNumber
    ) ?? todayWeekDays[0];
  const todayHeadlineExercise =
    todayScheduledWorkout.exercises.find((e) => e.is_primary_bench) ??
    todayScheduledWorkout.exercises.find((e) => e.category !== 'warmup') ??
    todayScheduledWorkout.exercises[0];
  const isViewingTodayWorkout =
    state.selectedWeek === todayContext.activeWeek &&
    currentDay.day_number === todayContext.scheduledDayNumber;
  const currentDayCalendar = getDayCalendarLabel(
    todayContext.programStartMondayIso,
    currentDay.week_number,
    currentDay.day_number,
    state.splitVariant
  );

  const handleStartTimer = (exerciseName: string, durationSeconds: number) => {
    setActiveTimer({
      key: Date.now(),
      exerciseName,
      durationSeconds,
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bench275-workout-backup-w${state.selectedWeek}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleJumpToSession = (week: number, day: number) => {
    setSelectedWeek(week);
    setSelectedDay(day);
    setActiveTab('workout');
  };

  // Compute completion badge per week
  const getWeekCompletionRatio = (weekNum: number) => {
    const days = getWeekWorkouts(state.splitVariant, weekNum);
    let req = 0;
    let ver = 0;
    for (const d of days) {
      const p = getDayProgress(d);
      req += p.totalRequired;
      ver += p.verifiedRequired;
    }
    return { ver, req, complete: req > 0 && ver === req };
  };

  return (
    <div className="app-shell">
      {/* Top Navigation Header */}
      <header className="top-header">
        <div className="header-inner">
          <div className="brand-block">
            <div className="brand-logo">
              <Dumbbell size={20} />
            </div>
            <div>
              <div className="brand-title-row">
                <h1 className="brand-title">Bench 275</h1>
                <span className="version-pill">8-Wk Peaking Tracker</span>
              </div>
              <p className="brand-sub">
                Baseline {PROGRAM_METADATA.baseline_1rm_lbs} lbs → Goal{' '}
                {PROGRAM_METADATA.target_1rm_lbs} lbs ·{' '}
                <a
                  href={PROGRAM_METADATA.source_doc_url}
                  target="_blank"
                  rel="noreferrer"
                  className="doc-link"
                >
                  Protocol Doc <ExternalLink size={11} />
                </a>
              </p>
            </div>
          </div>

          {/* Primary Navigation Tabs */}
          <nav className="main-tabs" aria-label="Views">
            <button
              type="button"
              className={`main-tab ${activeTab === 'workout' ? 'active' : ''}`}
              onClick={() => setActiveTab('workout')}
            >
              <CalendarDays size={16} />
              <span>Workouts</span>
            </button>
            <button
              type="button"
              className={`main-tab main-tab-gamified ${
                activeTab === 'gamified' ? 'active' : ''
              }`}
              onClick={() => setActiveTab('gamified')}
            >
              <Trophy size={16} />
              <span>Rewards & XP</span>
              <span className="tab-lv-pill">
                Lv.{gamification.currentRank.level}
              </span>
            </button>
            <button
              type="button"
              className={`main-tab ${activeTab === 'schedule' ? 'active' : ''}`}
              onClick={() => setActiveTab('schedule')}
            >
              <Table2 size={16} />
              <span>Schedule</span>
            </button>
            <button
              type="button"
              className={`main-tab ${activeTab === 'analytics' ? 'active' : ''}`}
              onClick={() => setActiveTab('analytics')}
            >
              <BarChart3 size={16} />
              <span>Analytics</span>
            </button>
          </nav>

          {/* Controls */}
          <div className="header-controls">
            <select
              aria-label="Training Split"
              className="split-select"
              value={state.splitVariant}
              onChange={(e) => setSplitVariant(e.target.value as SplitVariant)}
            >
              <option value="PPL_UL_5DAY">5-Day PPL + Upper/Lower (7-Day)</option>
              <option value="BENCH_2DAY">2-Day Bench Protocol Only</option>
              <option value="UL_UL_4DAY">4-Day Upper / Lower Split</option>
            </select>

            <button
              type="button"
              className="phone-install-pill"
              onClick={() => setPhoneModalOpen(true)}
              title="Install Bench 275 on your iPhone or Android"
            >
              <Smartphone size={15} />
              <span>Phone App</span>
            </button>

            <button
              type="button"
              className={`icon-btn ${soundFxEnabled ? 'icon-btn-sound' : ''}`}
              onClick={() => setSoundFxEnabled((v) => !v)}
              title={
                soundFxEnabled
                  ? 'Reward Sound FX ON (conditioned reinforcer chimes)'
                  : 'Reward Sound FX Muted'
              }
            >
              {soundFxEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            <button
              type="button"
              className={`icon-btn ${autoStartTimer ? 'icon-btn-active' : ''}`}
              onClick={() => setAutoStartTimer((v) => !v)}
              title={
                autoStartTimer
                  ? 'Auto Rest Timer ON (starts when checking a set)'
                  : 'Auto Rest Timer OFF'
              }
            >
              <Timer size={16} />
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={handleExportJson}
              title="Export workout log as JSON"
            >
              <Download size={16} />
            </button>

            {confirmReset ? (
              <button
                type="button"
                className="reset-confirm-btn"
                onClick={() => {
                  resetAllProgress();
                  setConfirmReset(false);
                }}
                onBlur={() => setConfirmReset(false)}
              >
                Confirm Clear?
              </button>
            ) : (
              <button
                type="button"
                className="icon-btn"
                onClick={() => setConfirmReset(true)}
                title="Clear all logged checkmarks"
              >
                <RotateCcw size={16} />
              </button>
            )}

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              title="Switch dark / light theme"
            >
              {state.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {/* Persistent Conditioned-Reinforcer XP & Streak Bar */}
        <GamifiedHudStrip
          gamification={gamification}
          onOpenDashboard={() => setActiveTab('gamified')}
        />

        {/* Live Today & Scheduled Workout Recognition Banner */}
        <section className="today-recognition-banner">
          <div className="today-banner-left">
            <div className="today-live-chip">
              <span className="live-pulse-dot" />
              <span>TODAY · {todayContext.formattedFullDate.toUpperCase()}</span>
            </div>
            <div className="today-recognized-headline">
              <CalendarCheck2 size={18} className="icon-blue" />
              <span>
                Today’s Program Workout:{' '}
                <strong>
                  Week {todayContext.activeWeek} · {todayContext.weekdayName} —{' '}
                  {todayScheduledWorkout.title}
                </strong>
              </span>
            </div>
            <div className="today-recognized-sub">
              {todayContext.statusNote ? (
                todayContext.statusNote
              ) : todayHeadlineExercise ? (
                <>
                  Key Focus: <strong>{todayHeadlineExercise.name}</strong> (
                  {todayHeadlineExercise.sets_summary} ·{' '}
                  {todayHeadlineExercise.load_summary}) ·{' '}
                  {todayScheduledWorkout.exercises.length}{' '}
                  {todayScheduledWorkout.exercises.length === 1
                    ? 'item'
                    : 'exercises'}{' '}
                  scheduled
                </>
              ) : (
                todayScheduledWorkout.subtitle
              )}
            </div>
          </div>

          <div className="today-banner-right">
            <label className="start-monday-picker" title="Week 1 Monday start date">
              <span>Week 1 Monday</span>
              <input
                type="date"
                value={todayContext.programStartMondayIso}
                onChange={(e) => setProgramStartDate(e.target.value)}
              />
            </label>

            {isViewingTodayWorkout && activeTab === 'workout' ? (
              <span className="viewing-today-pill">
                <Sparkles size={14} />
                Viewing Today’s Workout
              </span>
            ) : (
              <button
                type="button"
                className="jump-today-btn"
                onClick={() => {
                  jumpToToday();
                  setActiveTab('workout');
                }}
              >
                <CalendarCheck2 size={15} />
                <span>
                  Open Today ({todayContext.weekdayShort} ·{' '}
                  {todayScheduledWorkout.title})
                </span>
              </button>
            )}
          </div>
        </section>

        {activeTab === 'workout' && (
          <>
            {/* Finance-Tracker Style KPI Summary Cards */}
            <section className="kpi-row">
              <div className="kpi-card">
                <div className="kpi-top">
                  <span className="kpi-label">Selected Day Verification</span>
                  <CheckCircle2 size={16} className="icon-emerald" />
                </div>
                <div className="kpi-value">
                  {currentDayProgress.verifiedRequired}{' '}
                  <span className="kpi-denom">
                    / {currentDayProgress.totalRequired} exercises
                  </span>
                </div>
                <div className="mini-progress-track">
                  <div
                    className="mini-progress-fill"
                    style={{ width: `${currentDayProgress.percent}%` }}
                  />
                </div>
                <div className="kpi-foot">
                  {currentDayProgress.completedSets} of {currentDayProgress.totalSets}{' '}
                  total sets checked
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-top">
                  <span className="kpi-label">Active Training Phase</span>
                  <Flame size={16} className="icon-blue" />
                </div>
                <div className="kpi-value">
                  Week {state.selectedWeek}{' '}
                  <span className="kpi-denom">· {currentPhase.short_name}</span>
                </div>
                <div className="kpi-foot">{currentPhase.objective}</div>
              </div>

              <div className="kpi-card">
                <div className="kpi-top">
                  <span className="kpi-label">Week {state.selectedWeek} Bench Target</span>
                  <Dumbbell size={16} className="icon-amber" />
                </div>
                <div className="kpi-value">
                  {currentWeekAudit.prescribedWeightLbs}{' '}
                  <span className="kpi-denom">
                    lbs ({currentWeekAudit.prescribedSets}×{currentWeekAudit.prescribedReps})
                  </span>
                </div>
                <div className="kpi-foot">
                  {state.selectedWeek === 8
                    ? 'Peak 1RM Max Test Day (Opener 235 → 255 → 275 lbs)'
                    : `Baseline 235 lbs → Week 8 Target 275 lbs`}
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-top">
                  <span className="kpi-label">Weekly Auto-Progression</span>
                  <TrendingUp size={16} className="icon-cyan" />
                </div>
                <div className="kpi-value">
                  {currentWeekAudit.allSetsVerified ? (
                    currentWeekAudit.advanceLoad ? (
                      <span className="text-emerald">
                        +5 lbs → {currentWeekAudit.nextWeightLbs}
                      </span>
                    ) : (
                      <span className="text-emerald">Verified ✓</span>
                    )
                  ) : (
                    <span>
                      {currentWeekAudit.completedSets}/{currentWeekAudit.prescribedSets}{' '}
                      <span className="kpi-denom">bench sets</span>
                    </span>
                  )}
                </div>
                <div className="kpi-foot">
                  {currentWeekAudit.allSetsVerified
                    ? 'All primary bench working sets verified!'
                    : 'Complete primary bench sets to unlock +5 lbs progression'}
                </div>
              </div>
            </section>

            {/* Week 1–8 Selector Strip */}
            <section className="week-selector-panel">
              <div className="week-selector-scroll">
                {Array.from({ length: 8 }, (_, idx) => {
                  const w = idx + 1;
                  const isSelected = state.selectedWeek === w;
                  const isCurrentCalendarWeek = todayContext.activeWeek === w;
                  const ratio = getWeekCompletionRatio(w);
                  const phaseTag =
                    w <= 4 ? 'P1 · Accum' : w <= 7 ? 'P2 · Intens' : 'P3 · Peak';

                  return (
                    <button
                      key={w}
                      type="button"
                      className={`week-pill ${isSelected ? 'active' : ''} ${
                        ratio.complete ? 'week-complete' : ''
                      }`}
                      onClick={() => setSelectedWeek(w)}
                    >
                      <div className="week-pill-top">
                        <span className="week-pill-num">
                          Week {w}
                          {isCurrentCalendarWeek && (
                            <span className="current-wk-dot" title="Current week" />
                          )}
                        </span>
                        {ratio.complete ? (
                          <CheckCircle2 size={13} className="icon-emerald" />
                        ) : (
                          <span className="week-pill-ratio">
                            {ratio.ver}/{ratio.req}
                          </span>
                        )}
                      </div>
                      <span className="week-pill-phase">
                        {isCurrentCalendarWeek ? `This Week · ${phaseTag}` : phaseTag}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Day-of-Week Selector Grid */}
            <section
              className={`day-selector-grid cols-${weekDays.length}`}
              aria-label="Days of the week"
            >
              {weekDays.map((day) => {
                const prog = getDayProgress(day);
                const isSelected = day.day_number === currentDay.day_number;
                const cal = getDayCalendarLabel(
                  todayContext.programStartMondayIso,
                  day.week_number,
                  day.day_number,
                  state.splitVariant
                );
                const isTodayCard = cal.isoDate === todayContext.todayIso;

                return (
                  <button
                    key={day.session_id}
                    type="button"
                    className={`day-card ${isSelected ? 'active' : ''} ${
                      prog.isDayComplete ? 'day-complete' : ''
                    } ${day.is_rest_day ? 'day-rest' : ''} ${
                      isTodayCard ? 'day-is-today' : ''
                    }`}
                    onClick={() => setSelectedDay(day.day_number)}
                  >
                    <div className="day-card-top">
                      <span className="day-number-tag">
                        {cal.weekdayShort} · {cal.shortDate}
                        {isTodayCard && <span className="today-mini-badge">TODAY</span>}
                      </span>
                      {prog.isDayComplete ? (
                        <span className="day-status-done">
                          <CheckCircle2 size={14} /> Done
                        </span>
                      ) : (
                        <span className="day-status-count">
                          {prog.verifiedRequired}/{prog.totalRequired}
                        </span>
                      )}
                    </div>
                    <div className="day-card-title">{day.title}</div>
                    <div className="day-card-foot">
                      <span>
                        {day.day_label} ·{' '}
                        {day.max_duration_minutes
                          ? `<= ${day.max_duration_minutes}m`
                          : 'Recovery'}
                      </span>
                      {day.cardio && <span className="cardio-dot">+ Cardio</span>}
                    </div>
                  </button>
                );
              })}
            </section>

            {/* Selected Day Workout Banner */}
            <section className="session-banner">
              <div className="session-banner-info">
                <div className="session-meta-row">
                  <span className="session-week-tag">
                    Week {currentDay.week_number} · {currentDayCalendar.weekdayName} (
                    {currentDayCalendar.shortDate}) · {currentDay.day_label}
                  </span>
                  {currentDayCalendar.isoDate === todayContext.todayIso && (
                    <span className="today-session-badge">TODAY’S WORKOUT</span>
                  )}
                  {currentDay.max_duration_minutes && (
                    <span className="session-constraint-tag">
                      <Clock size={12} /> Target &le; {currentDay.max_duration_minutes}{' '}
                      mins
                    </span>
                  )}
                  {currentDay.recommended_rest_hours_after && (
                    <span className="session-constraint-tag">
                      Min {currentDay.recommended_rest_hours_after}h before Day 2 Bench
                    </span>
                  )}
                </div>
                <h2 className="session-title">{currentDay.title}</h2>
                <p className="session-subtitle">{currentDay.subtitle}</p>
              </div>

              <button
                type="button"
                className={`verify-day-btn ${
                  currentDayProgress.isDayComplete ? 'verify-day-btn-done' : ''
                }`}
                onClick={() => verifyEntireDay(currentDay)}
              >
                <CheckCheck size={18} />
                <span>
                  {currentDayProgress.isDayComplete
                    ? 'Day Verified ✓ (Undo)'
                    : 'Verify All Required'}
                </span>
              </button>
            </section>

            {/* Exercise Cards List */}
            <section className="exercises-list">
              {currentDay.exercises.map((exercise, idx) => (
                <ExerciseCard
                  key={exercise.id}
                  index={idx}
                  exercise={exercise}
                  verification={state.exercises[exercise.id]}
                  getDefaultSetState={getDefaultSetState}
                  onToggleVerifyExercise={toggleVerifyExercise}
                  onToggleSet={toggleSetCompleted}
                  onUpdateSetField={updateSetField}
                  onStartRestTimer={handleStartTimer}
                  autoStartTimer={autoStartTimer}
                />
              ))}

              {currentDay.cardio && (
                <CardioCard
                  cardio={currentDay.cardio}
                  verification={state.cardio[currentDay.cardio.id]}
                  onToggleVerify={toggleVerifyCardio}
                  onUpdateField={updateCardioField}
                />
              )}
            </section>

            {/* Session Notes */}
            <section className="session-notes-card">
              <label htmlFor="session-notes" className="notes-label">
                Session Notes (Bar Speed, Shoulder Feel, RPE Adjustments)
              </label>
              <textarea
                id="session-notes"
                rows={2}
                placeholder="Log how the bar moved today, cuff readiness, or accessory weight reminders for next week..."
                value={state.sessionNotes[currentDay.session_id] ?? ''}
                onChange={(e) =>
                  setSessionNote(currentDay.session_id, e.target.value)
                }
              />
            </section>
          </>
        )}

        {activeTab === 'gamified' && (
          <GamifiedDashboard
            gamification={gamification}
            progressionAudit={progressionAudit}
            onJumpToSession={handleJumpToSession}
            onJumpToToday={() => {
              jumpToToday();
              setActiveTab('workout');
            }}
          />
        )}

        {activeTab === 'schedule' && (
          <MasterScheduleView
            exercisesState={state.exercises}
            splitVariant={state.splitVariant}
            onJumpToSession={handleJumpToSession}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            splitVariant={state.splitVariant}
            exercisesState={state.exercises}
            cardioState={state.cardio}
            progressionAudit={progressionAudit}
            getDayProgress={getDayProgress}
            onSelectWeek={(w) => {
              setSelectedWeek(w);
              setActiveTab('workout');
            }}
          />
        )}
      </main>

      <ReinforcerOverlay
        gamification={gamification}
        soundEnabled={soundFxEnabled}
      />

      <RestTimerBar
        timer={activeTimer}
        onClose={() => setActiveTimer(null)}
      />

      <PhoneInstallModal
        open={phoneModalOpen}
        onClose={() => setPhoneModalOpen(false)}
        installPrompt={installPrompt}
        onTriggerNativeInstall={handleNativeInstall}
      />
    </div>
  );
};

export default App;
