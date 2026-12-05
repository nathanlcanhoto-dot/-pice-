import {
  Achievement,
  AchievementTierStatus,
  ApiceUserData,
  AttributeKey,
  CharacterClass,
  WorkoutIntensity,
  WorkoutType,
} from '../types/apice';
import {
  CONQUISTAS_POR_CLASSE,
  ConquistaDef,
  extractTargetFromMeta,
  getManualStepForAchievement,
  inferConquistaCategory,
} from '../data/achievements';
import { ClasseKey } from '../data/presets';
import { getAtletaGloveById } from '../data/shopAndRewards';

export interface LevelInfo {
  level: number;
  rankTitle: string;
  sublevelTitle: string;
  fullTitle: string;
  currentXpInLevel: number;
  xpRequiredForNext: number;
  progressPct: number;
  totalXp: number;
  xpRemainingToNextLevel: number;
  levelsToNextSublevel: number;
  nextSublevelTitle: string;
  sublevelProgress: number;
  rankGroup: string;
  isMaxLevel: boolean;
}

export const ATTRIBUTE_KEYS: AttributeKey[] = [
  'Disciplina',
  'Saúde',
  'Força',
  'Conhecimento',
  'Finanças',
  'Produtividade',
];

export interface ClassMeta {
  id: CharacterClass;
  title: string;
  tagline: string;
  bonuses: Record<AttributeKey, number>;
}

export const CHARACTER_CLASSES: Record<CharacterClass, ClassMeta> = {
  Atleta: {
    id: 'Atleta',
    title: 'Atleta',
    tagline: 'Foco em resistência física, treinos intensos e energia vital.',
    bonuses: {
      Disciplina: 12,
      Saúde: 18,
      Força: 20,
      Conhecimento: 8,
      Finanças: 8,
      Produtividade: 10,
    },
  },
  Empreendedor: {
    id: 'Empreendedor',
    title: 'Empreendedor',
    tagline: 'Visão estratégica, proteção de capital e execução implacável.',
    bonuses: {
      Disciplina: 14,
      Saúde: 8,
      Força: 8,
      Conhecimento: 12,
      Finanças: 20,
      Produtividade: 16,
    },
  },
  Estudioso: {
    id: 'Estudioso',
    tagline: 'Domínio intelectual, leitura contínua e clareza mental.',
    title: 'Estudioso',
    bonuses: {
      Disciplina: 13,
      Saúde: 10,
      Força: 8,
      Conhecimento: 22,
      Finanças: 12,
      Produtividade: 13,
    },
  },
  Disciplinado: {
    id: 'Disciplinado',
    title: 'Disciplinado',
    tagline: 'Inabalável na rotina, pontualidade e constância diária.',
    bonuses: {
      Disciplina: 22,
      Saúde: 12,
      Força: 12,
      Conhecimento: 10,
      Finanças: 10,
      Produtividade: 14,
    },
  },
};

export function xpNeededForLevel(level: number): number {
  if (level <= 50) return 300;
  if (level <= 150) return 350;
  return 355;
}

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V'];

export function getRankGroup(level: number): string {
  if (level <= 50) return 'Iniciante';
  if (level <= 100) return 'Focado';
  if (level <= 150) return 'Disciplinado';
  if (level <= 200) return 'Elite';
  return 'Ápice';
}

export function getSublevelName(level: number): {
  group: string;
  roman: string;
  title: string;
  progressInBlock: number;
} {
  const safeLevel = Math.min(250, Math.max(1, level));
  const blockIndex = Math.floor((safeLevel - 1) / 10); // 0 to 24
  const groupIdx = Math.floor(blockIndex / 5); // 0 to 4
  const romanIdx = blockIndex % 5; // 0 to 4
  const groups = ['Iniciante', 'Focado', 'Disciplinado', 'Elite', 'Ápice'];
  const group = groups[Math.min(groups.length - 1, groupIdx)];
  const roman = ROMAN_NUMERALS[romanIdx];
  const progressInBlock = ((safeLevel - 1) % 10) + 1; // 1 to 10

  let title = `${group} ${roman}`;
  if (safeLevel >= 241) {
    title = 'Ápice V LENDA';
  }

  return { group, roman, title, progressInBlock };
}

export function getRankTitle(level: number): string {
  return getSublevelName(level).title;
}

