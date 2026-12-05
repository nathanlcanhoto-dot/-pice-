import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Dumbbell,
  Flame,
  Plus,
  Target,
  Trophy,
  Wallet,
} from 'lucide-react';
import {
  ApiceUserData,
  AtletaSkillId,
  BossHitAnimationData,
  NavTab,
  RpgBattleItemId,
  RpgEnemyTurnHit,
  RpgTargetId,
  UserProfile,
} from '../../types/apice';
import {
  computeCaloriesBurnedSummary,
  computeStreak,
  formatBRL,
  getLevelInfo,
  getRelativeDateISO,
  getTodayISO,
} from '../../utils/rpg';
import { RpgBattleCard } from '../common/RpgBattleCard';
import { FireCalendar } from '../common/FireCalendar';
import { AthleteModal } from '../common/AthleteModal';

interface HomeViewProps {
  user: ApiceUserData;
  bossHit?: BossHitAnimationData | null;
  onToggleTask: (taskId: string, date?: string) => void;
  onExecuteAttack: (
    taskId: string,
    target: RpgTargetId,
    date?: string,
    skillId?: AtletaSkillId
  ) => boolean;
  onRetryBattle?: () => void;
  onResolveOpeningEnemyTurn?: (date?: string) => RpgEnemyTurnHit[];
  onUsePotion?: (itemId: RpgBattleItemId) => void;
  onDepositToGoal: (goalId: string, amount: number) => void;
  onNavigate: (tab: NavTab) => void;
  onLoadDemo: () => void;
  onClearDemo: () => void;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onDismissLastAttack?: () => void;
  onCheckIn?: () => void;
  onOpenShop?: () => void;
  onOpenSkinShop?: () => void;
  onOpenTitles?: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  user,
  bossHit,
  onToggleTask,
  onExecuteAttack,
  onRetryBattle,
  onResolveOpeningEnemyTurn,
  onUsePotion,
  onDepositToGoal,
  onNavigate,
  onClearDemo,
  onUpdateProfile,
  onDismissLastAttack,
  onCheckIn,
  onOpenShop,
  onOpenTitles,
}) => {
  const [guardarOpen, setGuardarOpen] = useState(false);
  const [guardarValor, setGuardarValor] = useState('');
  const [isAthleteModalOpen, setIsAthleteModalOpen] = useState(false);

  const today = getTodayISO();
  const weekCutoff = getRelativeDateISO(-6);
  const monthPrefix = today.slice(0, 7);

  const levelInfo = getLevelInfo(user.totalXp);
  const isNearLevelUp =
    !levelInfo.isMaxLevel &&
    (levelInfo.xpRemainingToNextLevel <= levelInfo.xpRequiredForNext * 0.2 ||
      levelInfo.progressPct >= 80);

  const streak = computeStreak(
    user.consistencyLog,
    today,
    user.streakResetDate
  );
  const isCheckedInToday =
    (user.consistencyLog[today] ?? 0) > 0 &&
    (!user.streakResetDate || today > user.streakResetDate);

  const metaPrincipal = useMemo(() => {
    const mapped = user.goals.map((g) => ({
      id: g.id,
      titulo: g.name,
      imagem: g.imageUrl,
      atual: g.currentAmount,
      meta: g.targetAmount,
      ePrincipal: Boolean(g.isPrimary),
    }));
    return mapped.find((s) => s.ePrincipal) || mapped[0] || null;
  }, [user.goals]);

  const metaPrincipalPct =
    metaPrincipal && metaPrincipal.meta > 0
      ? Math.min(100, Math.max(0, (metaPrincipal.atual / metaPrincipal.meta) * 100))
      : 0;

  const routineSummary = useMemo(() => {
    const total = user.tasks.length;
    const done = user.tasks.filter((t) => t.completedDates.includes(today)).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, pct };
  }, [user.tasks, today]);

  const workoutStats = useMemo(() => {
    let todayCount = 0;
    let weekCount = 0;
    let monthCount = 0;
    const byType = new Map<string, number>();

    for (const wk of user.workouts) {
      if (wk.date === today) todayCount += 1;
      if (wk.date >= weekCutoff) weekCount += 1;
      if (wk.date.startsWith(monthPrefix)) {
        monthCount += 1;
      }
      byType.set(wk.type, (byType.get(wk.type) ?? 0) + 1);
    }

    let topType = 'Nenhum';
    let topTypeCount = 0;
    for (const [t, c] of byType.entries()) {
      if (c > topTypeCount) {
        topType = t;
        topTypeCount = c;
      }
    }

    const calories = computeCaloriesBurnedSummary(user);
    const topPrs = [...user.personalRecords].slice(0, 3);

    return {
      todayCount,
      weekCount,
      monthCount,
      topType,
      topTypeCount,
      monthKcal: calories.monthKcal,
      topPrs,
    };
  }, [user, today, weekCutoff, monthPrefix]);

  const handleConfirmGuardar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!metaPrincipal) return;
    const val = Number(guardarValor);
    if (!val || val <= 0) return;
    onDepositToGoal(metaPrincipal.id, val);
    setGuardarValor('');
    setGuardarOpen(false);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* 1. Barra de Nível Simples e Fina (Colada no topo do RPG, clicável para abrir dados do personagem) */}
      <div
        onClick={() => setIsAthleteModalOpen(true)}
        className="flex items-center gap-3 px-1 py-1 text-xs text-[#EAF1FF] cursor-pointer hover:bg-white/[0.04] rounded-lg transition-colors group"
        title="Clique para ver os Atributos do Personagem"
      >
        <span className="font-mono-num font-bold text-white group-hover:text-[#82B6FF] transition-colors">
          Nv. {levelInfo.level}
        </span>
        <div className="flex-1 h-1.5 rounded-full bg-[#081426] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#3B82F6]"
            style={{ width: `${levelInfo.progressPct}%` }}
          />
        </div>
        <span className="font-mono-num text-[11px] text-[#8CA8D4] whitespace-nowrap">
          {levelInfo.currentXpInLevel} / {levelInfo.xpRequiredForNext} XP
        </span>
      </div>

      {/* 2. Campo de Batalha RPG (No meio, logo abaixo da barra de nível) */}
      <RpgBattleCard
        user={user}
        todayISO={today}
        bossHit={bossHit}
        onExecuteAttack={onExecuteAttack}
        onRetryBattle={onRetryBattle}
        onResolveOpeningEnemyTurn={onResolveOpeningEnemyTurn}
        onUsePotion={onUsePotion}
        onOpenShop={onOpenShop}
        onNavigate={onNavigate}
        onUpdateProfile={onUpdateProfile}
        onDismissLastAttack={onDismissLastAttack}
        onOpenCharacterModal={() => setIsAthleteModalOpen(true)}
      />

      {/* 3. Rotina de Hoje (Logo abaixo do RPG, faixa fina e simples) */}
      <div
        onClick={() => onNavigate('routine')}
        className="cursor-pointer px-3 py-1.5 bg-[#0D1E38]/90 border border-[#1D3E73]/40 rounded-md space-y-1 hover:border-[#438DFF]/50 transition-colors"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-blue-500/20 flex items-center justify-center">
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <span className="text-xs font-bold text-[#EAF1FF]">
              Rotina de Hoje
            </span>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-semibold text-[#82B6FF]">
            <span>{routineSummary.done}/{routineSummary.total} concluídas</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>
        <div className="h-1 w-full rounded-full bg-[#081426] overflow-hidden">
          <div
            className="h-full rounded-full bg-blue-500 transition-all duration-300"
            style={{ width: `${routineSummary.pct}%` }}
          />
        </div>
      </div>

      {/* 4. Meta Principal */}
      {metaPrincipal ? (
        <section className="rounded-2xl border border-[#1D3E73]/65 bg-[#0D1E38] overflow-hidden shadow-lg">
          {metaPrincipal.imagem && (
            <div className="relative h-48 sm:h-60 w-full overflow-hidden">
              <img
                src={metaPrincipal.imagem}
                alt={metaPrincipal.titulo}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D1E38] via-[#0D1E38]/35 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#82B6FF]">
                    Meta Principal
                  </span>
                  <h2 className="font-display text-lg sm:text-xl font-extrabold text-white">
                    {metaPrincipal.titulo}
                  </h2>
                </div>
                <span className="font-mono-num text-base sm:text-lg font-extrabold text-[#82B6FF]">
                  {Math.round(metaPrincipalPct)}%
                </span>
              </div>
            </div>
          )}

          <div className="p-4 sm:p-5 space-y-3.5">
            {!metaPrincipal.imagem && (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-[#12315B] flex items-center justify-center shrink-0">
                    <Target className="w-5 h-5 text-[#438DFF]" />
                  </span>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#82B6FF]">
                      Meta Principal
                    </span>
                    <h2 className="font-display text-base sm:text-lg font-extrabold text-[#EAF1FF]">
                      {metaPrincipal.titulo}
                    </h2>
                  </div>
                </div>
                <span className="font-mono-num text-base font-extrabold text-[#82B6FF]">
                  {Math.round(metaPrincipalPct)}%
                </span>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="h-2.5 w-full rounded-full bg-[#081426] overflow-hidden border border-[#1D3E73]/50">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#60A5FA] transition-all duration-300"
                  style={{ width: `${metaPrincipalPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs font-mono-num">
                <span className="text-[#EAF1FF] font-bold">
                  {formatBRL(metaPrincipal.atual)}
                </span>
                <span className="text-[#8CA8D4]">
                  Meta: {formatBRL(metaPrincipal.meta)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {[50, 100, 500].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onDepositToGoal(metaPrincipal.id, preset)}
                    className="rounded-lg border border-[#1D3E73] bg-[#081426] px-2.5 py-1.5 text-xs font-mono-num font-semibold text-[#82B6FF] hover:border-[#438DFF] hover:text-white transition-colors"
                  >
                    +R$ {preset}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setGuardarOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#438DFF] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#5A9CFF] transition-colors"
              >
                <Wallet className="w-3.5 h-3.5" />
                Guardar
              </button>
            </div>

            {guardarOpen && (
              <form
                onSubmit={handleConfirmGuardar}
                className="pt-2.5 border-t border-[#1D3E73]/60 flex items-center gap-2"
              >
                <input
                  type="number"
                  required
                  min={1}
                  step="0.01"
                  value={guardarValor}
                  onChange={(e) => setGuardarValor(e.target.value)}
                  placeholder="Digite o valor R$"
                  className="flex-1 min-h-[38px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-xs font-mono-num text-[#EAF1FF] focus:border-[#438DFF] focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[38px] rounded-xl bg-[#438DFF] px-4 text-xs font-semibold text-white hover:bg-[#5A9CFF]"
                >
                  Confirmar
                </button>
              </form>
            )}
          </div>
        </section>
      ) : (
        <div className="rounded-2xl border border-[#1D3E73]/60 bg-[#0D1E38] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-[#9BB5DC]">
            <Target className="w-4 h-4 text-[#438DFF]" />
            <span>Defina sua meta principal em Metas</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('goals')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#438DFF] px-3.5 py-2 text-xs font-semibold text-white shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Criar Meta
          </button>
        </div>
      )}

      {/* 5. Streak + Calendário Unificados */}
      <FireCalendar user={user} onOpenTitles={onOpenTitles} />

      {/* 6. Treinos Registrados */}
      <section className="rounded-2xl border border-[#1D3E73]/60 bg-[#0D1E38] p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-4 h-4 text-[#438DFF]" />
            <h2 className="font-display text-sm sm:text-base font-bold text-[#EAF1FF]">
              Treinos Registrados
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('performance')}
            className="text-xs font-semibold text-[#82B6FF] hover:text-white transition-colors"
          >
            Ver treinos →
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-[#1D3E73]/55 bg-[#081426] p-2.5 text-center">
            <div className="text-[10px] text-[#8CA8D4] font-semibold">Hoje</div>
            <div className="font-mono-num text-base font-extrabold text-[#EAF1FF] mt-0.5">
              {workoutStats.todayCount}
            </div>
          </div>
          <div className="rounded-xl border border-[#1D3E73]/55 bg-[#081426] p-2.5 text-center">
            <div className="text-[10px] text-[#8CA8D4] font-semibold">Semana</div>
            <div className="font-mono-num text-base font-extrabold text-[#EAF1FF] mt-0.5">
              {workoutStats.weekCount}
            </div>
          </div>
          <div className="rounded-xl border border-[#1D3E73]/55 bg-[#081426] p-2.5 text-center">
            <div className="text-[10px] text-[#8CA8D4] font-semibold">Mês</div>
            <div className="font-mono-num text-base font-extrabold text-[#EAF1FF] mt-0.5">
              {workoutStats.monthCount}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-[#1D3E73]/55 bg-[#081426] p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8CA8D4]">
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              Sequência atual
            </div>
            <div className="font-mono-num text-sm font-bold text-[#EAF1FF]">
              {streak} {streak === 1 ? 'dia' : 'dias'}
            </div>
          </div>

          <div className="rounded-xl border border-[#1D3E73]/55 bg-[#081426] p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8CA8D4]">
              <Dumbbell className="w-3.5 h-3.5 text-[#82B6FF]" />
              Foco principal
            </div>
            <div className="text-sm font-bold text-[#EAF1FF] truncate">
              {workoutStats.topType}
            </div>
          </div>

          <div className="rounded-xl border border-[#1D3E73]/55 bg-[#081426] p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8CA8D4]">
              <Trophy className="w-3.5 h-3.5 text-amber-300" />
              Recordes (Top 3)
            </div>
            <div className="text-[11px] text-[#CFE0FA] truncate">
              {workoutStats.topPrs.length > 0
                ? workoutStats.topPrs.map((pr) => `${pr.exercise} ${pr.value}`).join(' · ')
                : 'Sem recordes ainda'}
            </div>
          </div>

          <div className="rounded-xl border border-[#1D3E73]/55 bg-[#081426] p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8CA8D4]">
              <Flame className="w-3.5 h-3.5 text-emerald-400" />
              Volume do mês
            </div>
            <div className="font-mono-num text-sm font-bold text-[#EAF1FF]">
              {workoutStats.monthKcal.toLocaleString('pt-BR')} kcal
            </div>
          </div>
        </div>
      </section>

      {/* Aviso discreto só se Modo Demo estiver ligado */}
      {user.hasDemoData && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#438DFF]/30 bg-[#12315B]/45 px-3 py-2 text-xs text-[#EAF1FF]">
          <span>Modo Demo ativo</span>
          <button
            type="button"
            onClick={onClearDemo}
            className="rounded-lg bg-[#081426] px-2.5 py-1 font-semibold border border-[#438DFF]/40 hover:border-[#438DFF]"
          >
            Limpar Demo
          </button>
        </div>
      )}

      {/* Modal do Atleta com foto grande, nome, nível e atributos pessoais */}
      <AthleteModal
        isOpen={isAthleteModalOpen}
        onClose={() => setIsAthleteModalOpen(false)}
        user={user}
      />
    </div>
  );
};
