import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Dumbbell,
  Home,
  ListChecks,
  Target,
  User,
  Utensils,
  Wallet,
} from 'lucide-react';
import { useApiceStore } from './hooks/useApiceStore';
import { NavTab } from './types/apice';
import { getLevelInfo } from './utils/rpg';
import { fireGoldConfetti, playAchievementChime } from './utils/feedbackEffects';
import { AmbientParticles } from './components/common/AmbientParticles';
import { ApiceLogo } from './components/common/ApiceLogo';
import { AchievementUnlockBanner } from './components/common/AchievementUnlockBanner';
import { HomeView } from './components/views/HomeView';
import { RoutineView } from './components/views/RoutineView';
import { FinanceView } from './components/views/FinanceView';
import { GoalsView } from './components/views/GoalsView';
import { PerformanceView } from './components/views/PerformanceView';
import { DietView } from './components/views/DietView';
import { ProfileView } from './components/views/ProfileView';
import { ShopModal } from './components/common/ShopModal';
import { SkinShopModal } from './components/common/SkinShopModal';
import { TitlesCollectionModal } from './components/common/TitlesCollectionModal';
import { TitleUnlockPopupModal } from './components/common/TitleUnlockPopupModal';
import { BossCounterattackModal } from './components/common/BossCounterattackModal';
import { UserAvatarSkin } from './components/common/UserAvatarSkin';
import { LevelUpModal } from './components/common/LevelUpModal';
import { ClassLevelUpModal } from './components/common/ClassLevelUpModal';
import { BossOutcomeModal } from './components/common/BossOutcomeModal';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('App ErrorBoundary caught error:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#081426] text-[#EAF1FF] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#438DFF]/40 bg-[#0D1E38] p-6 text-center space-y-4 shadow-2xl">
            <h2 className="font-display text-lg font-bold text-[#EAF1FF]">
              Ops! Ocorreu um erro ao carregar a ÁPICE.
            </h2>
            <p className="text-xs text-[#8CA8D4] leading-relaxed">
              Isso pode ocorrer devido a dados locais corrompidos ou alterados. Você pode limpar o cache e recarregar o aplicativo instantaneamente.
            </p>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.clear();
                  sessionStorage.clear();
                } catch {}
                window.location.reload();
              }}
              className="w-full min-h-[44px] rounded-xl bg-[#438DFF] text-sm font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF] transition-colors"
            >
              Limpar Cache e Recarregar
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'routine', label: 'Rotina', icon: ListChecks },
  { id: 'finance', label: 'Finanças', icon: Wallet },
  { id: 'goals', label: 'Metas', icon: Target },
  { id: 'performance', label: 'Performance', icon: Dumbbell },
  { id: 'diet', label: 'Dieta', icon: Utensils },
  { id: 'profile', label: 'Perfil', icon: User },
];

