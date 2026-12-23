import React, { useEffect, useState } from 'react';
import {
  Dumbbell,
  Flame,
  LayoutGrid,
  RotateCcw,
  Smartphone,
  Timer,
  TrendingUp,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AccountModal } from './components/AccountModal';
import { CaloriesTab } from './components/CaloriesTab';
import { DashboardHome } from './components/DashboardHome';
import {
  BeforeInstallPromptEvent,
  PhoneInstallModal,
} from './components/PhoneInstallModal';
import { ReinforcerOverlay } from './components/ReinforcerOverlay';
import { ActiveTimer, RestTimerBar } from './components/RestTimerBar';
import { ProgramSettingsModal } from './components/ProgramSettingsModal';
import { ProgressTab } from './components/ProgressTab';
import { SingleWorkoutPlayer } from './components/SingleWorkoutPlayer';
import { SocialTab } from './components/SocialTab';
import { WeeklyCheckInsModal } from './components/WeeklyCheckInsModal';
import { WorkoutHub } from './components/WorkoutHub';
import { getAllWeeksWorkouts, getWeekWorkouts } from './data/programData';
import { getLibraryProtocolWeek } from './data/protocolsLibrary';
import { useAuthStore } from './hooks/useAuthStore';
import { useNutritionStore } from './hooks/useNutritionStore';
import { useWorkoutStore } from './hooks/useWorkoutStore';
import { getDayCalendarLabel } from './utils/calendar';
import { computeGamificationSummary } from './utils/gamification';
import { computeNutritionAdherence } from './utils/nutritionMetrics';

type ActiveTab = 'dashboard' | 'workout' | 'progress' | 'calories' | 'social';

