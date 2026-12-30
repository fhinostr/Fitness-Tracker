import React, { useEffect, useState } from 'react';
import {
  Dumbbell,
  Flame,
  LayoutGrid,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AccountModal } from './components/AccountModal';
import { CaloriesTab } from './components/CaloriesTab';
import { DashboardHome } from './components/DashboardHome';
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
    setDayExerciseOrder,
    completeExercise,
    skipExercise,
    completeCardio,
    skipCardio,
    updateSetField,
    updateCardioField,
    getDayProgress,
    getWeeklyProgressionAudit,
  } = useWorkoutStore(activeAccount);

  // Opens directly on the Dashboard!
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isWorkoutSessionActive, setIsWorkoutSessionActive] =
    useState<boolean>(false);
  const [workoutStartedAt, setWorkoutStartedAt] = useState<number | null>(null);
  const [activeTimer, setActiveTimer] = useState<ActiveTimer | null>(null);
  const [accountModalOpen, setAccountModalOpen] = useState<boolean>(false);
  const [checkInsModalOpen, setCheckInsModalOpen] = useState<boolean>(false);
  const [programSettingsOpen, setProgramSettingsOpen] = useState<boolean>(false);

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

  const shellMode =
    activeTab === 'workout' && !isWorkoutSessionActive ? 'dashboard' : activeTab;

  useEffect(() => {
    document.body.setAttribute('data-tab', shellMode);
    return () => {
      document.body.removeAttribute('data-tab');
    };
  }, [shellMode]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return;
    }
    const selector =
      '.main-container .dash-card, .main-container .mfp-equation-card, .main-container .mfp-meal-card, .main-container .mfp-water-card, .main-container .social-post-card, .main-container .pv-card';

    let observer: IntersectionObserver | null = null;
    const rafId = window.requestAnimationFrame(() => {
      const targets = Array.from(
        document.querySelectorAll<HTMLElement>(selector)
      );
      if (targets.length === 0) return;

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const el = entry.target as HTMLElement;
              el.classList.remove('scroll-reveal-pending');
              el.classList.add('is-revealed');
              observer?.unobserve(el);
            }
          }
        },
        { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
      );

      const vh = window.innerHeight || 800;
      targets.forEach((el, idx) => {
        const rect = el.getBoundingClientRect();
        el.classList.remove('card-enter-stagger');
        if (rect.top < vh * 0.96) {
          el.classList.remove('scroll-reveal-pending');
          el.classList.add('is-revealed', 'card-enter-stagger');
          el.style.setProperty('--reveal-delay', `${Math.min(idx, 6) * 85}ms`);
        } else {
          el.classList.remove('is-revealed');
          el.classList.add('scroll-reveal-pending');
          observer?.observe(el);
        }
      });
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [activeTab, isWorkoutSessionActive]);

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

          {/* Profile */}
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
              exerciseOrdersState={state.exerciseOrders}
              cardioState={state.cardio}
              getRecommendedSetWeightLbs={getRecommendedSetWeightLbs}
              getDefaultSetState={getDefaultSetState}
              onSetSubstitution={setExerciseSubstitution}
              onSetDayExerciseOrder={setDayExerciseOrder}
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
        soundEnabled={true}
      />

      <RestTimerBar
        timer={activeTimer}
        onClose={() => setActiveTimer(null)}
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