function AppContent() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isSkinShopOpen, setIsSkinShopOpen] = useState(false);
  const [isTitlesOpen, setIsTitlesOpen] = useState(false);
  const [isLevelingUp, setIsLevelingUp] = useState(false);

  const {
    activeUser,
    toast,
    checkInToday,
    unlockCelebration,
    dismissUnlockCelebration,
    levelUpCelebration,
    dismissLevelUpCelebration,
    classLevelUpCelebration,
    dismissClassLevelUpCelebration,
    routineMasterUnlockedAt,
    buyShopItem,
    buyGlove,
    equipGlove,
    useRpgPotion,
    equipCosmetic,
    equipTitle,
    dismissTitleUnlockPopup,
    dismissBossCounterattack,
    buySkinItem,
    equipSkinItem,
    setDietGoal,
    updateDietSettings,
    addWaterIntake,
    logDietMeal,
    deleteDietMeal,
    toggleNoSugarMission,
    logDietWeight,
    toggleTaskCompletion,
    saveTask,
    deleteTask,
    updateProfile,
    addTransaction,
    deleteTransaction,
    addCategory,
    saveCreditCard,
    deleteCreditCard,
    payCardInvoice,
    addInvestment,
    deleteInvestment,
    saveGoal,
    setPrimaryGoal,
    deleteGoal,
    depositToGoal,
    removerDaMeta,
    editarValorMeta,
    logWorkoutWithRecord,
    updateWorkout,
    deleteWorkout,
    updatePersonalRecord,
    deletePersonalRecord,
    dismissBossOutcome,
    dismissLastRpgAttack,
    executeRpgAttack,
    retryCurrentRpgWave,
    resolveOpeningEnemyTurn,
    bossHit,
    loadDemoData,
    clearDemoData,
  } = useApiceStore();

  const levelInfo = getLevelInfo(activeUser.totalXp);

  useEffect(() => {
    if (!routineMasterUnlockedAt) return;
    playAchievementChime();
    fireGoldConfetti();
  }, [routineMasterUnlockedAt]);

  useEffect(() => {
    if (!levelUpCelebration) return;
    setIsLevelingUp(true);
    const t = setTimeout(() => setIsLevelingUp(false), 3800);
    return () => clearTimeout(t);
  }, [levelUpCelebration]);

  const navigate = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeLabel =
    NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Início';

  const hasGoldTheme =
    activeUser.equippedCosmetics?.theme === 'dark-gold' ||
    Boolean(activeUser.equippedCosmetics?.isGoldenProfile);

  return (
    <div
      className={`relative min-h-screen text-[#EAF1FF] flex flex-col lg:flex-row ${
        hasGoldTheme
          ? 'bg-gradient-to-br from-[#0B0903] via-[#081426] to-[#171204]'
          : 'bg-[#081426]'
      }`}
    >
      <AmbientParticles />
      {/* Desktop Left Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r p-5 justify-between ${
          hasGoldTheme
            ? 'border-amber-500/35 bg-[#0F131F]'
            : 'border-[#1D3E73]/70 bg-[#0A182E]'
        }`}
      >
        <div className="space-y-8">
          <div className="px-1">
            <ApiceLogo />
          </div>

          <nav className="space-y-1.5" aria-label="Navegação principal">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#438DFF] text-[#EAF1FF]'
                      : 'text-[#9BB5DC] hover:bg-[#12315B]/60 hover:text-[#EAF1FF]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-[#1D3E73]/60">
          <button
            type="button"
            onClick={() => setIsShopOpen(true)}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#081426] border border-[#1D3E73] text-xs font-semibold hover:border-[#438DFF] transition-colors"
          >
            <span className="flex items-center gap-1.5 text-amber-300 font-mono-num font-bold">
              🪙 {(activeUser.coins ?? 0).toLocaleString('pt-BR')} moedas
            </span>
            <span className="text-[#82B6FF]">Loja →</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('profile')}
            className="w-full rounded-xl border border-[#1D3E73] bg-[#081426] p-3 flex items-center gap-3 text-left hover:border-[#438DFF]/60 transition-colors"
          >
            <UserAvatarSkin
              user={activeUser}
              size="sm"
              isLevelingUp={isLevelingUp}
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-[#EAF1FF] truncate">
                {activeUser.profile.name}
              </div>
              <div className="text-[11px] font-mono-num text-[#82B6FF]">
                {levelInfo.fullTitle}
              </div>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="relative z-10 flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Mobile Compact Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 h-12 px-3 border-b border-[#1D3E73]/70 bg-[#081426]/90 backdrop-blur-md flex items-center justify-between gap-2">
          <ApiceLogo />
          <button
            type="button"
            onClick={() => setIsShopOpen(true)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#12315B]/80 border border-[#1D3E73] text-[11px] font-semibold hover:border-[#438DFF] transition-colors"
          >
            <span className="text-amber-300 font-mono-num font-bold">
              🪙 {(activeUser.coins ?? 0).toLocaleString('pt-BR')} moedas
            </span>
            <span className="text-[#82B6FF]">| Loja →</span>
          </button>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('profile')}
              aria-label="Abrir perfil"
              className="shrink-0"
            >
              <UserAvatarSkin user={activeUser} size="xs" />
            </button>
          </div>
        </header>

        {/* Desktop Top Strip */}
        <div className="hidden lg:flex items-center justify-between px-8 py-3.5 border-b border-[#1D3E73]/50 bg-[#081426]/70 backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs text-[#8CA8D4]">
            <span className="font-bold text-[#EAF1FF]">{activeLabel}</span>
            <span>·</span>
            <span className="text-[#82B6FF] font-semibold">{levelInfo.fullTitle}</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsShopOpen(true)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0D1E38] border border-[#1D3E73] text-xs font-semibold text-[#EAF1FF] hover:border-[#438DFF] hover:bg-[#12315B]/60 transition-all shadow-sm"
            >
              <span className="text-amber-300 font-mono-num font-bold">
                🪙 {(activeUser.coins ?? 0).toLocaleString('pt-BR')} moedas
              </span>
              <span className="text-[#82B6FF] font-bold">| Loja →</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('profile')}
              aria-label="Abrir perfil"
              className="shrink-0"
            >
              <UserAvatarSkin user={activeUser} size="sm" />
            </button>
          </div>
        </div>

        {/* Viewport Content with smooth right-to-left tab slide */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 lg:pb-10 overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 26 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              {activeTab === 'home' && (
                <HomeView
                  user={activeUser}
                  bossHit={bossHit}
                  onToggleTask={toggleTaskCompletion}
                  onExecuteAttack={executeRpgAttack}
                  onRetryBattle={retryCurrentRpgWave}
                  onResolveOpeningEnemyTurn={resolveOpeningEnemyTurn}
                  onUsePotion={useRpgPotion}
                  onDepositToGoal={depositToGoal}
                  onNavigate={navigate}
                  onLoadDemo={loadDemoData}
                  onClearDemo={clearDemoData}
                  onUpdateProfile={updateProfile}
                  onDismissLastAttack={dismissLastRpgAttack}
                  onCheckIn={checkInToday}
                  onOpenShop={() => setIsShopOpen(true)}
                  onOpenSkinShop={() => setIsSkinShopOpen(true)}
                  onOpenTitles={() => setIsTitlesOpen(true)}
                />
              )}

              {activeTab === 'routine' && (
                <RoutineView
                  user={activeUser}
                  routineMasterUnlockedAt={routineMasterUnlockedAt}
                  onToggleTask={toggleTaskCompletion}
                  onSaveTask={saveTask}
                  onDeleteTask={deleteTask}
                />
              )}

              {activeTab === 'finance' && (
                <FinanceView
                  user={activeUser}
                  onAddTransaction={addTransaction}
                  onDeleteTransaction={deleteTransaction}
                  onAddCategory={addCategory}
                  onSaveCard={saveCreditCard}
                  onDeleteCard={deleteCreditCard}
                  onPayCard={payCardInvoice}
                  onAddInvestment={addInvestment}
                  onDeleteInvestment={deleteInvestment}
                  onUpdateBudgetSettings={(monthlyBudget, autoReservePct) =>
                    updateProfile({ monthlyBudget, autoReservePct })
                  }
                />
              )}

              {activeTab === 'goals' && (
                <GoalsView
                  user={activeUser}
                  onSaveGoal={saveGoal}
                  onSetPrimaryGoal={setPrimaryGoal}
                  onDeleteGoal={deleteGoal}
                  onDeposit={depositToGoal}
                  onWithdraw={removerDaMeta}
                  onEditAmount={editarValorMeta}
                />
              )}

              {activeTab === 'performance' && (
                <PerformanceView
                  user={activeUser}
                  onLogWorkoutWithRecord={logWorkoutWithRecord}
                  onUpdateWorkout={updateWorkout}
                  onDeleteWorkout={deleteWorkout}
                  onUpdatePR={updatePersonalRecord}
                  onDeletePR={deletePersonalRecord}
                />
              )}

              {activeTab === 'diet' && (
                <DietView
                  user={activeUser}
                  onSetGoal={setDietGoal}
                  onUpdateSettings={updateDietSettings}
                  onAddWater={addWaterIntake}
                  onLogMeal={logDietMeal}
                  onDeleteMeal={deleteDietMeal}
                  onToggleNoSugar={toggleNoSugarMission}
                  onLogWeight={logDietWeight}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileView
                  user={activeUser}
                  onUpdateProfile={updateProfile}
                  onOpenShop={() => setIsShopOpen(true)}
                  onOpenSkinShop={() => setIsSkinShopOpen(true)}
                  onOpenTitles={() => setIsTitlesOpen(true)}
                  onEquipCosmetic={equipCosmetic}
                  isLevelingUp={isLevelingUp}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar — Rotina | Finanças | INÍCIO (central) | Treino | Dieta */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 pb-safe border-t border-[#1D3E73] bg-[#081426]/95 backdrop-blur-md"
        aria-label="Navegação inferior"
      >
        <div className="max-w-md mx-auto h-full grid grid-cols-5 items-center px-1">
          {[
            { id: 'routine' as NavTab, label: 'Rotina', icon: ListChecks },
            { id: 'finance' as NavTab, label: 'Finanças', icon: Wallet },
            { id: 'home' as NavTab, label: 'Início', icon: Home, isCenter: true },
            { id: 'performance' as NavTab, label: 'Treino', icon: Dumbbell },
            { id: 'diet' as NavTab, label: 'Dieta', icon: Utensils },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;

            if (item.isCenter) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate('home')}
                  aria-label="Início"
                  className="h-full w-full flex flex-col items-center justify-end pb-1.5 group"
                >
                  <span
                    className={`-mt-5 w-12 h-12 rounded-full flex items-center justify-center border-4 border-[#081426] transition-all ${
                      active
                        ? 'bg-[#438DFF] text-[#EAF1FF] ring-2 ring-[#82B6FF]/80 shadow-[0_4px_20px_rgba(67,141,255,0.55)] scale-105'
                        : 'bg-[#438DFF] text-[#EAF1FF] shadow-[0_4px_14px_rgba(67,141,255,0.38)] hover:bg-[#5A9CFF]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <span
                    className={`text-[10px] font-bold tracking-tight mt-0.5 ${
                      active ? 'text-[#EAF1FF]' : 'text-[#82B6FF]'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`h-full w-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-[#438DFF]' : 'text-[#8CA8D4]'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span className="text-[10px] font-medium tracking-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-4 z-50 rounded-xl border border-[#438DFF]/50 bg-[#12315B] px-4 py-2.5 text-xs font-semibold text-[#EAF1FF] shadow-2xl"
        >
          {toast}
        </div>
      )}

      <AchievementUnlockBanner
        achievement={unlockCelebration}
        onDismiss={dismissUnlockCelebration}
      />

      <LevelUpModal
        celebration={levelUpCelebration}
        avatarUrl={activeUser.profile.avatarUrl}
        userName={activeUser.profile.name}
        onDismiss={dismissLevelUpCelebration}
        onOpenShop={() => setIsShopOpen(true)}
      />

      <ClassLevelUpModal
        celebration={classLevelUpCelebration}
        onDismiss={dismissClassLevelUpCelebration}
      />

      <ShopModal
        isOpen={isShopOpen}
        onClose={() => setIsShopOpen(false)}
        user={activeUser}
        onBuyItem={buyShopItem}
        onBuyGlove={buyGlove}
        onEquipGlove={equipGlove}
        onEquipCosmetic={equipCosmetic}
        onUsePotion={useRpgPotion}
      />

      <SkinShopModal
        isOpen={isSkinShopOpen}
        onClose={() => setIsSkinShopOpen(false)}
        user={activeUser}
        onBuySkin={buySkinItem}
        onEquipSkin={equipSkinItem}
      />

      <TitlesCollectionModal
        isOpen={isTitlesOpen}
        onClose={() => setIsTitlesOpen(false)}
        user={activeUser}
        onEquipTitle={equipTitle}
      />

      <TitleUnlockPopupModal
        titleUnlock={activeUser.pendingTitleUnlock ?? null}
        onEquipNow={equipTitle}
        onDismiss={dismissTitleUnlockPopup}
      />

      <BossCounterattackModal
        event={activeUser.pendingBossCounterattack ?? null}
        onClose={dismissBossCounterattack}
      />

      <BossOutcomeModal
        outcome={activeUser.pendingBossOutcome ?? null}
        onClose={dismissBossOutcome}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
