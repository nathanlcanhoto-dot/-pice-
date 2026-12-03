import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Flame,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { ApiceUserData, NavTab, TaskItem } from '../../types/apice';
import { isRoutineMasterTask } from '../../data/presets';
import { playMissionDing } from '../../utils/feedbackEffects';
import {
  ATTRIBUTE_KEYS,
  calculateWorkoutCalories,
  computeAttributes,
  computeFinanceSummary,
  computeMaxStreak,
  computeStreak,
  evaluateAchievements,
  formatBRL,
  getDailyQuote,
  getGreetingByHour,
  getLevelInfo,
  getRelativeDateISO,
  getTodayISO,
} from '../../utils/rpg';
import { FireCalendar } from '../common/FireCalendar';
import { StreakWidget } from '../common/StreakWidget';
import { UserAvatarSkin } from '../common/UserAvatarSkin';
import { WeeklyBossCard } from '../common/WeeklyBossCard';
import { createWeeklyBoss } from '../../utils/bossEngine';
import { getTop3RecordsAcrossCategories } from '../../utils/workoutRecords';
import {
  getEquippedSkins,
  getEquippedTitleInfo,
  getTitleBadgeClasses,
} from '../../data/titlesAndSkins';

const AnimatedNumber: React.FC<{ value: number; resetKey?: string }> = ({
  value,
  resetKey = '',
}) => {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setDisplay(value);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 480;
    setDisplay(0);

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, resetKey]);

  return <>{display.toLocaleString('pt-BR')}</>;
};

const MUSCLE_KEYWORDS: { label: string; pattern: RegExp }[] = [
  { label: 'Peito', pattern: /\b(peito|peitoral|supino|crucifixo|crossover)\b/i },
  { label: 'Costas', pattern: /\b(costas|dorsal|remada|puxada|barra fixa|pulldown)\b/i },
  { label: 'Pernas', pattern: /\b(perna|pernas|agachamento|leg ?press|quadr[ií]ceps|posterior|panturrilha|stiff)\b/i },
  { label: 'Ombros', pattern: /\b(ombro|ombros|deltoide|desenvolvimento|eleva[cç][aã]o)\b/i },
  { label: 'Braços', pattern: /\b(bra[cç]o|bra[cç]os|b[ií]ceps|tr[ií]ceps|rosca|antebra[cç]o)\b/i },
  { label: 'Abdômen', pattern: /\b(abd[oô]men|core|prancha|abdominal)\b/i },
];

