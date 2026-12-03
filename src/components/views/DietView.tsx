import React, { useMemo, useState } from 'react';
import {
  Award,
  Bell,
  Camera,
  CheckCircle2,
  Circle,
  Droplets,
  Flame,
  ImagePlus,
  Minus,
  Plus,
  Scale,
  Settings,
  Trash2,
  TrendingDown,
  TrendingUp,
  Utensils,
  X,
} from 'lucide-react';
import {
  createDefaultDietData,
  DIET_ACHIEVEMENTS,
  DIET_PLANS,
  MEAL_SLOTS,
} from '../../data/dietPlans';
import {
  ApiceUserData,
  DietGoalType,
  MealType,
} from '../../types/apice';
import { formatDateBR, getTodayISO } from '../../utils/rpg';
import { compressImageToMax300KB, savePhotoBlob } from '../../utils/photoVault';
import { VaultImage } from '../common/VaultImage';

interface DietViewProps {
  user: ApiceUserData;
  onSetGoal: (goal: DietGoalType) => void;
  onUpdateSettings: (patch: {
    goal?: DietGoalType;
    waterGoalMl?: number;
    targetWeightDeltaKg?: number;
  }) => void;
  onAddWater: (amountMl: number) => void;
  onLogMeal: (input: {
    id?: string;
    date?: string;
    mealType: MealType;
    description: string;
    photoDataUrl?: string;
    hasPhoto?: boolean;
    isHealthy: boolean;
    followedPlan: boolean;
  }) => void;
  onDeleteMeal: (mealId: string) => void;
  onToggleNoSugar: (date?: string) => void;
  onLogWeight: (weightKg: number, date?: string) => void;
}

function daysBetweenISO(olderISO: string, newerISO: string): number {
  const a = new Date(`${olderISO}T12:00:00`).getTime();
  const b = new Date(`${newerISO}T12:00:00`).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.max(0, Math.round((b - a) / 86400000));
}

function formatKg(val: number): string {
  return val.toFixed(1).replace('.', ',');
}