export function getLevelInfo(totalXp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  let remaining = safeXp;

  while (level < 250 && remaining >= xpNeededForLevel(level)) {
    remaining -= xpNeededForLevel(level);
    level += 1;
  }

  const req = xpNeededForLevel(level);
  const isMaxLevel = level >= 250 && remaining >= req;
  const currentInLvl = isMaxLevel ? req : Math.min(req, remaining);
  const pct = isMaxLevel ? 100 : Math.min(100, Math.round((currentInLvl / req) * 100));
  const xpRemainingToNext = isMaxLevel ? 0 : Math.max(0, req - currentInLvl);

  const sublevel = getSublevelName(level);

  let nextSublevelTitle = '';
  let levelsToNextSublevel = 0;

  if (level >= 250) {
    nextSublevelTitle = 'Nível Máximo';
    levelsToNextSublevel = 0;
  } else {
    const nextStartLevel = Math.floor((level - 1) / 10 + 1) * 10 + 1;
    nextSublevelTitle = getSublevelName(Math.min(250, nextStartLevel)).title;
    levelsToNextSublevel = Math.max(1, 10 - sublevel.progressInBlock);
  }

  return {
    level,
    rankTitle: sublevel.group,
    sublevelTitle: sublevel.title,
    fullTitle: `NV. ${level} - ${sublevel.title}`,
    currentXpInLevel: currentInLvl,
    xpRequiredForNext: req,
    progressPct: pct,
    totalXp: safeXp,
    xpRemainingToNextLevel: xpRemainingToNext,
    levelsToNextSublevel,
    nextSublevelTitle,
    sublevelProgress: sublevel.progressInBlock,
    rankGroup: sublevel.group,
    isMaxLevel,
  };
}

export interface ClassLevelInfo {
  level: number;
  currentXpInLevel: number;
  xpRequiredForNext: number;
  xpRemainingToNext: number;
  progressPct: number;
  totalXp: number;
  isMaxLevel: boolean;
}

export const MAX_CLASS_LEVEL = 99;

/**
 * Fórmula oficial por classe: XP pra subir = 50 + (nível atual x 10)
 * NV 1->2: 60 | NV 2->3: 70 | NV 10->11: 150 | NV 50->51: 550 | NV 98->99: 1.030 (Total = 53.410 XP)
 */
export function xpNeededForClassLevel(level: number): number {
  return 50 + level * 10;
}