interface HomeViewProps {
  user: ApiceUserData;
  onToggleTask: (taskId: string, date?: string) => void;
  onDepositToGoal: (goalId: string, amount: number) => void;
  onNavigate: (tab: NavTab) => void;
  onLoadDemo: () => void;
  onClearDemo: () => void;
  onCheckIn?: () => void;
  onOpenShop?: () => void;
  onOpenSkinShop?: () => void;
  onOpenTitles?: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  user,
  onToggleTask,
  onDepositToGoal,
  onNavigate,
  onLoadDemo,
  onClearDemo,
  onCheckIn,
  onOpenShop,
  onOpenSkinShop,
  onOpenTitles,
}) => {
  const [guardarOpen, setGuardarOpen] = useState(false);
  const [guardarValor, setGuardarValor] = useState('');
  const [poppedTasks, setPoppedTasks] = useState<Record<string, number>>({});
  const [workoutTab, setWorkoutTab] = useState<'today' | 'week' | 'month'>('week');

  const handleToggleHomeMission = (task: TaskItem) => {
    if (isRoutineMasterTask(task)) return;
    const wasDone = task.completedDates.includes(today);
    if (!wasDone) {
      playMissionDing();
      const stamp = Date.now();
      setPoppedTasks((prev) => ({ ...prev, [task.id]: stamp }));
      setTimeout(() => {
        setPoppedTasks((prev) => {
          if (prev[task.id] !== stamp) return prev;
          const copy = { ...prev };
          delete copy[task.id];
          return copy;
        });
      }, 750);
    }
    onToggleTask(task.id, today);
  };

  const today = getTodayISO();
  const greeting = getGreetingByHour();
  const quote = getDailyQuote(today);
  const levelInfo = getLevelInfo(user.totalXp);
  const streak = computeStreak(user.consistencyLog, today);
  const equippedTitle = getEquippedTitleInfo(user);
  const titleClasses = getTitleBadgeClasses(equippedTitle.color);
  const equippedSkins = getEquippedSkins(user);
  const attributes = useMemo(() => computeAttributes(user), [user]);
  const achievements = useMemo(() => evaluateAchievements(user), [user]);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  // Meta Principal 100% dinâmica vinda de Sonhos/Metas
  const sonhos = useMemo(
    () =>
      user.goals.map((g) => ({
        id: g.id,
        titulo: g.name,
        imagem: g.imageUrl,
        atual: g.currentAmount,
        meta: g.targetAmount,
        ePrincipal: Boolean(g.isPrimary),
      })),
    [user.goals]
  );
  const metaPrincipal = sonhos.find((s) => s.ePrincipal) || sonhos[0];
  const metaPrincipalPct =
    metaPrincipal && metaPrincipal.meta > 0
      ? Math.min(100, Math.max(0, (metaPrincipal.atual / metaPrincipal.meta) * 100))
      : 0;
  const metaPrincipalRestante = metaPrincipal
    ? Math.max(0, metaPrincipal.meta - metaPrincipal.atual)
    : 0;

  // All 15 missions of the active class (plus any user-created custom missions)
  const todaysTasks = useMemo(() => user.tasks, [user.tasks]);

  const completedTodayCount = todaysTasks.filter((t) =>
    t.completedDates.includes(today)
  ).length;
  const completionPct =
    todaysTasks.length > 0
      ? Math.round((completedTodayCount / todaysTasks.length) * 100)
      : 0;

  // Financial summary — Única fonte da verdade (sincronizada com Finanças e Sonhos)
  const financeSummary = useMemo(() => {
    const s = computeFinanceSummary(user);
    return {
      balance: s.availableBalance,
      patrimony: s.patrimony,
      reserved: s.reserved + s.invested,
      income: s.income,
      expense: s.expense,
    };
  }, [user]);

  const maxAttr = Math.max(30, ...Object.values(attributes));

  const workoutInsights = useMemo(() => {
    const weekCutoff = getRelativeDateISO(-6);
    const currentMonth = today.slice(0, 7);
    const [yearStr, monthStr] = currentMonth.split('-');
    const prevMonthDate = new Date(Number(yearStr), Number(monthStr) - 2, 1);
    const prevMonth = `${prevMonthDate.getFullYear()}-${String(
      prevMonthDate.getMonth() + 1
    ).padStart(2, '0')}`;

    let todayCount = 0;
    let todayMinutes = 0;
    let todayKcal = 0;
    let weekCount = 0;
    let weekMinutes = 0;
    let weekKcal = 0;
    let monthCount = 0;
    let monthMinutes = 0;
    let monthKcal = 0;
    let prevMonthKcal = 0;

    const workoutDateLog: Record<string, number> = {};
    const muscleCounts: Record<string, number> = {};

    for (const wk of user.workouts) {
      const kcal =
        wk.calories !== undefined
          ? wk.calories
          : calculateWorkoutCalories(
              wk.type,
              wk.durationMinutes,
              wk.intensity,
              user.profile.weightKg
            );

      workoutDateLog[wk.date] = (workoutDateLog[wk.date] ?? 0) + 1;

      if (wk.date === today) {
        todayCount += 1;
        todayMinutes += wk.durationMinutes;
        todayKcal += kcal;
      }
      if (wk.date >= weekCutoff) {
        weekCount += 1;
        weekMinutes += wk.durationMinutes;
        weekKcal += kcal;
      }
      if (wk.date.startsWith(currentMonth)) {
        monthCount += 1;
        monthMinutes += wk.durationMinutes;
        monthKcal += kcal;
      } else if (wk.date.startsWith(prevMonth)) {
        prevMonthKcal += kcal;
      }

      const matchedMuscle = MUSCLE_KEYWORDS.find((m) =>
        m.pattern.test(wk.notes || '')
      )?.label;
      const fallbackGroup =
        wk.type === 'Corrida' || wk.type === 'Caminhada' || wk.type === 'Corda'
          ? 'Pernas / Cardio'
          : wk.type === 'Boxe' || wk.type === 'Jiu Jitsu'
          ? 'Superior / Luta'
          : wk.type;
      const groupKey = matchedMuscle || fallbackGroup;
      muscleCounts[groupKey] = (muscleCounts[groupKey] ?? 0) + 1;
    }

    const workoutStreak = computeStreak(workoutDateLog, today);
    const workoutMaxStreak = computeMaxStreak(workoutDateLog);

    const top3Records = getTop3RecordsAcrossCategories(user.personalRecords);
    const latestPr = top3Records[0]?.record ?? null;

    const topMuscleEntry = Object.entries(muscleCounts).sort(
      (a, b) => b[1] - a[1]
    )[0];
    const topMuscleName = topMuscleEntry ? topMuscleEntry[0] : 'Nenhum treino';
    const topMusclePct =
      topMuscleEntry && user.workouts.length > 0
        ? Math.round((topMuscleEntry[1] / user.workouts.length) * 100)
        : 0;

    let volumeDeltaLabel = 'Registre treinos no mês';
    let volumeDeltaPositive: boolean | null = null;
    if (prevMonthKcal > 0) {
      const pct = Math.round(((monthKcal - prevMonthKcal) / prevMonthKcal) * 100);
      volumeDeltaPositive = pct >= 0;
      volumeDeltaLabel = `${pct >= 0 ? '↑' : '↓'} ${Math.abs(pct)}% vs mês passado`;
    } else if (monthKcal > 0) {
      volumeDeltaPositive = true;
      volumeDeltaLabel = '↑ 100% vs mês passado';
    }

    const workoutsToNextLevel = levelInfo.isMaxLevel
      ? 0
      : Math.max(1, Math.ceil(levelInfo.xpRemainingToNextLevel / 50));

    return {
      todayCount,
      todayMinutes,
      todayKcal,
      weekCount,
      weekMinutes,
      weekKcal,
      monthCount,
      monthMinutes,
      monthKcal,
      workoutStreak,
      workoutMaxStreak,
      latestPr,
      top3Records,
      topMuscleName,
      topMusclePct,
      volumeDeltaLabel,
      volumeDeltaPositive,
      workoutsToNextLevel,
    };
  }, [
    user.workouts,
    user.personalRecords,
    user.profile.weightKg,
    today,
    levelInfo.isMaxLevel,
    levelInfo.xpRemainingToNextLevel,
  ]);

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
    <div className="space-y-6">
      {/* Demo Mode Notice Banner */}
      {user.hasDemoData ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#438DFF]/40 bg-[#12315B]/60 px-4 py-3 text-xs text-[#EAF1FF]">
          <span>
            <strong className="text-[#82B6FF]">Modo Demonstrativo ativo:</strong>{' '}
            os registros marcados com [DEMO] são ilustrativos para você explorar os recursos.
          </span>
          <button
            type="button"
            onClick={onClearDemo}
            className="rounded-lg bg-[#081426] px-3 py-1.5 text-xs font-semibold text-[#EAF1FF] border border-[#438DFF]/40 hover:bg-[#16396B] transition-colors whitespace-nowrap shrink-0"
          >
            Limpar Dados Demo
          </button>
        </div>
      ) : (
        user.transactions.length === 0 &&
        user.workouts.length === 0 &&
        user.goals.length === 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1D3E73] bg-[#0D1E38] px-4 py-3 text-xs text-[#9BB5DC]">
            <span>
              Sua conta está limpa e pronta para uso real. Quer testar gráficos e insights primeiro?
            </span>
            <button
              type="button"
              onClick={onLoadDemo}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#12315B] px-3 py-1.5 text-xs font-semibold text-[#EAF1FF] border border-[#438DFF]/30 hover:bg-[#19427A] transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#438DFF]" />
              Carregar Exemplo Demo
            </button>
          </div>
        )
      )}

      {/* 1. Card do Usuário */}
      <section
        className={`relative overflow-hidden rounded-3xl border transition-all ${
          equippedSkins.aura.cardAuraClass ||
          'border-[#1D3E73] bg-gradient-to-br from-[#0D1E38] via-[#0B1930] to-[#081426]'
        }`}
      >
        <div className="relative z-10 p-6 sm:p-8 flex items-center justify-between gap-6">
          <div className="space-y-3 min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#9BB5DC]">
              <div className="flex items-center gap-2 flex-wrap">
                <img
                  src="/apice-logo-mark.png"
                  alt="Logo ÁPICE"
                  className="h-5 w-auto object-contain shrink-0 sm:hidden"
                />
                <span>ÁPICE Diário</span>
                <span aria-hidden="true">·</span>
                <span>{user.profile.characterClass}</span>
                <span aria-hidden="true">·</span>
                <span>{levelInfo.sublevelTitle}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onOpenShop && (
                  <button
                    type="button"
                    onClick={onOpenShop}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#081426]/90 border border-[#1D3E73] text-xs font-semibold text-[#EAF1FF] hover:border-[#438DFF] hover:bg-[#12315B]/60 transition-colors shadow-sm"
                  >
                    <span className="text-amber-300 font-mono-num font-bold">
                      🪙 {(user.coins ?? 0).toLocaleString('pt-BR')} moedas
                    </span>
                    <span className="text-[#82B6FF]">| Loja →</span>
                  </button>
                )}
                {onOpenSkinShop && (
                  <button
                    type="button"
                    onClick={onOpenSkinShop}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#12315B] border border-[#438DFF]/50 text-xs font-bold text-[#EAF1FF] hover:bg-[#19427A] transition-colors shadow-sm"
                  >
                    <span>👕 Loja de Skin</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <UserAvatarSkin user={user} size="lg" />
              <div className="min-w-0 space-y-1">
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#EAF1FF] flex flex-wrap items-center gap-2">
                  <span>
                    {greeting}, {user.profile.name}.
                  </span>
                  {user.equippedCosmetics?.hasCrown && (
                    <span title="Coroa LENDA" className="text-2xl">👑</span>
                  )}
                  {user.equippedCosmetics?.badge && (
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#12315B] text-[#82B6FF] border border-[#1D3E73] font-medium tracking-normal">
                      {user.equippedCosmetics.badge}
                    </span>
                  )}
                </h1>

                <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num">
                  <span className="font-bold text-[#82B6FF]">
                    NV.{levelInfo.level} {user.profile.name}
                  </span>
                  <span className="text-[#6E8AB5]">·</span>
                  <button
                    type="button"
                    onClick={onOpenTitles}
                    title="Clique para abrir a Coleção de Títulos"
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-extrabold hover:brightness-110 transition-all ${titleClasses.pill}`}
                  >
                    <span>{equippedTitle.icon}</span>
                    <span>&ldquo;{equippedTitle.name}&rdquo;</span>
                  </button>
                  <span className="text-[#6E8AB5]">·</span>
                  <span className="font-bold text-[#EAF1FF]">
                    {user.totalXp.toLocaleString('pt-BR')} XP
                  </span>
                </div>
              </div>
            </div>

            <p className="text-sm sm:text-base text-[#D3E2FA] leading-relaxed">
              “{quote.text}”{' '}
              <span className="text-xs text-[#8CA8D4]">— {quote.author}</span>
            </p>
          </div>

          <div className="hidden sm:flex items-center justify-center shrink-0">
            <img
              src="/apice-logo-full.png"
              alt="Logo oficial ÁPICE"
              className="w-28 md:w-32 h-auto object-contain drop-shadow-[0_6px_22px_rgba(67,141,255,0.3)]"
            />
          </div>
        </div>
      </section>

      {/* Universal Streak Widget */}
      <StreakWidget
        consistencyLog={user.consistencyLog}
        onCheckIn={onCheckIn}
        isCheckedInToday={(user.consistencyLog[today] ?? 0) > 0}
      />

      {/* 2. META PRINCIPAL NO TOPO */}
      {metaPrincipal ? (
        <section className="rounded-3xl border border-[#438DFF]/45 bg-[#0D1E38] overflow-hidden shadow-xl">
          <div className="relative h-52 sm:h-64 w-full bg-[#12315B]">
            <img
              src={metaPrincipal.imagem}
              alt={metaPrincipal.titulo}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#081426] via-[#081426]/45 to-transparent" />
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#081426]/80 border border-[#438DFF]/40 px-3 py-1 text-xs font-semibold text-[#82B6FF]">
                <Target className="w-3.5 h-3.5 text-[#438DFF]" />
                Meta Principal
              </span>
              <button
                type="button"
                onClick={() => onNavigate('goals')}
                className="rounded-lg bg-[#081426]/80 border border-[#1D3E73] px-3 py-1 text-xs font-medium text-[#EAF1FF] hover:border-[#438DFF]"
              >
                Trocar em Sonhos
              </button>
            </div>
            <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#EAF1FF] leading-tight">
                {metaPrincipal.titulo}
              </h2>
              <span className="font-mono-num text-lg sm:text-xl font-extrabold text-[#82B6FF] shrink-0">
                {Math.round(metaPrincipalPct)}%
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            <div className="h-3 w-full rounded-full bg-[#081426] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#438DFF] transition-all duration-300"
                style={{ width: `${metaPrincipalPct}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-mono-num text-base sm:text-lg font-bold text-[#EAF1FF]">
                  {formatBRL(metaPrincipal.atual)} de {formatBRL(metaPrincipal.meta)}
                </div>
                <div className="font-mono-num text-xs sm:text-sm text-[#82B6FF] mt-0.5">
                  Faltam {formatBRL(metaPrincipalRestante)}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setGuardarOpen((prev) => !prev)}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#438DFF] px-6 py-2.5 text-sm font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF] transition-colors whitespace-nowrap"
              >
                <Wallet className="w-4 h-4" />
                Guardar
              </button>
            </div>

            {guardarOpen && (
              <form
                onSubmit={handleConfirmGuardar}
                className="pt-3 border-t border-[#1D3E73]/70 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
              >
                <div className="flex items-center gap-2">
                  {[50, 100, 200].map((presetVal) => (
                    <button
                      key={presetVal}
                      type="button"
                      onClick={() => setGuardarValor(String(presetVal))}
                      className="min-h-[40px] rounded-lg border border-[#1D3E73] bg-[#081426] px-3 text-xs font-mono-num font-semibold text-[#EAF1FF] hover:border-[#438DFF]"
                    >
                      +R$ {presetVal}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  required
                  min={1}
                  step="0.01"
                  value={guardarValor}
                  onChange={(e) => setGuardarValor(e.target.value)}
                  placeholder="Valor em R$"
                  className="flex-1 min-h-[40px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm font-mono-num text-[#EAF1FF] focus:border-[#438DFF] focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[40px] rounded-xl bg-[#438DFF] px-5 text-xs font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF]"
                >
                  Confirmar
                </button>
              </form>
            )}
          </div>
        </section>
      ) : (
        <section className="rounded-3xl border border-[#1D3E73] bg-[#0D1E38] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#82B6FF]">
              <Target className="w-4 h-4 text-[#438DFF]" />
              Meta Principal
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#EAF1FF]">
              Crie sua primeira meta em Sonhos
            </h2>
            <p className="text-xs text-[#8CA8D4]">
              Escolha uma imagem e defina seu objetivo financeiro para acompanhar aqui no topo.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('goals')}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#438DFF] px-5 py-2.5 text-sm font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Ir para Sonhos
          </button>
        </section>
      )}

      {/* 3. Seu Nível + Print para Story */}
      <section className="rounded-2xl border border-[#438DFF]/35 bg-[#0D1E38] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-[#8CA8D4]">Seu Nível</div>
            <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#EAF1FF] font-mono-num flex items-center gap-2">
              <span>{levelInfo.fullTitle}</span>
              {user.equippedCosmetics?.hasCrown && (
                <span title="Coroa LENDA" className="text-xl">👑</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div>
              <div className="text-xs text-[#8CA8D4]">Sequência</div>
              <div className="inline-flex items-center gap-1.5 font-display text-xl font-bold text-[#82B6FF] font-mono-num">
                <Flame className="w-5 h-5 text-[#438DFF] animate-flame-sway" />
                {streak} {streak === 1 ? 'dia' : 'dias'}
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#9BB5DC]">Progresso de XP</span>
            <span className="font-mono-num text-[#EAF1FF] font-semibold">
              {levelInfo.currentXpInLevel} / {levelInfo.xpRequiredForNext} XP
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-[#12315B] overflow-hidden">
            <motion.div
              animate={{ width: `${levelInfo.progressPct}%` }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-[#438DFF] to-[#82B6FF] xp-shimmer-overlay shadow-[0_0_10px_rgba(67,141,255,0.45)]"
            />
          </div>

          {/* Embaixo da barra de XP: 2 informações + barrinha fina */}
          <div className="mt-3 pt-3 border-t border-[#1D3E73]/60 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
              <span className="text-[#82B6FF] font-semibold font-mono-num">
                {levelInfo.level >= 250
                  ? 'Nível Máximo Atingido!'
                  : `Faltam ${levelInfo.xpRemainingToNextLevel} XP pra NV. ${levelInfo.level + 1}`}
              </span>
              <span className="text-[#9BB5DC]">
                {levelInfo.level >= 250
                  ? 'Rank Máximo: Ápice V LENDA'
                  : `Faltam ${levelInfo.levelsToNextSublevel} ${levelInfo.levelsToNextSublevel === 1 ? 'nível' : 'níveis'} pra ${levelInfo.nextSublevelTitle} (próximo subnível)`}
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-[#8CA8D4]">
                <span>Progresso do Subnível</span>
                <span className="font-mono-num font-semibold text-[#D3E2FA]">
                  {levelInfo.sublevelTitle} [{levelInfo.sublevelProgress}/10]
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#12315B] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#438DFF] to-[#82B6FF] transition-all duration-300"
                  style={{ width: `${(levelInfo.sublevelProgress / 10) * 100}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-end text-[11px] text-[#8CA8D4]">
            <span>
              {unlockedCount}/{achievements.length} conquistas
            </span>
          </div>
        </div>
      </section>

      {/* KPI Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.05 }}
          onClick={() => onNavigate('routine')}
          className="text-left rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5 hover:border-[#438DFF]/60 transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-[#8CA8D4]">
            <span>Rotina de Hoje</span>
            <CheckCircle2 className="w-4 h-4 text-[#438DFF]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-[#EAF1FF] font-mono-num">
            {completedTodayCount}/{todaysTasks.length}{' '}
            <span className="text-sm font-medium text-[#82B6FF]">
              ({completionPct}%)
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-[#12315B] overflow-hidden">
            <motion.div
              animate={{ width: `${completionPct}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="h-full bg-[#438DFF] xp-shimmer-overlay"
            />
          </div>
        </motion.button>

        <motion.button
          type="button"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.1 }}
          onClick={() => onNavigate('finance')}
          className="text-left rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5 hover:border-[#438DFF]/60 transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-[#8CA8D4]">
            <span>Saldo / Patrimônio</span>
            <Wallet className="w-4 h-4 text-[#438DFF]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-[#EAF1FF] font-mono-num">
            {formatBRL(financeSummary.balance)}
          </div>
          <div className="mt-2 text-xs text-[#8CA8D4] font-mono-num">
            Reserva acumulada: {formatBRL(financeSummary.reserved)}
          </div>
        </motion.button>
      </section>

      {/* BOSS DA SEMANA — Abaixo do perfil */}
      <WeeklyBossCard
        boss={user.weeklyBoss ?? createWeeklyBoss(today)}
        todayISO={today}
        user={user}
        onOpenTitles={onOpenTitles}
      />

      {/* CALENDÁRIO DE FOGO — Abaixo do Boss, acima de Treinos Registrados */}
      <FireCalendar user={user} onOpenTitles={onOpenTitles} />

      {/* Upgraded Treinos Registrados Card */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: 0.14 }}
        className="rounded-2xl border border-[#1D3E73] bg-gradient-to-br from-[#0D1E38] via-[#0B1A33] to-[#081426] p-5 space-y-5 shadow-[0_8px_28px_rgba(8,20,38,0.45)]"
      >
        {/* Top Header + Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#12315B] border border-[#438DFF]/40 flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4 text-[#438DFF]" />
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[#EAF1FF]">
                Treinos Registrados
              </h2>
              <p className="text-[11px] text-[#8CA8D4]">
                Desempenho físico & evolução de treino
              </p>
            </div>
          </div>

          <div
            className="inline-flex items-center rounded-xl border border-[#1D3E73] bg-[#081426] p-1 gap-1"
            role="tablist"
            aria-label="Período de treinos"
          >
            {(
              [
                { id: 'today', label: 'Hoje' },
                { id: 'week', label: 'Semana' },
                { id: 'month', label: 'Mês' },
              ] as const
            ).map((tab) => {
              const active = workoutTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setWorkoutTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    active
                      ? 'bg-[#438DFF] text-[#EAF1FF] shadow-[0_0_12px_rgba(67,141,255,0.45)]'
                      : 'text-[#8CA8D4] hover:text-[#EAF1FF] hover:bg-[#12315B]/50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Period Summary with Count-Up */}
        {(() => {
          const periodSessions =
            workoutTab === 'today'
              ? workoutInsights.todayCount
              : workoutTab === 'week'
              ? workoutInsights.weekCount
              : workoutInsights.monthCount;
          const periodMinutes =
            workoutTab === 'today'
              ? workoutInsights.todayMinutes
              : workoutTab === 'week'
              ? workoutInsights.weekMinutes
              : workoutInsights.monthMinutes;
          const goalTarget = workoutTab === 'today' ? 1 : workoutTab === 'week' ? 5 : 20;
          const goalProgressPct = Math.min(
            100,
            Math.round((periodSessions / goalTarget) * 100)
          );

          return (
            <div className="rounded-xl border border-[#1D3E73]/80 bg-[#081426]/75 p-4 space-y-3">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="flex items-baseline gap-4 flex-wrap">
                  <div>
                    <div className="font-display text-3xl font-extrabold text-[#EAF1FF] font-mono-num">
                      <AnimatedNumber value={periodSessions} resetKey={workoutTab} />{' '}
                      <span className="text-sm font-medium text-[#8CA8D4]">
                        {periodSessions === 1 ? 'treino' : 'treinos'}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs font-mono-num text-[#82B6FF] font-semibold">
                    <AnimatedNumber value={periodMinutes} resetKey={workoutTab} /> min{' '}
                    <span className="text-[#8CA8D4] font-normal">totais</span>
                  </div>
                </div>

                {workoutTab === 'today' && (
                  <div className="text-xs font-mono-num font-bold text-[#82B6FF]">
                    Meta do dia:{' '}
                    <span className="text-[#EAF1FF]">
                      <AnimatedNumber
                        value={Math.min(1, workoutInsights.todayCount)}
                        resetKey={workoutTab}
                      />
                      /1
                    </span>
                  </div>
                )}

                {workoutTab === 'week' && (
                  <div className="text-xs font-mono-num font-bold text-[#82B6FF]">
                    Meta semanal:{' '}
                    <span className="text-[#EAF1FF]">
                      <AnimatedNumber value={workoutInsights.weekCount} resetKey={workoutTab} />
                      /5 treinos
                    </span>
                  </div>
                )}

                {workoutTab === 'month' && (
                  <div className="text-xs font-mono-num font-bold text-[#82B6FF]">
                    Queima do mês:{' '}
                    <span className="text-[#EAF1FF]">
                      <AnimatedNumber value={workoutInsights.monthKcal} resetKey={workoutTab} /> kcal
                    </span>
                  </div>
                )}
              </div>

              <div className="h-2 w-full rounded-full bg-[#12315B] overflow-hidden">
                <motion.div
                  key={`period-bar-${workoutTab}-${goalProgressPct}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${goalProgressPct}%` }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-[#438DFF] to-[#82B6FF] xp-shimmer-overlay"
                />
              </div>
            </div>
          );
        })()}

        {/* 4 Mini-Cards in 2x2 Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* 1. Streak */}
          <div className="rounded-xl border border-[#1D3E73] bg-[#081426]/70 p-3.5 space-y-1">
            <div className="text-xs font-semibold text-[#9BB5DC] flex items-center gap-1.5">
              <span aria-hidden="true">🔥</span>
              <span>Streak</span>
            </div>
            <div className="font-display text-lg font-extrabold text-[#EAF1FF] font-mono-num">
              <AnimatedNumber value={workoutInsights.workoutStreak} resetKey="streak" />{' '}
              {workoutInsights.workoutStreak === 1 ? 'dia seguido' : 'dias seguidos'}
            </div>
            <div className="text-[11px] text-[#8CA8D4] font-mono-num">
              Recorde: {workoutInsights.workoutMaxStreak}{' '}
              {workoutInsights.workoutMaxStreak === 1 ? 'dia' : 'dias'}
            </div>
          </div>

          {/* 2. Recorde Pessoal (Top 3 categorias diferentes + Ver todos →) */}
          <div className="rounded-xl border border-[#1D3E73] bg-[#081426]/70 p-3.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold text-[#9BB5DC] flex items-center gap-1.5">
                <span aria-hidden="true">🏆</span>
                <span>Recorde Pessoal</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('performance')}
                className="text-[11px] font-bold text-[#82B6FF] hover:underline whitespace-nowrap"
              >
                Ver todos →
              </button>
            </div>
            {workoutInsights.top3Records.length === 0 ? (
              <>
                <div className="font-display text-base font-extrabold text-[#EAF1FF]">
                  Nenhum recorde ainda
                </div>
                <div className="text-[11px] text-[#82B6FF]">
                  Bata seu recorde hoje!
                </div>
              </>
            ) : (
              <div className="space-y-1">
                {workoutInsights.top3Records.map((item) => (
                  <div
                    key={item.record.id}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="text-[#EAF1FF] font-semibold truncate">
                      {item.emoji} {item.record.exercise}
                    </span>
                    <span className="font-mono-num font-bold text-[#82B6FF] shrink-0">
                      {item.record.value}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. Músculo mais treinado */}
          <div className="rounded-xl border border-[#1D3E73] bg-[#081426]/70 p-3.5 space-y-1.5">
            <div className="text-xs font-semibold text-[#9BB5DC] flex items-center gap-1.5">
              <span aria-hidden="true">💪</span>
              <span>Músculo mais treinado</span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-base font-extrabold text-[#EAF1FF] truncate">
                {workoutInsights.topMuscleName}
              </span>
              <span className="font-mono-num text-xs font-bold text-[#82B6FF] shrink-0">
                <AnimatedNumber value={workoutInsights.topMusclePct} resetKey="muscle" />%
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#12315B] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${workoutInsights.topMusclePct}%` }}
                transition={{ duration: 0.65, ease: 'easeOut' }}
                className="h-full rounded-full bg-[#438DFF]"
              />
            </div>
          </div>

          {/* 4. Volume do mês */}
          <div className="rounded-xl border border-[#1D3E73] bg-[#081426]/70 p-3.5 space-y-1">
            <div className="text-xs font-semibold text-[#9BB5DC] flex items-center gap-1.5">
              <span aria-hidden="true">⚡</span>
              <span>Volume do mês</span>
            </div>
            <div className="font-display text-lg font-extrabold text-[#EAF1FF] font-mono-num">
              <AnimatedNumber value={workoutInsights.monthKcal} resetKey="vol" />{' '}
              <span className="text-xs font-semibold text-[#8CA8D4]">kcal</span>
            </div>
            <div
              className={`text-[11px] font-mono-num font-semibold ${
                workoutInsights.volumeDeltaPositive === true
                  ? 'text-emerald-400'
                  : workoutInsights.volumeDeltaPositive === false
                  ? 'text-rose-400'
                  : 'text-[#8CA8D4]'
              }`}
            >
              {workoutInsights.volumeDeltaLabel}
            </div>
          </div>
        </div>

        {/* Bottom Progress + Full History Button */}
        <div className="pt-2 border-t border-[#1D3E73]/60 space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#D3E2FA] font-semibold">
                {levelInfo.isMaxLevel
                  ? 'Nível Máximo Atingido!'
                  : `Faltam ${workoutInsights.workoutsToNextLevel} ${
                      workoutInsights.workoutsToNextLevel === 1 ? 'treino' : 'treinos'
                    } para subir de Nv. ${levelInfo.level + 1}`}
              </span>
              <span className="font-mono-num text-[#82B6FF] font-bold">
                {levelInfo.progressPct}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#12315B] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${levelInfo.progressPct}%` }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-[#438DFF] to-[#82B6FF] xp-shimmer-overlay shadow-[0_0_10px_rgba(67,141,255,0.45)]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('performance')}
            className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#438DFF]/40 bg-[#12315B]/75 hover:bg-[#19427A] px-4 py-2 text-xs font-bold text-[#EAF1FF] transition-colors"
          >
            <span>Ver histórico completo</span>
            <ArrowRight className="w-4 h-4 text-[#82B6FF]" />
          </button>
        </div>
      </motion.section>

      {/* Main Two-Column Grid: Today's 15 Missions + RPG Attributes */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#EAF1FF]">
                Missões do Dia
              </h2>
              <p className="text-xs text-[#8CA8D4]">
                Classe {user.profile.characterClass} · Conclusão única por dia
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('routine')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#438DFF] hover:text-[#82B6FF] whitespace-nowrap"
            >
              Ver rotina completa
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {todaysTasks.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
              <p className="text-sm text-[#9BB5DC]">
                Nenhuma missão programada.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('routine')}
                className="mt-3 min-h-[40px] rounded-xl bg-[#438DFF] px-4 py-2 text-xs font-semibold text-[#EAF1FF]"
              >
                Criar Missão
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#1D3E73]/60">
              {todaysTasks.slice(0, 5).map((task, idx) => {
                const done = task.completedDates.includes(today);
                const popStamp = poppedTasks[task.id];
                const isPopping = Boolean(popStamp);
                return (
                  <motion.button
                    key={task.id}
                    type="button"
                    initial={{ opacity: 0, y: 10 }}
                    animate={
                      isPopping
                        ? { opacity: 1, y: 0, scale: [1, 1.05, 1] }
                        : { opacity: 1, y: 0, scale: 1 }
                    }
                    transition={{
                      duration: isPopping ? 0.28 : 0.22,
                      delay: isPopping ? 0 : idx * 0.05,
                    }}
                    onClick={() => handleToggleHomeMission(task)}
                    className={`relative w-full min-h-[52px] py-3 px-2.5 flex items-center justify-between gap-3 text-left rounded-xl transition-colors ${
                      isPopping
                        ? 'bg-emerald-500/20 border border-emerald-400/70'
                        : 'hover:bg-[#12315B]/45'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {done ? (
                        <CheckCircle2
                          className={`w-5 h-5 shrink-0 ${
                            isPopping ? 'text-emerald-400' : 'text-[#438DFF]'
                          }`}
                        />
                      ) : (
                        <Circle className="w-5 h-5 text-[#5879AD] shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div
                          className={`text-sm font-medium ${
                            isPopping
                              ? 'text-emerald-200'
                              : done
                              ? 'line-through text-[#6E8AB5]'
                              : 'text-[#EAF1FF]'
                          }`}
                        >
                          {task.title}
                        </div>
                        <div className="text-xs text-[#8CA8D4] flex items-center gap-1.5">
                          <span className="font-mono-num">#{idx + 1}</span>
                          <span aria-hidden="true">·</span>
                          <span>{task.category}</span>
                        </div>
                      </div>
                    </div>

                    <div className="relative shrink-0">
                      <AnimatePresence>
                        {isPopping && (
                          <motion.span
                            key={popStamp}
                            initial={{ opacity: 0, y: 0, scale: 0.85 }}
                            animate={{ opacity: [0, 1, 1, 0], y: -26, scale: 1.05 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.65, ease: 'easeOut' }}
                            className="pointer-events-none absolute -top-4 right-0 z-20 font-mono-num text-xs font-extrabold text-emerald-300 drop-shadow-[0_2px_6px_rgba(16,185,129,0.7)] whitespace-nowrap"
                          >
                            +{task.xp} XP
                          </motion.span>
                        )}
                      </AnimatePresence>
                      <span
                        className={`font-mono-num text-xs font-semibold ${
                          isPopping ? 'text-emerald-300' : 'text-[#82B6FF]'
                        }`}
                      >
                        +{task.xp} XP
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>

        {/* Attributes Summary */}
        <div className="lg:col-span-5 rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#EAF1FF]">
                Atributos Pessoais
              </h2>
              <p className="text-xs text-[#8CA8D4]">
                Evolução automática pelas suas ações
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="text-xs font-semibold text-[#438DFF] hover:text-[#82B6FF] whitespace-nowrap"
            >
              Ver ficha
            </button>
          </div>

          <div className="space-y-3.5">
            {ATTRIBUTE_KEYS.map((attr) => {
              const val = attributes[attr];
              const pct = Math.min(100, Math.round((val / maxAttr) * 100));
              return (
                <div key={attr}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-[#D3E2FA] font-medium">{attr}</span>
                    <span className="font-mono-num text-[#EAF1FF] font-semibold">
                      {val}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#081426] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#438DFF] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