export const DietView: React.FC<DietViewProps> = ({
  user,
  onSetGoal,
  onUpdateSettings,
  onAddWater,
  onLogMeal,
  onDeleteMeal,
  onToggleNoSugar,
  onLogWeight,
}) => {
  const today = getTodayISO();
  const diet = user.diet ?? createDefaultDietData();

  // Modals & form state
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mealModalSlot, setMealModalSlot] = useState<MealType | null>(null);
  const [weightModalOpen, setWeightModalOpen] = useState(false);

  // Meal form state
  const [mealDesc, setMealDesc] = useState('');
  const [mealPhotoBlob, setMealPhotoBlob] = useState<Blob | null>(null);
  const [mealPhotoPreview, setMealPhotoPreview] = useState<string | undefined>(undefined);
  const [mealHealthy, setMealHealthy] = useState(true);
  const [mealFollowedPlan, setMealFollowedPlan] = useState(true);

  // Weight form state
  const [weightInput, setWeightInput] = useState(
    user.profile.weightKg ? String(user.profile.weightKg) : ''
  );
  const [weightDate, setWeightDate] = useState(today);

  // Settings form state
  const [settingsGoal, setSettingsGoal] = useState<DietGoalType>(
    diet.goal ?? 'manter_definir'
  );
  const [settingsWaterMl, setSettingsWaterMl] = useState(
    String(diet.waterGoalMl || 3000)
  );
  const [settingsTargetDelta, setSettingsTargetDelta] = useState(
    String(
      diet.targetWeightDeltaKg ??
        (diet.goal ? DIET_PLANS[diet.goal].defaultTargetDeltaKg : -5)
    )
  );

  // Today's data
  const waterGoalMl = diet.waterGoalMl || 3000;
  const waterTodayMl = diet.waterLog[today] ?? 0;
  const waterPct = Math.min(100, Math.round((waterTodayMl / waterGoalMl) * 100));
  const waterRemainingMl = Math.max(0, waterGoalMl - waterTodayMl);
  const waterGoalHit = waterTodayMl >= waterGoalMl;

  const mealsToday = useMemo(
    () => diet.meals.filter((m) => m.date === today),
    [diet.meals, today]
  );

  const loggedSlotsToday = useMemo(
    () => new Set(mealsToday.map((m) => m.mealType)),
    [mealsToday]
  );
  const followedSlotsToday = useMemo(
    () => new Set(mealsToday.filter((m) => m.followedPlan).map((m) => m.mealType)),
    [mealsToday]
  );

  const noSugarDoneToday = diet.noSugarDates.includes(today);
  const allMealsDoneToday = loggedSlotsToday.size >= 4;
  const followed3Today = followedSlotsToday.size >= 3;

  // Weight metrics & chart data
  const sortedWeights = useMemo(
    () => [...diet.weightLogs].sort((a, b) => a.date.localeCompare(b.date)),
    [diet.weightLogs]
  );

  const initialWeight = sortedWeights.length > 0 ? sortedWeights[0].weightKg : null;
  const currentWeight =
    sortedWeights.length > 0
      ? sortedWeights[sortedWeights.length - 1].weightKg
      : null;
  const weightDiff =
    initialWeight !== null && currentWeight !== null
      ? currentWeight - initialWeight
      : null;
  const weightDaysSpan =
    sortedWeights.length >= 2
      ? daysBetweenISO(
          sortedWeights[0].date,
          sortedWeights[sortedWeights.length - 1].date
        )
      : 0;

  const daysSinceLastWeighIn =
    sortedWeights.length > 0
      ? daysBetweenISO(sortedWeights[sortedWeights.length - 1].date, today)
      : null;
  const showWeeklyWeighReminder =
    sortedWeights.length === 0 || (daysSinceLastWeighIn !== null && daysSinceLastWeighIn >= 7);

  const activePlan = diet.goal ? DIET_PLANS[diet.goal] : null;
  const targetDeltaKg =
    diet.targetWeightDeltaKg ??
    (activePlan ? activePlan.defaultTargetDeltaKg : -5);

  const goalProgressInfo = useMemo(() => {
    if (initialWeight === null || currentWeight === null || weightDiff === null) {
      return null;
    }
    if (targetDeltaKg < 0) {
      const lost = Math.max(0, initialWeight - currentWeight);
      const goalAbs = Math.abs(targetDeltaKg);
      const pct = Math.min(100, Math.round((lost / goalAbs) * 100));
      return {
        pct,
        text: `Você está ${pct}% da meta de perder ${formatKg(goalAbs).replace(',0', '')}kg`,
      };
    }
    if (targetDeltaKg > 0) {
      const gained = Math.max(0, currentWeight - initialWeight);
      const pct = Math.min(100, Math.round((gained / targetDeltaKg) * 100));
      return {
        pct,
        text: `Você está ${pct}% da meta de ganhar ${formatKg(targetDeltaKg).replace(',0', '')}kg`,
      };
    }
    const deviation = Math.abs(weightDiff);
    const pct = Math.max(0, Math.min(100, Math.round(100 - deviation * 20)));
    return {
      pct,
      text: `Manutenção corporal: ${pct}% dentro da faixa ideal`,
    };
  }, [currentWeight, initialWeight, targetDeltaKg, weightDiff]);

  const uniqueMealDaysCount = useMemo(
    () => new Set(diet.meals.map((m) => m.date)).size,
    [diet.meals]
  );

  const clearMealPhoto = () => {
    if (mealPhotoPreview) {
      URL.revokeObjectURL(mealPhotoPreview);
    }
    setMealPhotoBlob(null);
    setMealPhotoPreview(undefined);
  };

  // Open Meal modal helper
  const openMealModal = (slot: MealType) => {
    setMealModalSlot(slot);
    setMealDesc('');
    clearMealPhoto();
    setMealHealthy(true);
    setMealFollowedPlan(true);
  };

  const handleMealPhotoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    try {
      const compressedBlob = await compressImageToMax300KB(file);
      if (mealPhotoPreview) {
        URL.revokeObjectURL(mealPhotoPreview);
      }
      setMealPhotoBlob(compressedBlob);
      setMealPhotoPreview(URL.createObjectURL(compressedBlob));
    } catch (err) {
      console.error('Erro ao comprimir foto da refeição:', err);
    }
  };

  const handleMealSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealModalSlot) return;
    const mealId = `meal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    let hasPhoto = false;
    if (mealPhotoBlob) {
      await savePhotoBlob(mealId, mealPhotoBlob);
      hasPhoto = true;
    }
    onLogMeal({
      id: mealId,
      date: today,
      mealType: mealModalSlot,
      description: mealDesc.trim() || (activePlan?.suggestedMenu[mealModalSlot] ?? 'Refeição'),
      hasPhoto,
      isHealthy: mealHealthy,
      followedPlan: mealFollowedPlan,
    });
    clearMealPhoto();
    setMealModalSlot(null);
  };

  const handleWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(weightInput.replace(',', '.'));
    if (!Number.isFinite(val) || val < 20 || val > 400) return;
    onLogWeight(val, weightDate || today);
    setWeightModalOpen(false);
  };

  const openSettings = () => {
    setSettingsGoal(diet.goal ?? 'manter_definir');
    setSettingsWaterMl(String(diet.waterGoalMl || 3000));
    setSettingsTargetDelta(
      String(
        diet.targetWeightDeltaKg ??
          (diet.goal ? DIET_PLANS[diet.goal].defaultTargetDeltaKg : -5)
      )
    );
    setSettingsOpen(true);
  };

  const handleSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const waterVal = Number(settingsWaterMl);
    const deltaVal = Number(settingsTargetDelta.replace(',', '.'));
    onUpdateSettings({
      goal: settingsGoal,
      waterGoalMl: Number.isFinite(waterVal) && waterVal >= 500 ? waterVal : 3000,
      targetWeightDeltaKg: Number.isFinite(deltaVal) ? deltaVal : undefined,
    });
    setSettingsOpen(false);
  };

  // First-time onboarding when user hasn't picked a Diet Goal yet
  if (!diet.goal || !activePlan) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#EAF1FF]">
            ÁPICE Dieta
          </h1>
          <p className="text-sm text-[#8CA8D4] mt-1">
            Escolha seu objetivo alimentar para liberar suas metas de calorias, proteína, cardápio diário e acompanhamento.
          </p>
        </div>

        <section className="rounded-3xl border border-[#1D3E73] bg-[#0D1E38] p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#EAF1FF]">
              Qual é o seu objetivo hoje?
            </h2>
            <p className="text-xs text-[#8CA8D4]">
              Você poderá trocar seu objetivo e ajustar suas metas a qualquer momento nas configurações da Dieta.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(Object.keys(DIET_PLANS) as DietGoalType[]).map((goalKey) => {
              const plan = DIET_PLANS[goalKey];
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => onSetGoal(plan.id)}
                  className="text-left rounded-2xl border border-[#1D3E73] bg-[#081426] p-5 hover:border-[#438DFF] hover:bg-[#12315B]/50 transition-all flex flex-col justify-between gap-4 group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-lg font-extrabold text-[#EAF1FF] group-hover:text-[#82B6FF]">
                        {plan.title}
                      </span>
                      {plan.id === 'perder_peso' && (
                        <TrendingDown className="w-5 h-5 text-[#438DFF]" />
                      )}
                      {plan.id === 'ganhar_massa' && (
                        <TrendingUp className="w-5 h-5 text-[#438DFF]" />
                      )}
                      {plan.id === 'manter_definir' && (
                        <Utensils className="w-5 h-5 text-[#438DFF]" />
                      )}
                    </div>
                    <p className="text-xs text-[#9BB5DC] leading-relaxed">
                      {plan.subtitle}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#1D3E73]/70 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[#8CA8D4]">Calorias / dia</span>
                      <span className="font-mono-num font-bold text-[#EAF1FF]">
                        {plan.caloriesTarget.toLocaleString('pt-BR')} kcal
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#8CA8D4]">Proteína / dia</span>
                      <span className="font-mono-num font-bold text-[#82B6FF]">
                        {plan.proteinTargetG}g
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // Build SVG Weight Chart geometry
  const chartPoints = sortedWeights.slice(-14);
  const minW =
    chartPoints.length > 0
      ? Math.floor(Math.min(...chartPoints.map((p) => p.weightKg)) - 1)
      : 60;
  const maxW =
    chartPoints.length > 0
      ? Math.ceil(Math.max(...chartPoints.map((p) => p.weightKg)) + 1)
      : 90;
  const rangeW = Math.max(2, maxW - minW);

  const svgW = 640;
  const svgH = 200;
  const padX = 36;
  const padY = 24;
  const innerW = svgW - padX * 2;
  const innerH = svgH - padY * 2;

  const plottedPoints = chartPoints.map((pt, idx) => {
    const x =
      chartPoints.length === 1
        ? padX + innerW / 2
        : padX + (idx / (chartPoints.length - 1)) * innerW;
    const y = padY + ((maxW - pt.weightKg) / rangeW) * innerH;
    return { ...pt, x, y };
  });

  const polylineStr = plottedPoints.map((p) => `${p.x},${p.y}`).join(' ');
  const areaStr =
    plottedPoints.length >= 2
      ? `${plottedPoints[0].x},${svgH - padY} ${polylineStr} ${
          plottedPoints[plottedPoints.length - 1].x
        },${svgH - padY}`
      : '';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#EAF1FF]">
            ÁPICE Dieta
          </h1>
          <p className="text-sm text-[#8CA8D4] mt-0.5">
            Objetivo atual: <strong className="text-[#82B6FF]">{activePlan.title}</strong> ·{' '}
            <span className="font-mono-num">
              {activePlan.caloriesTarget.toLocaleString('pt-BR')} kcal
            </span>{' '}
            · <span className="font-mono-num">{activePlan.proteinTargetG}g proteína</span>
          </p>
        </div>

        <button
          type="button"
          onClick={openSettings}
          className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#1D3E73] bg-[#0D1E38] px-4 py-2 text-xs font-semibold text-[#EAF1FF] hover:border-[#438DFF] transition-colors whitespace-nowrap shrink-0"
        >
          <Settings className="w-4 h-4 text-[#438DFF]" />
          Configurações da Dieta
        </button>
      </div>

      {/* 1. CONTROLE DE ÁGUA (TOPO) */}
      <section className="rounded-3xl border border-[#438DFF]/45 bg-[#0D1E38] p-5 sm:p-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Animated Water Glass */}
          <div className="flex items-center gap-5 w-full md:w-auto">
            <div className="relative w-24 h-32 shrink-0 flex items-center justify-center">
              <div className="relative w-20 h-28 rounded-b-2xl rounded-t-md border-2 border-[#438DFF]/70 bg-[#081426] overflow-hidden shadow-inner">
                {/* Rising Animated Water Level */}
                <div
                  className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#2563EB] via-[#438DFF] to-[#60A5FA] transition-all duration-500 ease-out"
                  style={{ height: `${waterPct}%` }}
                >
                  {/* Top wave highlight */}
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-white/35 animate-pulse" />
                </div>
                {/* Glass measurement ticks */}
                <div className="absolute inset-y-3 right-1.5 flex flex-col justify-between pointer-events-none">
                  <span className="w-2.5 h-[1px] bg-[#82B6FF]/40" />
                  <span className="w-2 h-[1px] bg-[#82B6FF]/40" />
                  <span className="w-2.5 h-[1px] bg-[#82B6FF]/40" />
                  <span className="w-2 h-[1px] bg-[#82B6FF]/40" />
                </div>
                {/* Percentage overlay */}
                <div className="relative z-10 h-full flex items-center justify-center font-mono-num text-sm font-extrabold text-[#EAF1FF] drop-shadow">
                  {waterPct}%
                </div>
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#82B6FF]">
                <Droplets className="w-4 h-4 text-[#438DFF]" />
                <span>Hidratação Diária</span>
              </div>

              <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#EAF1FF] font-mono-num">
                {(waterTodayMl / 1000).toFixed(2).replace('.', ',')}L{' '}
                <span className="text-sm font-normal text-[#8CA8D4]">
                  / {(waterGoalMl / 1000).toFixed(1).replace('.0', '').replace('.', ',')}L
                </span>
              </div>

              <div className="h-2.5 w-full max-w-sm rounded-full bg-[#081426] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    waterGoalHit
                      ? 'bg-emerald-400'
                      : 'bg-gradient-to-r from-[#2563EB] to-[#60A5FA]'
                  }`}
                  style={{ width: `${waterPct}%` }}
                />
              </div>

              {waterGoalHit ? (
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Meta de água batida! +100 XP</span>
                </div>
              ) : (
                <div className="text-xs font-medium text-[#9BB5DC] font-mono-num">
                  Faltam {waterRemainingMl}ml pra bater a meta
                </div>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
            {waterTodayMl > 0 && (
              <button
                type="button"
                onClick={() => onAddWater(-250)}
                title="Remover 250ml"
                className="min-h-[46px] min-w-[46px] rounded-xl border border-[#1D3E73] bg-[#081426] text-[#8CA8D4] hover:text-[#EAF1FF] hover:border-[#438DFF] flex items-center justify-center transition-colors"
                aria-label="Remover 250ml"
              >
                <Minus className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onAddWater(250)}
              className="flex-1 md:flex-initial min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#438DFF] px-6 py-2.5 text-sm font-bold text-[#EAF1FF] hover:bg-[#5A9CFF] transition-colors shadow-lg shadow-[#438DFF]/25 whitespace-nowrap"
            >
              <Droplets className="w-4 h-4" />
              +250ml
            </button>
          </div>
        </div>
      </section>

      {/* 2. PLANO ALIMENTAR POR OBJETIVO + METAS DO DIA */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Targets + Suggested Menu */}
        <div className="lg:col-span-7 rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#EAF1FF]">
                Plano Alimentar · {activePlan.title}
              </h2>
              <p className="text-xs text-[#8CA8D4]">{activePlan.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={openSettings}
              className="text-xs font-semibold text-[#438DFF] hover:text-[#82B6FF]"
            >
              Trocar objetivo
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#1D3E73] bg-[#081426] p-3.5">
              <div className="text-xs text-[#8CA8D4]">Meta de Calorias</div>
              <div className="font-display text-xl font-extrabold text-[#EAF1FF] font-mono-num mt-0.5">
                {activePlan.caloriesTarget.toLocaleString('pt-BR')} kcal
              </div>
            </div>
            <div className="rounded-xl border border-[#1D3E73] bg-[#081426] p-3.5">
              <div className="text-xs text-[#8CA8D4]">Meta de Proteína</div>
              <div className="font-display text-xl font-extrabold text-[#82B6FF] font-mono-num mt-0.5">
                {activePlan.proteinTargetG}g / dia
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#9BB5DC]">
              Cardápio do Dia Sugerido
            </div>
            <div className="divide-y divide-[#1D3E73]/60 rounded-xl border border-[#1D3E73] bg-[#081426]/65">
              {MEAL_SLOTS.map((slot) => (
                <div key={slot.id} className="px-3.5 py-2.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#EAF1FF] flex items-center gap-1.5">
                      <span>{slot.emoji}</span>
                      <span>{slot.label}</span>
                    </div>
                    <p className="text-xs text-[#9BB5DC] mt-0.5 leading-relaxed">
                      {activePlan.suggestedMenu[slot.id]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openMealModal(slot.id)}
                    className="text-[11px] font-semibold text-[#82B6FF] hover:text-[#EAF1FF] whitespace-nowrap shrink-0 pt-0.5"
                  >
                    Registrar →
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 5. MISSÕES DE DIETA DO DIA (Integradas ao XP, Moedas e Streak único do app) */}
        <div className="lg:col-span-5 rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#EAF1FF]">
                  Missões de Dieta Hoje
                </h2>
                <p className="text-xs text-[#8CA8D4]">
                  Contam para XP, moedas, nível e seu streak único
                </p>
              </div>
              <Flame className="w-5 h-5 text-[#438DFF] shrink-0" />
            </div>

            <div className="divide-y divide-[#1D3E73]/60">
              {/* Mission 1: Water */}
              <div className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {waterGoalHit ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#5879AD] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-medium ${
                        waterGoalHit ? 'line-through text-[#6E8AB5]' : 'text-[#EAF1FF]'
                      }`}
                    >
                      Beber {(waterGoalMl / 1000).toFixed(1).replace('.0', '')}L de água
                    </div>
                    <div className="text-xs text-[#8CA8D4] font-mono-num">
                      {waterTodayMl} / {waterGoalMl} ml
                    </div>
                  </div>
                </div>
                <span className="font-mono-num text-xs font-semibold text-[#82B6FF] shrink-0">
                  +100 XP
                </span>
              </div>

              {/* Mission 2: All 4 meals */}
              <div className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {allMealsDoneToday ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#5879AD] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-medium ${
                        allMealsDoneToday ? 'line-through text-[#6E8AB5]' : 'text-[#EAF1FF]'
                      }`}
                    >
                      Registrar todas as refeições
                    </div>
                    <div className="text-xs text-[#8CA8D4] font-mono-num">
                      {loggedSlotsToday.size}/4 refeições hoje
                    </div>
                  </div>
                </div>
                <span className="font-mono-num text-xs font-semibold text-[#82B6FF] shrink-0">
                  +100 XP
                </span>
              </div>

              {/* Mission 3: Follow plan in 3 meals */}
              <div className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {followed3Today ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#5879AD] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-medium ${
                        followed3Today ? 'line-through text-[#6E8AB5]' : 'text-[#EAF1FF]'
                      }`}
                    >
                      Seguir o plano em 3 refeições
                    </div>
                    <div className="text-xs text-[#8CA8D4] font-mono-num">
                      {Math.min(3, followedSlotsToday.size)}/3 no plano
                    </div>
                  </div>
                </div>
                <span className="font-mono-num text-xs font-semibold text-[#82B6FF] shrink-0">
                  +150 XP
                </span>
              </div>

              {/* Mission 4: No sugar / soda (interactive toggle) */}
              <button
                type="button"
                onClick={() => onToggleNoSugar(today)}
                className="w-full py-3 px-1 flex items-center justify-between gap-3 text-left hover:bg-[#12315B]/45 rounded-xl transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {noSugarDoneToday ? (
                    <CheckCircle2 className="w-5 h-5 text-[#438DFF] shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#5879AD] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-medium ${
                        noSugarDoneToday ? 'line-through text-[#6E8AB5]' : 'text-[#EAF1FF]'
                      }`}
                    >
                      Sem açúcar / refrigerante hoje
                    </div>
                    <div className="text-xs text-[#8CA8D4]">
                      Toque para marcar conclusão de hoje
                    </div>
                  </div>
                </div>
                <span className="font-mono-num text-xs font-semibold text-[#82B6FF] shrink-0">
                  +150 XP
                </span>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 py-2.5 text-[11px] text-[#8CA8D4]">
            Refeições saudáveis no plano rendem <strong className="text-[#EAF1FF]">+150 XP</strong> e <strong className="text-amber-300">+50 moedas</strong> por horário.
          </div>
        </div>
      </section>

      {/* 3. REGISTRO DE REFEIÇÃO COM FOTO (4 CARDS) */}
      <section className="space-y-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[#EAF1FF]">
            Refeições de Hoje
          </h2>
          <p className="text-xs text-[#8CA8D4]">
            Toque em uma refeição para tirar foto ou registrar o que comeu
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MEAL_SLOTS.map((slot) => {
            const slotMeals = mealsToday.filter((m) => m.mealType === slot.id);
            const latest = slotMeals[0];
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => openMealModal(slot.id)}
                className={`text-left rounded-2xl border p-4 transition-colors flex flex-col justify-between gap-3 ${
                  latest
                    ? 'border-[#438DFF]/60 bg-[#12315B]/45 hover:border-[#438DFF]'
                    : 'border-[#1D3E73] bg-[#0D1E38] hover:border-[#438DFF]/60'
                }`}
              >
                <div className="space-y-2 w-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#EAF1FF] flex items-center gap-1.5">
                      <span>{slot.emoji}</span>
                      <span>{slot.label}</span>
                    </span>
                    {latest ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Plus className="w-4 h-4 text-[#438DFF] shrink-0" />
                    )}
                  </div>

                  {latest ? (
                    <div className="space-y-2">
                      {(latest.hasPhoto || latest.photoDataUrl) && (
                        <div className="h-24 w-full rounded-xl overflow-hidden border border-[#1D3E73] bg-[#081426]">
                          <VaultImage
                            photoId={latest.id}
                            fallbackDataUrl={latest.photoDataUrl}
                            alt={latest.description}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <p className="text-xs text-[#EAF1FF] line-clamp-2 font-medium">
                        {latest.description}
                      </p>
                      <div className="flex items-center gap-2 text-[11px]">
                        <span
                          className={
                            latest.isHealthy ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'
                          }
                        >
                          {latest.isHealthy ? 'Saudável' : 'Não saudável'}
                        </span>
                        <span aria-hidden="true" className="text-[#5879AD]">·</span>
                        <span className="text-[#82B6FF] font-mono-num">
                          {latest.xpEarned > 0 ? `+${latest.xpEarned} XP` : '0 XP'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-[#8CA8D4] line-clamp-2">
                      Sugestão: {activePlan.suggestedMenu[slot.id]}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-[#1D3E73]/60 flex items-center justify-between text-[11px] text-[#82B6FF] font-semibold w-full">
                  <span>{slot.timeHint}</span>
                  <span>{latest ? 'Adicionar outro' : 'Registrar +'}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. MEU PESO & EVOLUÇÃO */}
      <section className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-[#438DFF]" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#EAF1FF]">
                Meu Peso & Evolução
              </h2>
              <p className="text-xs text-[#8CA8D4]">
                Acompanhe sua jornada semana a semana
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setWeightInput(
                currentWeight
                  ? String(currentWeight)
                  : user.profile.weightKg
                  ? String(user.profile.weightKg)
                  : ''
              );
              setWeightDate(today);
              setWeightModalOpen(true);
            }}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#438DFF] px-4 py-2 text-xs font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF] transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Registrar peso hoje
          </button>
        </div>

        {showWeeklyWeighReminder && (
          <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-amber-200 font-semibold">
              <Bell className="w-4 h-4 text-amber-300 shrink-0" />
              <span>
                Hora de pesar!{' '}
                <span className="font-normal text-[#D3E2FA]">
                  {sortedWeights.length === 0
                    ? 'Registre seu peso inicial para ativar o gráfico e as conquistas.'
                    : `Última pesagem há ${daysSinceLastWeighIn} dias (lembrete semanal).`}
                </span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setWeightModalOpen(true)}
              className="text-xs font-bold text-amber-300 hover:text-amber-200 whitespace-nowrap"
            >
              Pesar agora →
            </button>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-[#1D3E73] bg-[#081426] p-4">
            <div className="text-xs text-[#8CA8D4]">Peso Inicial</div>
            <div className="font-display text-2xl font-bold text-[#EAF1FF] font-mono-num mt-1">
              {initialWeight !== null ? `${formatKg(initialWeight)} kg` : '—'}
            </div>
          </div>
          <div className="rounded-xl border border-[#1D3E73] bg-[#081426] p-4">
            <div className="text-xs text-[#8CA8D4]">Peso Atual</div>
            <div className="font-display text-2xl font-bold text-[#82B6FF] font-mono-num mt-1">
              {currentWeight !== null ? `${formatKg(currentWeight)} kg` : '—'}
            </div>
          </div>
          <div className="rounded-xl border border-[#1D3E73] bg-[#081426] p-4">
            <div className="text-xs text-[#8CA8D4]">Diferença</div>
            <div className="font-display text-2xl font-bold text-[#EAF1FF] font-mono-num mt-1">
              {weightDiff !== null ? (
                <>
                  {weightDiff > 0 ? `+${formatKg(weightDiff)}` : formatKg(weightDiff)} kg
                  {weightDaysSpan > 0 && (
                    <span className="text-xs font-normal text-[#8CA8D4] ml-1.5">
                      em {weightDaysSpan} {weightDaysSpan === 1 ? 'dia' : 'dias'}
                    </span>
                  )}
                </>
              ) : (
                '—'
              )}
            </div>
          </div>
        </div>

        {/* Meta % bar */}
        {goalProgressInfo && (
          <div className="rounded-xl border border-[#1D3E73] bg-[#081426] p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#EAF1FF]">
                {goalProgressInfo.text}
              </span>
              <span className="font-mono-num font-bold text-[#82B6FF]">
                {goalProgressInfo.pct}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#12315B] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#438DFF] transition-all duration-300"
                style={{ width: `${goalProgressInfo.pct}%` }}
              />
            </div>
          </div>
        )}

        {/* Weight Line Chart */}
        <div className="rounded-xl border border-[#1D3E73] bg-[#081426] p-4">
          {plottedPoints.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#8CA8D4]">
              Registre seu primeiro peso para visualizar o gráfico de evolução ao longo das semanas.
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#8CA8D4]">
                <span>Evolução do Peso (kg)</span>
                <span className="font-mono-num">{sortedWeights.length} registro(s)</span>
              </div>
              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="w-full min-w-[360px] h-48"
                  role="img"
                  aria-label="Gráfico de linha da evolução de peso"
                >
                  <defs>
                    <linearGradient id="weightAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#438DFF" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#438DFF" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal reference gridlines */}
                  {[0, 0.5, 1].map((t) => {
                    const y = padY + t * innerH;
                    const labelVal = maxW - t * rangeW;
                    return (
                      <g key={t}>
                        <line
                          x1={padX}
                          y1={y}
                          x2={svgW - padX}
                          y2={y}
                          stroke="#1D3E73"
                          strokeDasharray="4 4"
                          strokeWidth="1"
                        />
                        <text
                          x={6}
                          y={y + 4}
                          fill="#8CA8D4"
                          fontSize="10"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {labelVal.toFixed(0)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Area under curve */}
                  {areaStr && <polygon points={areaStr} fill="url(#weightAreaGrad)" />}

                  {/* Connecting line */}
                  {plottedPoints.length >= 2 && (
                    <polyline
                      fill="none"
                      stroke="#438DFF"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={polylineStr}
                    />
                  )}

                  {/* Data nodes */}
                  {plottedPoints.map((pt) => (
                    <g key={pt.id}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="5"
                        fill="#081426"
                        stroke="#82B6FF"
                        strokeWidth="2.5"
                      />
                      <text
                        x={pt.x}
                        y={pt.y - 10}
                        textAnchor="middle"
                        fill="#EAF1FF"
                        fontSize="10"
                        fontWeight="bold"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {formatKg(pt.weightKg)}
                      </text>
                      <text
                        x={pt.x}
                        y={svgH - 4}
                        textAnchor="middle"
                        fill="#8CA8D4"
                        fontSize="9"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {formatDateBR(pt.date).slice(0, 5)}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* Conquistas de Peso e Dieta */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-[#438DFF]" />
            <h3 className="font-display text-sm font-bold text-[#EAF1FF]">
              Conquistas de Peso & Dieta
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DIET_ACHIEVEMENTS.map((ach) => {
              const unlocked = (diet.claimedDietRewards ?? []).includes(ach.id);
              let progressText = '';
              if (ach.id === 'loss_2kg') {
                const lost =
                  initialWeight !== null && currentWeight !== null
                    ? Math.max(0, initialWeight - currentWeight)
                    : 0;
                progressText = `${formatKg(Math.min(2, lost))} / 2,0 kg`;
              } else if (ach.id === 'loss_5kg') {
                const lost =
                  initialWeight !== null && currentWeight !== null
                    ? Math.max(0, initialWeight - currentWeight)
                    : 0;
                progressText = `${formatKg(Math.min(5, lost))} / 5,0 kg`;
              } else if (ach.id === 'gain_3kg') {
                const gained =
                  initialWeight !== null && currentWeight !== null
                    ? Math.max(0, currentWeight - initialWeight)
                    : 0;
                progressText = `${formatKg(Math.min(3, gained))} / 3,0 kg`;
              } else {
                progressText = `${Math.min(30, uniqueMealDaysCount)} / 30 dias`;
              }

              return (
                <div
                  key={ach.id}
                  className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 ${
                    unlocked
                      ? 'border-emerald-400/60 bg-emerald-500/10'
                      : 'border-[#1D3E73] bg-[#081426]/65'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#EAF1FF] flex items-center gap-1.5">
                      {unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                      <span>{ach.title}</span>
                    </div>
                    <div className="text-[11px] text-[#8CA8D4] mt-0.5">
                      {ach.description}
                    </div>
                    <div className="text-[11px] font-semibold text-amber-300 mt-1">
                      {ach.rewardLabel}
                    </div>
                  </div>
                  <span className="font-mono-num text-[11px] font-bold text-[#82B6FF] shrink-0">
                    {unlocked ? 'Conquistada!' : progressText}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. HISTÓRICO DE REFEIÇÕES COM FOTOS (FEED) */}
      <section className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#EAF1FF]">
              Feed de Refeições & Evolução do Prato
            </h2>
            <p className="text-xs text-[#8CA8D4]">
              Histórico visual de todas as suas refeições registradas
            </p>
          </div>
          <span className="font-mono-num text-xs text-[#82B6FF]">
            {diet.meals.length} {diet.meals.length === 1 ? 'refeição' : 'refeições'}
          </span>
        </div>

        {diet.meals.length === 0 ? (
          <div className="rounded-xl border border-[#1D3E73] bg-[#081426] p-8 text-center space-y-3">
            <Camera className="w-8 h-8 text-[#438DFF] mx-auto" />
            <p className="text-xs text-[#8CA8D4]">
              Nenhuma refeição registrada ainda. Escolha um dos cards acima para registrar seu prato!
            </p>
            <button
              type="button"
              onClick={() => openMealModal('almoco')}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-[#438DFF] px-4 py-2 text-xs font-semibold text-[#EAF1FF]"
            >
              <Plus className="w-4 h-4" />
              Registrar Primeira Refeição
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {diet.meals.map((meal) => {
              const slotMeta = MEAL_SLOTS.find((s) => s.id === meal.mealType);
              return (
                <article
                  key={meal.id}
                  className="rounded-2xl border border-[#1D3E73] bg-[#081426] overflow-hidden flex flex-col"
                >
                  {(meal.hasPhoto || meal.photoDataUrl) ? (
                    <div className="relative h-48 w-full bg-[#0A182E]">
                      <VaultImage
                        photoId={meal.id}
                        fallbackDataUrl={meal.photoDataUrl}
                        alt={meal.description}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-24 w-full bg-gradient-to-br from-[#0A182E] to-[#12315B]/45 flex items-center justify-center border-b border-[#1D3E73]/60">
                      <span className="text-3xl">{slotMeta?.emoji ?? '🍽️'}</span>
                    </div>
                  )}

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#8CA8D4]">
                        <span className="font-semibold text-[#EAF1FF]">
                          {slotMeta?.emoji} {slotMeta?.label}
                        </span>
                        <span className="font-mono-num">
                          {formatDateBR(meal.date)} · {meal.time}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-[#EAF1FF]">
                        {meal.description}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-[#1D3E73]/60 flex items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`font-semibold ${
                            meal.isHealthy ? 'text-emerald-300' : 'text-rose-300'
                          }`}
                        >
                          {meal.isHealthy ? 'Saudável' : 'Não saudável'}
                        </span>
                        <span aria-hidden="true" className="text-[#5879AD]">·</span>
                        <span className="text-[#9BB5DC]">
                          {meal.followedPlan ? 'Seguiu o plano' : 'Fora do plano'}
                        </span>
                        <span aria-hidden="true" className="text-[#5879AD]">·</span>
                        <span className="font-mono-num font-bold text-[#82B6FF]">
                          {meal.xpEarned > 0
                            ? `+${meal.xpEarned} XP · +${meal.coinsEarned} moedas`
                            : '0 XP'}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onDeleteMeal(meal.id)}
                        className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#8CA8D4] hover:text-rose-400 transition-colors"
                        aria-label="Excluir refeição"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Modal: Registrar Refeição */}
      {mealModalSlot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleMealSubmit}
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
                {MEAL_SLOTS.find((s) => s.id === mealModalSlot)?.emoji}{' '}
                {MEAL_SLOTS.find((s) => s.id === mealModalSlot)?.label}
              </h3>
              <button
                type="button"
                onClick={() => setMealModalSlot(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8CA8D4] hover:text-[#EAF1FF]"
                aria-label="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Photo Upload: Camera or Gallery */}
            <div className="space-y-2">
              <label className="block text-xs text-[#9BB5DC]">
                Foto do prato (opcional)
              </label>
              {mealPhotoPreview ? (
                <div className="relative rounded-xl overflow-hidden border border-[#1D3E73] h-44 bg-[#081426]">
                  <img
                    src={mealPhotoPreview}
                    alt="Prévia do prato"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={clearMealPhoto}
                    className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-black/70 text-white flex items-center justify-center hover:bg-black"
                    aria-label="Remover foto"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 py-2 flex items-center justify-center gap-2 text-xs font-semibold text-[#EAF1FF] hover:border-[#438DFF] cursor-pointer">
                    <Camera className="w-4 h-4 text-[#438DFF]" />
                    Tirar foto
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleMealPhotoFile}
                      className="hidden"
                    />
                  </label>
                  <label className="min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 py-2 flex items-center justify-center gap-2 text-xs font-semibold text-[#EAF1FF] hover:border-[#438DFF] cursor-pointer">
                    <ImagePlus className="w-4 h-4 text-[#438DFF]" />
                    Da galeria
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleMealPhotoFile}
                      className="hidden"
                    />
                  </label>
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs text-[#9BB5DC]">O que você comeu?</label>
                <button
                  type="button"
                  onClick={() =>
                    setMealDesc(activePlan.suggestedMenu[mealModalSlot])
                  }
                  className="text-[11px] font-semibold text-[#438DFF] hover:text-[#82B6FF]"
                >
                  Usar cardápio sugerido
                </button>
              </div>
              <input
                type="text"
                required
                maxLength={140}
                value={mealDesc}
                onChange={(e) => setMealDesc(e.target.value)}
                placeholder="Ex: Arroz, frango, salada"
                className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm text-[#EAF1FF]"
              />
            </div>

            {/* Saudável vs Não saudável */}
            <div className="space-y-1.5">
              <div className="text-xs text-[#9BB5DC]">Qualidade da refeição</div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setMealHealthy(true)}
                  className={`min-h-[42px] rounded-xl border text-xs font-bold transition-colors ${
                    mealHealthy
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                      : 'border-[#1D3E73] bg-[#081426] text-[#8CA8D4]'
                  }`}
                >
                  ✓ Saudável
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMealHealthy(false);
                    setMealFollowedPlan(false);
                  }}
                  className={`min-h-[42px] rounded-xl border text-xs font-bold transition-colors ${
                    !mealHealthy
                      ? 'border-rose-400 bg-rose-500/20 text-rose-300'
                      : 'border-[#1D3E73] bg-[#081426] text-[#8CA8D4]'
                  }`}
                >
                  Não saudável
                </button>
              </div>
            </div>

            {/* Seguiu o plano */}
            <div className="space-y-1.5">
              <div className="text-xs text-[#9BB5DC]">Seguiu o plano alimentar?</div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setMealFollowedPlan(true)}
                  className={`min-h-[42px] rounded-xl border text-xs font-bold transition-colors ${
                    mealFollowedPlan
                      ? 'border-[#438DFF] bg-[#12315B] text-[#EAF1FF]'
                      : 'border-[#1D3E73] bg-[#081426] text-[#8CA8D4]'
                  }`}
                >
                  ✓ Seguiu o plano
                </button>
                <button
                  type="button"
                  onClick={() => setMealFollowedPlan(false)}
                  className={`min-h-[42px] rounded-xl border text-xs font-bold transition-colors ${
                    !mealFollowedPlan
                      ? 'border-[#438DFF] bg-[#12315B] text-[#EAF1FF]'
                      : 'border-[#1D3E73] bg-[#081426] text-[#8CA8D4]'
                  }`}
                >
                  Não seguiu
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 py-2.5 text-xs flex items-center justify-between">
              <span className="text-[#8CA8D4]">Recompensa desta refeição:</span>
              <span className="font-mono-num font-bold text-[#82B6FF]">
                {mealHealthy && mealFollowedPlan
                  ? '+150 XP · +50 moedas'
                  : '0 XP (só histórico)'}
              </span>
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#438DFF] text-sm font-bold text-[#EAF1FF] hover:bg-[#5A9CFF] transition-colors"
            >
              Salvar Refeição
            </button>
          </form>
        </div>
      )}

      {/* Modal: Registrar Peso */}
      {weightModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleWeightSubmit}
            className="w-full max-w-sm rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
                Registrar Peso
              </h3>
              <button
                type="button"
                onClick={() => setWeightModalOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8CA8D4] hover:text-[#EAF1FF]"
                aria-label="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs text-[#9BB5DC] mb-1.5">
                Peso atual (kg)
              </label>
              <input
                type="number"
                required
                min={20}
                max={400}
                step="0.1"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                placeholder="Ex: 82.5"
                className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm font-mono-num text-[#EAF1FF]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#9BB5DC] mb-1.5">
                Data
              </label>
              <input
                type="date"
                required
                max={today}
                value={weightDate}
                onChange={(e) => setWeightDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm font-mono-num text-[#EAF1FF]"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#438DFF] text-sm font-bold text-[#EAF1FF] hover:bg-[#5A9CFF] transition-colors"
            >
              Salvar Peso
            </button>
          </form>
        </div>
      )}

      {/* Modal: Configurações da Dieta */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSettingsSubmit}
            className="w-full max-w-md rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
                Configurações da Dieta
              </h3>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8CA8D4] hover:text-[#EAF1FF]"
                aria-label="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-[#9BB5DC]">Objetivo</label>
              <div className="grid grid-cols-1 gap-2">
                {(Object.keys(DIET_PLANS) as DietGoalType[]).map((gKey) => {
                  const p = DIET_PLANS[gKey];
                  const active = settingsGoal === gKey;
                  return (
                    <button
                      key={gKey}
                      type="button"
                      onClick={() => {
                        setSettingsGoal(gKey);
                        setSettingsTargetDelta(String(p.defaultTargetDeltaKg));
                      }}
                      className={`w-full text-left rounded-xl border px-3.5 py-2.5 text-xs transition-colors flex items-center justify-between ${
                        active
                          ? 'border-[#438DFF] bg-[#12315B] text-[#EAF1FF]'
                          : 'border-[#1D3E73] bg-[#081426] text-[#9BB5DC]'
                      }`}
                    >
                      <span className="font-bold">{p.title}</span>
                      <span className="font-mono-num text-[#82B6FF]">
                        {p.caloriesTarget} kcal · {p.proteinTargetG}g prot
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#9BB5DC] mb-1.5">
                Meta de água diária (ml)
              </label>
              <div className="flex items-center gap-2 mb-2">
                {[2000, 2500, 3000, 3500, 4000].map((ml) => (
                  <button
                    key={ml}
                    type="button"
                    onClick={() => setSettingsWaterMl(String(ml))}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono-num font-semibold ${
                      Number(settingsWaterMl) === ml
                        ? 'border-[#438DFF] bg-[#12315B] text-[#EAF1FF]'
                        : 'border-[#1D3E73] bg-[#081426] text-[#8CA8D4]'
                    }`}
                  >
                    {(ml / 1000).toFixed(1).replace('.0', '')}L
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={500}
                max={8000}
                step={250}
                value={settingsWaterMl}
                onChange={(e) => setSettingsWaterMl(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm font-mono-num text-[#EAF1FF]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#9BB5DC] mb-1.5">
                Meta de variação de peso (kg, ex: -5 ou +5)
              </label>
              <input
                type="number"
                step="0.5"
                min={-50}
                max={50}
                value={settingsTargetDelta}
                onChange={(e) => setSettingsTargetDelta(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm font-mono-num text-[#EAF1FF]"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#438DFF] text-sm font-bold text-[#EAF1FF] hover:bg-[#5A9CFF] transition-colors"
            >
              Salvar Configurações
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
