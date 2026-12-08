import React, { useEffect, useState } from 'react';
import {
  Dumbbell,
  LayoutGrid,
  RotateCcw,
  Smartphone,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DashboardHome } from './components/DashboardHome';
import {
  BeforeInstallPromptEvent,
  PhoneInstallModal,
} from './components/PhoneInstallModal';
import { ReinforcerOverlay } from './components/ReinforcerOverlay';
import { ActiveTimer, RestTimerBar } from './components/RestTimerBar';
import { SingleWorkoutPlayer } from './components/SingleWorkoutPlayer';
import { getWeekWorkouts } from './data/programData';
import { useWorkoutStore } from './hooks/useWorkoutStore';
import { getDayCalendarLabel } from './utils/calendar';
import { computeGamificationSummary } from './utils/gamification';

type ActiveTab = 'dashboard' | 'workout';

export const App: React.FC = () => {
  const {
    state,
    todayContext,
    setSplitVariant,
    setSelectedWeek,
    setSelectedDay,
    jumpToToday,
    getRecommendedSetWeightLbs,
    getDefaultSetState,
    setExerciseSubstitution,
    toggleVerifyExercise,
    toggleSetCompleted,
    updateSetField,
    toggleVerifyCardio,
    updateCardioField,
    resetAllProgress,
    getDayProgress,
    getWeeklyProgressionAudit,
  } = useWorkoutStore();

  // Opens directly on the Dashboard!
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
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

  const weekDays = getWeekWorkouts(state.splitVariant, state.selectedWeek);
  const currentDay =
    weekDays.find((d) => d.day_number === state.selectedDay) ?? weekDays[0];
  const currentDayProgress = getDayProgress(currentDay);
  const progressionAudit = getWeeklyProgressionAudit();

  const gamification = computeGamificationSummary({
    splitVariant: state.splitVariant,
    exercisesState: state.exercises,
    cardioState: state.cardio,
    progressionAudit,
    todayContext,
    selectedWeek: state.selectedWeek,
    getDayProgress,
  });

  const currentDayCal = getDayCalendarLabel(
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

  useEffect(() => {
    document.body.setAttribute('data-tab', activeTab);
    return () => {
      document.body.removeAttribute('data-tab');
    };
  }, [activeTab]);

  return (
    <div className={`app-shell mode-${activeTab}`}>
      {/* Ultra-Clean Top Header */}
      <header className="top-header">
        <div className="header-inner">
          <div
            className="brand-block"
            onClick={() => setActiveTab('dashboard')}
            style={{ cursor: 'pointer' }}
          >
            <div className="brand-logo">
              <Dumbbell size={18} />
            </div>
            <h1 className="brand-title">
              BENCH <span>275</span>
            </h1>
          </div>

          {/* Straightforward 2-Tab Switcher: Dashboard | Workout */}
          <nav className="main-tabs" aria-label="Main Navigation">
            <button
              type="button"
              className={`main-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <LayoutGrid size={15} />
              <span>Dashboard</span>
            </button>
            <button
              type="button"
              className={`main-tab ${activeTab === 'workout' ? 'active' : ''}`}
              onClick={() => setActiveTab('workout')}
            >
              <Dumbbell size={15} />
              <span>Workout</span>
              <span className="tab-badge-count">
                {currentDayProgress.verifiedRequired}/
                {currentDayProgress.totalRequired}
              </span>
            </button>
          </nav>

          {/* Minimal Utility Icons */}
          <div className="header-controls">
            <button
              type="button"
              className={`icon-btn ${soundFxEnabled ? 'icon-btn-active' : ''}`}
              onClick={() => setSoundFxEnabled((v) => !v)}
              title={soundFxEnabled ? 'Reward Sound ON' : 'Reward Sound OFF'}
            >
              {soundFxEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>

            <button
              type="button"
              className={`icon-btn ${autoStartTimer ? 'icon-btn-active' : ''}`}
              onClick={() => setAutoStartTimer((v) => !v)}
              title={autoStartTimer ? 'Auto Rest Timer ON' : 'Auto Rest Timer OFF'}
            >
              <Timer size={15} />
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={() => setPhoneModalOpen(true)}
              title="Install on Phone"
            >
              <Smartphone size={15} />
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
                Reset?
              </button>
            ) : (
              <button
                type="button"
                className="icon-btn"
                onClick={() => setConfirmReset(true)}
                title="Reset progress"
              >
                <RotateCcw size={15} />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="main-container">
        {activeTab === 'dashboard' ? (
          <DashboardHome
            splitVariant={state.splitVariant}
            selectedWeek={state.selectedWeek}
            weekDays={weekDays}
            currentDay={currentDay}
            currentDayProgress={currentDayProgress}
            todayContext={todayContext}
            gamification={gamification}
            progressionAudit={progressionAudit}
            getDayProgress={getDayProgress}
            onSelectSplit={setSplitVariant}
            onSelectWeek={setSelectedWeek}
            onSelectDay={setSelectedDay}
            onJumpToToday={jumpToToday}
            onStartWorkout={() => setActiveTab('workout')}
          />
        ) : (
          <SingleWorkoutPlayer
            day={currentDay}
            weekdayLabel={currentDayCal.weekdayShort}
            exercisesState={state.exercises}
            substitutionsState={state.substitutions}
            cardioState={state.cardio}
            getRecommendedSetWeightLbs={getRecommendedSetWeightLbs}
            getDefaultSetState={getDefaultSetState}
            onSetSubstitution={setExerciseSubstitution}
            onToggleVerifyExercise={toggleVerifyExercise}
            onToggleSet={toggleSetCompleted}
            onUpdateSetField={updateSetField}
            onToggleVerifyCardio={toggleVerifyCardio}
            onUpdateCardioField={updateCardioField}
            onStartRestTimer={handleStartTimer}
            autoStartTimer={autoStartTimer}
            onBackToDashboard={() => setActiveTab('dashboard')}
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