export const App: React.FC = () => {
  const {
    accounts,
    activeAccount,
    loginToAccount,
    loginWithUsername,
    createAccount,
    logout,
    deleteAccount,
  } = useAuthStore();

  const {
    state,
    todayContext,
    setProtocolId,
    setProtocolTrack,
    setSplitVariant,
    setSelectedWeek,
    setSelectedDay,
    jumpToToday,
    getRecommendedSetWeightLbs,
    getDefaultSetState,
    setExerciseSubstitution,
    completeExercise,
    skipExercise,
    completeCardio,
    skipCardio,
    updateSetField,
    updateCardioField,
    resetAllProgress,
    getDayProgress,
    getWeeklyProgressionAudit,
  } = useWorkoutStore(activeAccount);

  // Opens directly on the Dashboard!
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isWorkoutSessionActive, setIsWorkoutSessionActive] =
    useState<boolean>(false);
  const [workoutStartedAt, setWorkoutStartedAt] = useState<number | null>(null);
  const [activeTimer, setActiveTimer] = useState<ActiveTimer | null>(null);
  const [soundFxEnabled, setSoundFxEnabled] = useState<boolean>(true);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [accountModalOpen, setAccountModalOpen] = useState<boolean>(false);
  const [checkInsModalOpen, setCheckInsModalOpen] = useState<boolean>(false);
  const [programSettingsOpen, setProgramSettingsOpen] = useState<boolean>(false);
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

  const weekDays =
    state.protocolId === 'bench_275'
      ? getWeekWorkouts(state.splitVariant, state.selectedWeek)
      : getLibraryProtocolWeek(state.protocolId, state.protocolTrack);
  const allProgramDays =
    state.protocolId === 'bench_275'
      ? getAllWeeksWorkouts(state.splitVariant).flat()
      : weekDays;
  const currentDay =
    weekDays.find((d) => d.day_number === state.selectedDay) ?? weekDays[0];
  const currentDayProgress = getDayProgress(currentDay);
  const progressionAudit = getWeeklyProgressionAudit();

  const gamification = computeGamificationSummary({
    protocolId: state.protocolId,
    protocolTrack: state.protocolTrack,
    splitVariant: state.splitVariant,
    exercisesState: state.exercises,
    cardioState: state.cardio,
    progressionAudit,
    todayContext,
    selectedWeek: state.selectedWeek,
    getDayProgress,
  });

  const effectiveSplit =
    state.protocolId === 'bench_275' ? state.splitVariant : 'PPL_UL_5DAY';
  const currentDayCal = getDayCalendarLabel(
    todayContext.programStartMondayIso,
    state.protocolId === 'bench_275'
      ? currentDay.week_number
      : todayContext.activeWeek,
    currentDay.day_number,
    effectiveSplit
  );

  const isCardioDoneToday = currentDay.cardio
    ? Boolean(state.cardio[currentDay.cardio.id]?.verified)
    : false;
  const syncedWorkoutCaloriesToday =
    currentDayProgress.completedSets * 12 + (isCardioDoneToday ? 180 : 0);
  const syncedWorkoutSummary = `${currentDayProgress.completedSets} sets${
    isCardioDoneToday ? ' + cardio' : ''
  } (${currentDay.title})`;

  const nutritionStore = useNutritionStore(activeAccount);
  const nutritionAdherence = computeNutritionAdherence(
    nutritionStore.state,
    syncedWorkoutCaloriesToday,
    gamification.workoutLoggedDates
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

  const shellMode =
    activeTab === 'workout' && !isWorkoutSessionActive ? 'dashboard' : activeTab;

  return (
    <div className={`app-shell mode-${shellMode}`}>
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

          {/* Minimal Utility Icons */}
          <div className="header-controls">
            <button
              type="button"
              className="account-pill-btn"
              onClick={() => setAccountModalOpen(true)}
              title="Switch Athlete Account"
            >
              <span className="account-avatar-dot">
                {activeAccount
                  ? activeAccount.name.trim().charAt(0).toUpperCase() || 'A'
                  : '?'}
              </span>
              <span className="account-pill-name">
                {activeAccount ? activeAccount.name : 'Sign In'}
              </span>
            </button>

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
              className={`icon-btn ${activeTimer ? 'icon-btn-active' : ''}`}
              onClick={() =>
                activeTimer
                  ? setActiveTimer(null)
                  : handleStartTimer(currentDay.title, 120)
              }
              title="Start / Dismiss 2m Rest Timer"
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
            protocolId={state.protocolId}
            protocolTrack={state.protocolTrack}
            splitVariant={state.splitVariant}
            selectedWeek={state.selectedWeek}
            currentDay={currentDay}
            exercisesState={state.exercises}
            nutritionState={nutritionStore.state}
            currentDayProgress={currentDayProgress}
            todayContext={todayContext}
            gamification={gamification}
            nutritionAdherence={nutritionAdherence}
            onSelectWeek={setSelectedWeek}
            onSelectDay={setSelectedDay}
            onStartWorkout={() => {
              setWorkoutStartedAt(Date.now());
              setIsWorkoutSessionActive(true);
              setActiveTab('workout');
            }}
            onOpenCalories={() => setActiveTab('calories')}
            onOpenCheckIns={() => setCheckInsModalOpen(true)}
            onShowProgress={() => setActiveTab('progress')}
          />
        ) : activeTab === 'workout' ? (
          isWorkoutSessionActive ? (
            <SingleWorkoutPlayer
              day={currentDay}
              allDays={allProgramDays}
              workoutStartedAt={workoutStartedAt}
              weekdayLabel={currentDayCal.weekdayShort}
              exercisesState={state.exercises}
              substitutionsState={state.substitutions}
              cardioState={state.cardio}
              getRecommendedSetWeightLbs={getRecommendedSetWeightLbs}
              getDefaultSetState={getDefaultSetState}
              onSetSubstitution={setExerciseSubstitution}
              onCompleteExercise={completeExercise}
              onSkipExercise={skipExercise}
              onUpdateSetField={updateSetField}
              onCompleteCardio={completeCardio}
              onSkipCardio={skipCardio}
              onUpdateCardioField={updateCardioField}
              onStartRestTimer={handleStartTimer}
              onBackToDashboard={() => {
                setIsWorkoutSessionActive(false);
                setActiveTab('dashboard');
              }}
              onBackToHub={() => setIsWorkoutSessionActive(false)}
              onOpenProgramSettings={() => setProgramSettingsOpen(true)}
            />
          ) : (
            <WorkoutHub
              protocolId={state.protocolId}
              protocolTrack={state.protocolTrack}
              splitVariant={state.splitVariant}
              selectedWeek={state.selectedWeek}
              weekDays={weekDays}
              currentDay={currentDay}
              currentDayProgress={currentDayProgress}
              todayContext={todayContext}
              progressionAudit={progressionAudit}
              getDayProgress={getDayProgress}
              onSelectProtocol={setProtocolId}
              onSelectTrack={setProtocolTrack}
              onSelectSplit={setSplitVariant}
              onSelectWeek={setSelectedWeek}
              onSelectDay={setSelectedDay}
              onJumpToToday={jumpToToday}
              onStartOrContinueWorkout={() => {
                if (!workoutStartedAt) setWorkoutStartedAt(Date.now());
                setIsWorkoutSessionActive(true);
              }}
            />
          )
        ) : activeTab === 'progress' ? (
          <ProgressTab
            protocolId={state.protocolId}
            protocolTrack={state.protocolTrack}
            splitVariant={state.splitVariant}
            selectedWeek={state.selectedWeek}
            exercisesState={state.exercises}
            nutritionState={nutritionStore.state}
            todayContext={todayContext}
            gamification={gamification}
            nutritionAdherence={nutritionAdherence}
            onSelectWeek={setSelectedWeek}
            onSelectDay={setSelectedDay}
            onOpenWorkout={() => setActiveTab('workout')}
            onOpenCalories={() => setActiveTab('calories')}
            onOpenCheckIns={() => setCheckInsModalOpen(true)}
          />
        ) : activeTab === 'calories' ? (
          <CaloriesTab
            nutritionStore={nutritionStore}
            syncedWorkoutCaloriesToday={syncedWorkoutCaloriesToday}
            syncedWorkoutSummary={syncedWorkoutSummary}
          />
        ) : (
          <SocialTab
            activeAccount={activeAccount}
            todayWorkoutTitle={currentDay.title}
            workoutStreakDays={gamification.currentStreakDays}
            loggingStreakDays={nutritionAdherence.loggingStreakDays}
            todayCalories={nutritionAdherence.today.foodCalories}
            calorieGoal={nutritionAdherence.today.effectiveGoal}
          />
        )}
      </main>

      {/* Fixed Bottom Navigation Bar: Overview | Workout | Progress | Nutrition | Social */}
      <nav className="bottom-nav" aria-label="Main Navigation">
        <button
          type="button"
          className={`bottom-nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <LayoutGrid size={18} />
          <span>Overview</span>
        </button>
        <button
          type="button"
          className={`bottom-nav-btn ${activeTab === 'workout' ? 'active' : ''}`}
          onClick={() => setActiveTab('workout')}
        >
          <Dumbbell size={18} />
          <span>
            Workout ({currentDayProgress.verifiedRequired}/
            {currentDayProgress.totalRequired})
          </span>
        </button>
        <button
          type="button"
          className={`bottom-nav-btn ${activeTab === 'progress' ? 'active' : ''}`}
          onClick={() => setActiveTab('progress')}
        >
          <TrendingUp size={18} />
          <span>Progress</span>
        </button>
        <button
          type="button"
          className={`bottom-nav-btn ${activeTab === 'calories' ? 'active' : ''}`}
          onClick={() => setActiveTab('calories')}
        >
          <Flame size={18} />
          <span>Nutrition</span>
        </button>
        <button
          type="button"
          className={`bottom-nav-btn ${activeTab === 'social' ? 'active' : ''}`}
          onClick={() => setActiveTab('social')}
        >
          <Users size={18} />
          <span>Social</span>
        </button>
      </nav>

      <ReinforcerOverlay
        gamification={gamification}
        nutritionAdherence={nutritionAdherence}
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

      <AccountModal
        isOpen={accountModalOpen}
        isGateMode={!activeAccount}
        accounts={accounts}
        activeAccount={activeAccount}
        onClose={() => setAccountModalOpen(false)}
        onLoginAccount={(accountId, pinAttempt) => {
          const res = loginToAccount(accountId, pinAttempt);
          if (res.ok) setActiveTab('dashboard');
          return res;
        }}
        onLoginUsername={(username, pinAttempt) => {
          const res = loginWithUsername(username, pinAttempt);
          if (res.ok) setActiveTab('dashboard');
          return res;
        }}
        onCreateAccount={(opts) => {
          const res = createAccount(opts);
          if (res.ok) setActiveTab('dashboard');
          return res;
        }}
        onLogout={() => {
          logout();
          setActiveTab('dashboard');
        }}
        onDeleteAccount={deleteAccount}
      />

      <WeeklyCheckInsModal
        open={checkInsModalOpen}
        accountId={activeAccount?.id ?? 'flavio'}
        currentWeek={state.selectedWeek}
        onClose={() => setCheckInsModalOpen(false)}
      />

      <ProgramSettingsModal
        open={programSettingsOpen}
        onClose={() => setProgramSettingsOpen(false)}
        protocolId={state.protocolId}
        protocolTrack={state.protocolTrack}
        splitVariant={state.splitVariant}
        selectedWeek={state.selectedWeek}
        weekDays={weekDays}
        currentDay={currentDay}
        todayContext={todayContext}
        progressionAudit={progressionAudit}
        getDayProgress={getDayProgress}
        onSelectProtocol={setProtocolId}
        onSelectTrack={setProtocolTrack}
        onSelectSplit={setSplitVariant}
        onSelectWeek={setSelectedWeek}
        onSelectDay={setSelectedDay}
        onJumpToToday={jumpToToday}
      />
    </div>
  );
};

export default App;