export function getClassLevelInfo(classXp: number): ClassLevelInfo {
  const safeXp = Math.max(0, Math.floor(classXp));
  let level = 1;
  let remaining = safeXp;

  while (level < MAX_CLASS_LEVEL && remaining >= xpNeededForClassLevel(level)) {
    remaining -= xpNeededForClassLevel(level);
    level += 1;
  }

  const isMaxLevel = level >= MAX_CLASS_LEVEL;
  const req = isMaxLevel ? 0 : xpNeededForClassLevel(level);
  const currentInLvl = isMaxLevel ? 0 : Math.min(req, remaining);
  const xpRemainingToNext = isMaxLevel ? 0 : Math.max(0, req - currentInLvl);
  const progressPct = isMaxLevel
    ? 100
    : req > 0
    ? Math.min(100, Math.round((currentInLvl / req) * 100))
    : 100;

  return {
    level,
    currentXpInLevel: currentInLvl,
    xpRequiredForNext: req,
    xpRemainingToNext,
    progressPct,
    totalXp: safeXp,
    isMaxLevel,
  };
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getRelativeDateISO(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatDateBR(isoDate: string): string {
  if (!isoDate) return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function getGreetingByHour(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

export interface DailyQuote {
  text: string;
  author: string;
}

const DAILY_QUOTES: DailyQuote[] = [
  { text: 'Você tem uma meta. Faça acontecer.', author: 'Treinador ÁPICE' },
  { text: 'Seu dinheiro tem um propósito. Proteja-o.', author: 'Treinador ÁPICE' },
  { text: 'Não espere motivação. Construa disciplina.', author: 'Treinador ÁPICE' },
  { text: 'O topo é consequência.', author: 'Treinador ÁPICE' },
  { text: 'Seu futuro é construído hoje.', author: 'Treinador ÁPICE' },
  {
    text: 'Saber não é suficiente; devemos aplicar. Querer não basta; devemos fazer.',
    author: 'Bruce Lee (citando Goethe)',
  },
  {
    text: 'Não peça uma vida fácil; construa força para suportar uma vida difícil.',
    author: 'Bruce Lee (paráfrase)',
  },
  {
    text: 'Hoje não saiu como planejado. Amanhã você retoma sem desculpas.',
    author: 'Treinador ÁPICE',
  },
  {
    text: 'Quem protege cada centavo constrói liberdade antes dos demais.',
    author: 'Mentalidade de Capital · ÁPICE',
  },
  {
    text: 'A constância vence a intensidade esporádica em qualquer arena.',
    author: 'Treinador ÁPICE',
  },
  {
    text: 'Conhecimento sólido e trabalho disciplinado são a base de qualquer autonomia.',
    author: 'Princípio ÁPICE',
  },
  {
    text: 'A excelência é o acúmulo silencioso de repetições que ninguém vê.',
    author: 'Mentalidade Esportiva · ÁPICE',
  },
];

export function getDailyQuote(dateISO: string): DailyQuote {
  let hash = 0;
  for (let i = 0; i < dateISO.length; i++) {
    hash = (hash * 31 + dateISO.charCodeAt(i)) % 100000;
  }
  return DAILY_QUOTES[hash % DAILY_QUOTES.length];
}

export function computeStreak(
  consistencyLog: Record<string, number>,
  todayISO: string,
  streakResetDate?: string
): number {
  const todayDone =
    (consistencyLog[todayISO] ?? 0) > 0 &&
    (!streakResetDate || todayISO > streakResetDate);
  let streak = 0;
  let offset = todayDone ? 0 : -1;

  while (true) {
    const checkDate = getRelativeDateISO(offset);
    if (streakResetDate && checkDate <= streakResetDate) {
      break;
    }
    if ((consistencyLog[checkDate] ?? 0) > 0) {
      streak += 1;
      offset -= 1;
    } else {
      break;
    }
  }
  return streak;
}

export function computeMaxStreak(
  consistencyLog: Record<string, number>
): number {
  const activeDates = Object.entries(consistencyLog)
    .filter(([, xp]) => xp > 0)
    .map(([date]) => date)
    .sort();
  if (activeDates.length === 0) return 0;

  let maxRun = 1;
  let currentRun = 1;

  for (let i = 1; i < activeDates.length; i++) {
    const prev = new Date(`${activeDates[i - 1]}T12:00:00Z`).getTime();
    const curr = new Date(`${activeDates[i]}T12:00:00Z`).getTime();
    const diffDays = Math.round((curr - prev) / 86400000);
    if (diffDays === 1) {
      currentRun += 1;
      if (currentRun > maxRun) maxRun = currentRun;
    } else if (diffDays > 1) {
      currentRun = 1;
    }
  }
  return maxRun;
}

export interface FinanceSummary {
  income: number;
  expense: number;
  goalsReserved: number;
  manualReserved: number;
  reserved: number;
  invested: number;
  availableBalance: number;
  patrimony: number;
  savedPct: number;
  budgetRemaining: number;
  annualYieldEst: number;
}

/**
 * Regras fixas da ÁPICE (Única fonte da verdade):
 * - Saldo Disponível = Receitas - Despesas (nunca subtrai meta)
 * - Reserva = soma direta de user.goals[].currentAmount (sonhos[].atual)
 * - Investido = soma de user.investments[].amount
 * - Patrimônio líquido = Saldo Disponível + Reserva + Investido
 */
export function computeFinanceSummary(user: ApiceUserData): FinanceSummary {
  let income = 0;
  let expense = 0;

  for (const tx of user.transactions) {
    const amt = Number.isFinite(tx.amount) ? Math.max(0, tx.amount) : 0;
    if (tx.type === 'receita') income += amt;
    if (tx.type === 'despesa') expense += amt;
  }

  const goalsReserved = user.goals.reduce(
    (sum, g) => sum + (Number.isFinite(g.currentAmount) ? Math.max(0, g.currentAmount) : 0),
    0
  );
  const reserved = goalsReserved;

  const invested = user.investments.reduce(
    (sum, inv) => sum + (Number.isFinite(inv.amount) ? Math.max(0, inv.amount) : 0),
    0
  );

  const availableBalance = income - expense;
  const patrimony = availableBalance + reserved + invested;
  const annualYieldEst = user.investments.reduce(
    (sum, inv) => sum + Math.max(0, inv.amount) * (inv.annualRatePct / 100),
    0
  );
  const savedPct =
    income > 0 ? Math.round(((reserved + invested) / income) * 100) : 0;
  const budgetRemaining = user.profile.monthlyBudget - expense;

  return {
    income,
    expense,
    goalsReserved,
    manualReserved: 0,
    reserved,
    invested,
    availableBalance,
    patrimony,
    savedPct,
    budgetRemaining,
    annualYieldEst,
  };
}

function resolveXpEventClasses(
  ev: { sourceKey: string; characterClass?: CharacterClass; classes?: CharacterClass[] },
  fallbackClass: CharacterClass
): CharacterClass[] {
  if (Array.isArray(ev.classes) && ev.classes.length > 0) {
    return ev.classes;
  }
  if (ev.characterClass) {
    return [ev.characterClass];
  }
  const key = ev.sourceKey.toLowerCase();
  if (key.startsWith('task:cls-atleta-')) return ['Atleta'];
  if (key.startsWith('task:cls-empreendedor-')) return ['Empreendedor'];
  if (key.startsWith('task:cls-estudioso-')) return ['Estudioso'];
  if (key.startsWith('task:cls-disciplinado-')) return ['Disciplinado'];
  return [fallbackClass];
}

export function computeBaseAttributes(
  user: ApiceUserData,
  targetClass?: CharacterClass
): Record<AttributeKey, number> {
  const result: Record<AttributeKey, number> = {
    Disciplina: 0,
    Saúde: 0,
    Força: 0,
    Conhecimento: 0,
    Finanças: 0,
    Produtividade: 0,
  };

  const activeCls = targetClass ?? user.profile.characterClass ?? 'Atleta';
  // Legacy custom task events (without explicit class tag) stay with the user's primary legacy class ('Atleta' if Atleta presets exist)
  const hasAtletaHistory = user.xpHistory.some((e) =>
    e.sourceKey.toLowerCase().startsWith('task:cls-atleta-')
  );
  const legacyCustomFallback: CharacterClass = hasAtletaHistory
    ? 'Atleta'
    : user.profile.characterClass || 'Atleta';

  for (const ev of user.xpHistory) {
    if (ev.xp > 0 && ev.sourceKey.startsWith('task:') && result[ev.category] !== undefined) {
      const evClasses = resolveXpEventClasses(ev, legacyCustomFallback);
      if (evClasses.includes(activeCls)) {
        result[ev.category] += 1;
      }
    }
  }

  for (const key of ATTRIBUTE_KEYS) {
    result[key] = Math.min(999, result[key]);
  }
  return result;
}

function applyAttributePctBonus(base: number, pct?: number): number {
  if (!pct || pct <= 0 || base <= 0) return base;
  return Math.min(999, Math.max(base + 1, Math.round(base * (1 + pct / 100))));
}

export function computeAttributes(
  user: ApiceUserData,
  targetClass?: CharacterClass
): Record<AttributeKey, number> {
  const activeCls = targetClass ?? user.profile.characterClass ?? 'Atleta';
  const result = computeBaseAttributes(user, activeCls);

  if (activeCls === 'Atleta' && user.equippedGloveId) {
    const glove = getAtletaGloveById(user.equippedGloveId);
    const atletaLevel = getClassLevelInfo(user.classXp?.Atleta ?? 0).level;
    if (glove && atletaLevel >= glove.unlockLevel) {
      result.Força = applyAttributePctBonus(result.Força, glove.forcaPct);
      result.Conhecimento = applyAttributePctBonus(
        result.Conhecimento,
        glove.conhecimentoPct
      );
      result.Produtividade = applyAttributePctBonus(
        result.Produtividade,
        glove.produtividadePct
      );
    }
  }

  return result;
}

function makeAchievement(
  id: string,
  title: string,
  description: string,
  category: AttributeKey,
  currentRaw: number,
  targetValue: number,
  formatLabel: (clamped: number, target: number) => string,
  persistedUnlockedIds?: Set<string>,
  xpBonus = 100
): Achievement {
  const safeCurrent = Math.max(0, currentRaw);
  const alreadyUnlocked = persistedUnlockedIds?.has(id) ?? false;
  const unlocked = alreadyUnlocked || safeCurrent >= targetValue;
  const clamped = unlocked ? targetValue : Math.min(safeCurrent, targetValue);
  const progressPct = unlocked
    ? 100
    : targetValue > 0
    ? Math.min(100, Math.round((clamped / targetValue) * 100))
    : 0;

  return {
    id,
    title,
    description,
    category,
    unlocked,
    currentValue: clamped,
    targetValue,
    progressPct,
    progressLabel: formatLabel(clamped, targetValue),
    xpBonus,
  };
}

export const ALL_CLASS_LIST: CharacterClass[] = [
  'Atleta',
  'Empreendedor',
  'Estudioso',
  'Disciplinado',
];

export const MASTER_ACHIEVEMENT_ID = 'master-all-classes';

function getUniqueMissionDates(
  user: ApiceUserData,
  cls: CharacterClass,
  clsKey: ClasseKey,
  conquistaId: number
): Set<string> {
  const fallbackTaskId =
    conquistaId === 39
      ? `cls-${clsKey}-40`
      : conquistaId === 40
      ? `cls-${clsKey}-39`
      : `cls-${clsKey}-${conquistaId}`;
  const isActiveClass = user.profile.characterClass === cls;

  if (isActiveClass) {
    const matchingTasks = user.tasks.filter(
      (t) =>
        (t.conquistaId !== undefined
          ? t.conquistaId === conquistaId
          : t.id === fallbackTaskId) &&
        (!t.presetClass || t.presetClass === cls)
    );
    const dates = new Set<string>();
    for (const task of matchingTasks) {
      for (const d of task.completedDates) {
        dates.add(d);
      }
    }
    if (matchingTasks.length > 0) {
      return dates;
    }
  }

  return new Set<string>(
    user.classProgress?.[cls]?.missionCompletedDates?.[fallbackTaskId] ?? []
  );
}

function getUniqueMissionCount(
  user: ApiceUserData,
  cls: CharacterClass,
  clsKey: ClasseKey,
  conquistaId: number
): number {
  return getUniqueMissionDates(user, cls, clsKey, conquistaId).size;
}

function buildMetricsContext(user: ApiceUserData) {
  const today = getTodayISO();
  const currentStreak = computeStreak(user.consistencyLog, today, user.streakResetDate);
  const maxStreak = Math.max(currentStreak, computeMaxStreak(user.consistencyLog));
  const finSummary = computeFinanceSummary(user);
  const reservesTotal = finSummary.reserved + finSummary.invested;
  const workoutsTotal = user.workouts.length;

  const workoutsByType = (type: WorkoutType) =>
    user.workouts.filter((w) => w.type === type).length;

  const waterDays = (minMl: number) =>
    Object.values(user.diet?.waterLog ?? {}).filter((ml) => ml >= minMl).length;

  const noSugarDays = (user.diet?.noSugarDates ?? []).length;
  const healthyBreakfasts = (user.diet?.meals ?? []).filter(
    (m) => m.mealType === 'cafe' && m.isHealthy
  ).length;

  const weightLogs = user.diet?.weightLogs ?? [];
  let lostKg = 0;
  let gainedKg = 0;
  if (weightLogs.length >= 2) {
    const initial = weightLogs[0].weightKg;
    const latest = weightLogs[weightLogs.length - 1].weightKg;
    lostKg = Math.max(0, Math.floor(initial - latest));
    gainedKg = Math.max(0, Math.floor(latest - initial));
  }

  const uniqueExpenseDates = new Set(
    user.transactions.filter((t) => t.type === 'despesa').map((t) => t.date)
  ).size;

  const allMissionsDaysSet = new Set<string>(user.completedAllMissionsDays ?? []);
  const extraMissionsCompleted = user.tasks
    .filter(
      (t) =>
        !t.isClassPreset &&
        !t.id.startsWith('cls-') &&
        t.conquistaId === undefined
    )
    .reduce((sum, t) => sum + t.completedDates.length, 0);

  const persistedAchTierKeys = new Set<string>();
  for (const ev of user.xpHistory) {
    if (ev.sourceKey.startsWith('ach:')) {
      persistedAchTierKeys.add(ev.sourceKey.slice(4));
    }
  }

  const manual = (clsKey: ClasseKey, id: number) =>
    Math.max(0, user.achievementProgress?.[`${clsKey}-${id}`] ?? 0);

  return {
    user,
    maxStreak,
    finSummary,
    reservesTotal,
    workoutsTotal,
    workoutsByType,
    waterDays,
    noSugarDays,
    healthyBreakfasts,
    lostKg,
    gainedKg,
    uniqueExpenseDates,
    allMissionsDaysSet,
    extraMissionsCompleted,
    persistedAchTierKeys,
    manual,
  };
}

type MetricsContext = ReturnType<typeof buildMetricsContext>;

function computeRawProgressForAchievement(
  ctx: MetricsContext,
  cls: CharacterClass,
  clsKey: ClasseKey,
  id: number,
  totalUnlockedTiersAcrossClasses: number
): number {
  const mCount = (conquistaId: number) =>
    getUniqueMissionCount(ctx.user, cls, clsKey, conquistaId);
  const man = ctx.manual(clsKey, id);

  if (id === 39) {
    const routineDays = new Set<string>([
      ...ctx.allMissionsDaysSet,
      ...getUniqueMissionDates(ctx.user, cls, clsKey, 39),
    ]);
    return Math.max(ctx.maxStreak, routineDays.size);
  }

  if (clsKey === 'atleta') {
    switch (id) {
      case 1:
        return mCount(1) + ctx.workoutsTotal + man;
      case 2:
        return mCount(2) + ctx.workoutsByType('Caminhada') + man;
      case 3:
        return mCount(3) + ctx.waterDays(3000) + man;
      case 6:
        return mCount(6) + ctx.noSugarDays + man;
      case 9:
        return mCount(9) * 50 + man;
      case 13:
        return mCount(13) + (ctx.user.diet?.weightLogs?.length ?? 0) + man;
      case 16:
        return mCount(16) * 50 + man;
      case 17:
        return mCount(17) + ctx.workoutsByType('Corrida') + man;
      case 25:
        return (
          mCount(25) +
          ctx.workoutsByType('Corrida') +
          ctx.workoutsByType('Corda') +
          ctx.workoutsByType('Caminhada') +
          ctx.workoutsByType('Boxe') +
          man
        );
      case 26:
        return mCount(26) + ctx.noSugarDays + man;
      case 29:
        return mCount(29) + ctx.healthyBreakfasts + man;
      case 32:
        return mCount(32) + ctx.lostKg + man;
      case 33:
        return mCount(33) + ctx.gainedKg + man;
      case 34:
      case 35:
        return mCount(id) + ctx.workoutsByType('Mobilidade') + man;
      case 40:
        return ctx.workoutsTotal + mCount(40) + ctx.extraMissionsCompleted + man;
      default:
        return mCount(id) + man;
    }
  }

  if (clsKey === 'empreendedor') {
    switch (id) {
      case 2:
        return mCount(2) + ctx.uniqueExpenseDates + man;
      case 3:
        return mCount(3) * 50 + Math.floor(ctx.reservesTotal) + man;
      case 11:
        return mCount(11) + ctx.workoutsTotal + man;
      case 12:
        return mCount(12) + ctx.waterDays(2000) + man;
      case 17:
        return mCount(17) * 100 + man;
      case 25:
        return mCount(25) * 50 + Math.floor(ctx.finSummary.invested) + man;
      case 26:
        return mCount(26) * 50 + Math.floor(ctx.finSummary.reserved) + man;
      case 29:
        return mCount(29) * 20 + man;
      case 30:
        return mCount(30) * 500 + man;
      case 40:
        return totalUnlockedTiersAcrossClasses + mCount(40) + ctx.extraMissionsCompleted + man;
      default:
        return mCount(id) + man;
    }
  }

  if (clsKey === 'estudioso') {
    switch (id) {
      case 11:
        return mCount(11) + ctx.waterDays(2000) + man;
      case 22:
        return mCount(22) * 20 + man;
      case 29:
        return mCount(29) * 2 + man;
      case 31:
        return mCount(31) * 10 + man;
      case 40:
        return totalUnlockedTiersAcrossClasses + mCount(40) + ctx.extraMissionsCompleted + man;
      default:
        return mCount(id) + man;
    }
  }

  // disciplinado
  switch (id) {
    case 4:
      return mCount(4) + ctx.workoutsTotal + man;
    case 5:
      return mCount(5) + ctx.noSugarDays + man;
    case 6:
      return mCount(6) + ctx.waterDays(2000) + man;
    case 8:
      return mCount(8) * 30 + Math.floor(ctx.reservesTotal) + man;
    case 19:
      return mCount(19) + ctx.allMissionsDaysSet.size + man;
    case 22:
      return mCount(22) + ctx.noSugarDays + man;
    case 36:
      return mCount(36) + ctx.uniqueExpenseDates + man;
    case 40:
      return totalUnlockedTiersAcrossClasses + mCount(40) + ctx.extraMissionsCompleted + man;
    default:
      return mCount(id) + man;
  }
}

function buildAchievementFromDef(
  ctx: MetricsContext,
  cls: CharacterClass,
  clsKey: ClasseKey,
  def: ConquistaDef,
  totalUnlockedTiersAcrossClasses: number
): Achievement {
  const baseId = `conq-${clsKey}-${def.id}`;
  const category = inferConquistaCategory(clsKey, def);
  const currentRaw = Math.max(
    0,
    computeRawProgressForAchievement(
      ctx,
      cls,
      clsKey,
      def.id,
      totalUnlockedTiersAcrossClasses
    )
  );

  const rawTiers: AchievementTierStatus[] = def.niveis.map((n) => {
    let targetValue = extractTargetFromMeta(n.meta);
    if (clsKey === 'empreendedor' && def.id === 26 && n.nivel === 3) {
      targetValue = Math.max(
        6000,
        Math.round((ctx.user.profile.monthlyBudget || 3000) * 6)
      );
    }
    const tierKey = `${baseId}:n${n.nivel}`;
    const unlocked =
      ctx.persistedAchTierKeys.has(tierKey) || currentRaw >= targetValue;
    return {
      nivel: n.nivel,
      meta: n.meta,
      xp: n.xp,
      targetValue,
      unlocked,
    };
  });

  // Guarantee monotonic tier unlocking (if tier 3 is unlocked, tiers 1 & 2 are too)
  if (rawTiers[2].unlocked) {
    rawTiers[1].unlocked = true;
    rawTiers[0].unlocked = true;
  } else if (rawTiers[1].unlocked) {
    rawTiers[0].unlocked = true;
  }

  const currentTier = rawTiers.filter((t) => t.unlocked).length;
  const unlocked = currentTier >= 1;
  const activeTier = rawTiers.find((t) => !t.unlocked) ?? rawTiers[2];
  const targetValue = activeTier.targetValue;
  const clamped =
    currentTier === 3 ? targetValue : Math.min(currentRaw, targetValue);
  const progressPct =
    currentTier === 3
      ? 100
      : targetValue > 0
      ? Math.min(100, Math.round((clamped / targetValue) * 100))
      : 0;

  const progressLabel =
    currentTier === 3
      ? '3/3 níveis completos'
      : `${clamped.toLocaleString('pt-BR')}/${targetValue.toLocaleString('pt-BR')}`;

  const xpBonus =
    currentTier === 3
      ? rawTiers.reduce((sum, t) => sum + t.xp, 0)
      : activeTier.xp;

  const description =
    currentTier === 3
      ? `Completa · ${rawTiers[2].meta}`
      : `Nível ${activeTier.nivel}: ${activeTier.meta}`;

  return {
    id: baseId,
    achievementNumber: def.id,
    icon: def.icone,
    title: def.titulo,
    description,
    category,
    unlocked,
    currentTier,
    maxTier: 3,
    tiers: rawTiers,
    manualStep: def.id === 39 ? 0 : getManualStepForAchievement(clsKey, def.id),
    manualCount: ctx.manual(clsKey, def.id),
    currentValue: clamped,
    targetValue,
    progressPct,
    progressLabel,
    xpBonus,
  };
}

function countUnlockedTiersNonMeta(
  ctx: MetricsContext
): number {
  let count = 0;
  for (const cls of ALL_CLASS_LIST) {
    const clsKey = cls.toLowerCase() as ClasseKey;
    const defs = CONQUISTAS_POR_CLASSE[clsKey] ?? [];
    for (const def of defs) {
      if (def.id === 40 && clsKey !== 'atleta') continue;
      const ach = buildAchievementFromDef(ctx, cls, clsKey, def, 0);
      count += ach.currentTier ?? 0;
    }
  }
  return count;
}

export function evaluateAchievementsForClass(
  user: ApiceUserData,
  targetClass: CharacterClass
): Achievement[] {
  const cls: CharacterClass = ALL_CLASS_LIST.includes(targetClass)
    ? targetClass
    : 'Empreendedor';
  const clsKey = cls.toLowerCase() as ClasseKey;
  const ctx = buildMetricsContext(user);
  const defs = CONQUISTAS_POR_CLASSE[clsKey] ?? CONQUISTAS_POR_CLASSE.empreendedor;

  const needsTotalTiers = clsKey !== 'atleta';
  const totalUnlockedTiersAcrossClasses = needsTotalTiers
    ? countUnlockedTiersNonMeta(ctx)
    : 0;

  return defs.map((def) =>
    buildAchievementFromDef(
      ctx,
      cls,
      clsKey,
      def,
      totalUnlockedTiersAcrossClasses
    )
  );
}

export function evaluateAchievements(user: ApiceUserData): Achievement[] {
  return evaluateAchievementsForClass(user, user.profile.characterClass);
}

export interface ClassMasteryItem {
  characterClass: CharacterClass;
  unlockedCount: number;
  totalCount: number;
  unlockedTiers: number;
  totalTiers: number;
  missionsCompleted: number;
  achievements: Achievement[];
}

export interface AllClassProgressReport {
  perClass: ClassMasteryItem[];
  totalUnlocked: number;
  totalPossible: number;
  totalUnlockedTiers: number;
  totalPossibleTiers: number;
  progressPct: number;
  masterAchievement: Achievement;
}

export function evaluateAllClassProgress(
  user: ApiceUserData
): AllClassProgressReport {
  const ctx = buildMetricsContext(user);
  const totalUnlockedTiersAcrossClasses = countUnlockedTiersNonMeta(ctx);

  const perClass: ClassMasteryItem[] = ALL_CLASS_LIST.map((cls) => {
    const clsKey = cls.toLowerCase() as ClasseKey;
    const classPrefix = `task:cls-${clsKey}-`;
    const historyCount = user.xpHistory.filter((ev) =>
      ev.sourceKey.startsWith(classPrefix)
    ).length;
    const storedMissions = user.classProgress?.[cls]?.missionsCompleted ?? 0;

    const defs = CONQUISTAS_POR_CLASSE[clsKey] ?? [];
    const achievements = defs.map((def) =>
      buildAchievementFromDef(
        ctx,
        cls,
        clsKey,
        def,
        totalUnlockedTiersAcrossClasses
      )
    );
    const unlockedCount = achievements.filter((a) => a.unlocked).length;
    const unlockedTiers = achievements.reduce(
      (sum, a) => sum + (a.currentTier ?? (a.unlocked ? 1 : 0)),
      0
    );

    return {
      characterClass: cls,
      unlockedCount,
      totalCount: achievements.length,
      unlockedTiers,
      totalTiers: achievements.length * 3,
      missionsCompleted: Math.max(storedMissions, historyCount),
      achievements,
    };
  });

  const totalUnlocked = perClass.reduce((sum, c) => sum + c.unlockedCount, 0);
  const totalPossible = perClass.reduce((sum, c) => sum + c.totalCount, 0);
  const totalUnlockedTiers = perClass.reduce((sum, c) => sum + c.unlockedTiers, 0);
  const totalPossibleTiers = perClass.reduce((sum, c) => sum + c.totalTiers, 0);
  const progressPct =
    totalPossible > 0
      ? Math.min(100, Math.round((totalUnlocked / totalPossible) * 100))
      : 0;

  const persistedMaster = new Set<string>(
    user.xpHistory.some((ev) => ev.sourceKey === `ach:${MASTER_ACHIEVEMENT_ID}`)
      ? [MASTER_ACHIEVEMENT_ID]
      : []
  );

  const masterAchievement = makeAchievement(
    MASTER_ACHIEVEMENT_ID,
    'Mestre de Todas as Classes',
    'Complete todas as 160 conquistas exclusivas das 4 classes da ÁPICE.',
    'Disciplina',
    totalUnlocked,
    totalPossible,
    (c, t) => `${c}/${t} conquistas`,
    persistedMaster,
    500
  );

  return {
    perClass,
    totalUnlocked,
    totalPossible,
    totalUnlockedTiers,
    totalPossibleTiers,
    progressPct,
    masterAchievement,
  };
}

export function getXpInWindow(xpHistory: ApiceUserData['xpHistory'], days: number): number {
  const cutoff = getRelativeDateISO(-(days - 1));
  return xpHistory
    .filter((ev) => ev.date >= cutoff)
    .reduce((sum, ev) => sum + ev.xp, 0);
}

export const WORKOUT_MET: Record<WorkoutType, number> = {
  Boxe: 10,
  Musculação: 6,
  Corrida: 9.8,
  Corda: 11,
  Caminhada: 4,
  Mobilidade: 3,
  'Jiu Jitsu': 10,
  Outro: 5,
};

export function getIntensityMultiplier(intensity: WorkoutIntensity | string): number {
  const norm = intensity.toLowerCase();
  if (norm === 'leve' || norm === 'baixa') return 0.8;
  if (norm === 'moderada' || norm === 'média' || norm === 'media') return 1.0;
  if (norm === 'alta') return 1.25;
  if (norm === 'máxima' || norm === 'maxima') return 1.4;
  return 1.0;
}

export function calculateWorkoutCalories(
  type: WorkoutType,
  durationMinutes: number,
  intensity: WorkoutIntensity | string,
  weightKg?: number
): number {
  const met = WORKOUT_MET[type] ?? 5;
  const weight = weightKg && weightKg > 0 ? weightKg : 75;
  const duration = Math.max(0, Number(durationMinutes) || 0);
  const mult = getIntensityMultiplier(intensity);
  const base = Math.floor(met * weight * (duration / 60));
  return Math.max(0, Math.floor(base * mult));
}

export interface BMIResult {
  bmi: number;
  formatted: string;
  classification:
    | 'Abaixo do peso'
    | 'Peso normal'
    | 'Sobrepeso'
    | 'Obesidade';
}

export function calculateBMI(
  weightKg?: number,
  heightCm?: number
): BMIResult | null {
  if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) {
    return null;
  }
  const heightM = heightCm / 100;
  const raw = weightKg / (heightM * heightM);
  const rounded = Math.round(raw * 10) / 10;
  let classification: BMIResult['classification'];
  if (rounded < 18.5) {
    classification = 'Abaixo do peso';
  } else if (rounded < 25) {
    classification = 'Peso normal';
  } else if (rounded < 30) {
    classification = 'Sobrepeso';
  } else {
    classification = 'Obesidade';
  }
  return {
    bmi: rounded,
    formatted: rounded.toFixed(1),
    classification,
  };
}

export interface ModalityCaloriesItem {
  type: WorkoutType;
  totalKcal: number;
  count: number;
}

export interface CaloriesBurnedSummary {
  todayKcal: number;
  weekKcal: number;
  monthKcal: number;
  totalKcal: number;
  kgLost: number;
  kgLostFormatted: string;
  completedKgCycles: number;
  kcalInCurrentCycle: number;
  cycleProgressPct: number;
  kcalRemainingForFirstOrNextKg: number;
  byModality: ModalityCaloriesItem[];
}

export function computeCaloriesBurnedSummary(
  user: ApiceUserData
): CaloriesBurnedSummary {
  const today = getTodayISO();
  const weekCutoff = getRelativeDateISO(-6);
  const currentMonth = today.slice(0, 7);

  let todayKcal = 0;
  let weekKcal = 0;
  let monthKcal = 0;
  let totalKcal = 0;

  const modalityMap = new Map<WorkoutType, { totalKcal: number; count: number }>();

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

    totalKcal += kcal;
    if (wk.date === today) todayKcal += kcal;
    if (wk.date >= weekCutoff) weekKcal += kcal;
    if (wk.date.startsWith(currentMonth)) monthKcal += kcal;

    const prev = modalityMap.get(wk.type) ?? { totalKcal: 0, count: 0 };
    modalityMap.set(wk.type, {
      totalKcal: prev.totalKcal + kcal,
      count: prev.count + 1,
    });
  }

  const kgLost = totalKcal / 7700;
  const kgLostFormatted = kgLost.toFixed(1).replace('.', ',');
  const completedKgCycles = Math.floor(totalKcal / 7700);
  const kcalInCurrentCycle = totalKcal % 7700;
  const cycleProgressPct = Math.min(
    100,
    Math.round((kcalInCurrentCycle / 7700) * 100)
  );
  const kcalRemainingForFirstOrNextKg =
    totalKcal < 7700 ? 7700 - totalKcal : 7700 - kcalInCurrentCycle;

  const byModality: ModalityCaloriesItem[] = Array.from(modalityMap.entries())
    .map(([type, data]) => ({
      type,
      totalKcal: data.totalKcal,
      count: data.count,
    }))
    .sort((a, b) => b.totalKcal - a.totalKcal || b.count - a.count);

  return {
    todayKcal,
    weekKcal,
    monthKcal,
    totalKcal,
    kgLost,
    kgLostFormatted,
    completedKgCycles,
    kcalInCurrentCycle,
    cycleProgressPct,
    kcalRemainingForFirstOrNextKg,
    byModality,
  };
}



