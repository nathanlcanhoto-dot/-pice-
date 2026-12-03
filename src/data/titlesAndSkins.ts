import { ApiceUserData, BossId, UnlockedTitlePopupData } from '../types/apice';
import {
  computeMaxStreak,
  computeStreak,
  getLevelInfo,
  getTodayISO,
} from '../utils/rpg';
import { inferRecordComparisonAndNumber } from '../utils/workoutRecords';

export type TitleColor =
  | 'gray'
  | 'blue'
  | 'purple'
  | 'emerald'
  | 'orange'
  | 'pink'
  | 'red'
  | 'gold'
  | 'gold-glow';

export interface TitleDefinition {
  id: string;
  name: string;
  requirementLabel: string;
  color: TitleColor;
  icon: string;
  checkUnlocked: (ctx: TitleEvalContext) => boolean;
}

export interface TitleEvalContext {
  user: ApiceUserData;
  level: number;
  maxLevel: number;
  workoutCurrentStreak: number;
  workoutMaxStreak: number;
  consistencyCurrentStreak: number;
  consistencyMaxStreak: number;
  defeatedBosses: Set<BossId>;
}

export function buildTitleEvalContext(user: ApiceUserData): TitleEvalContext {
  const today = getTodayISO();
  const level = getLevelInfo(user.totalXp).level;
  const maxLevel = Math.max(level, user.highestLevelReached ?? 1);

  const workoutDateLog: Record<string, number> = {};
  for (const wk of user.workouts) {
    workoutDateLog[wk.date] = (workoutDateLog[wk.date] ?? 0) + 1;
  }

  const workoutCurrentStreak = computeStreak(workoutDateLog, today);
  const workoutMaxStreak = computeMaxStreak(workoutDateLog);
  const consistencyCurrentStreak = computeStreak(
    user.consistencyLog,
    today,
    user.streakResetDate
  );
  const consistencyMaxStreak = computeMaxStreak(user.consistencyLog);

  const defeatedBosses = new Set<BossId>(user.defeatedBossIds ?? []);
  if (user.weeklyBoss?.status === 'defeated') {
    defeatedBosses.add(user.weeklyBoss.bossId);
  }

  return {
    user,
    level,
    maxLevel,
    workoutCurrentStreak,
    workoutMaxStreak,
    consistencyCurrentStreak,
    consistencyMaxStreak,
    defeatedBosses,
  };
}

function hasSupino100Kg(user: ApiceUserData): boolean {
  for (const pr of user.personalRecords) {
    if (/supino/i.test(pr.exercise)) {
      const parsed = inferRecordComparisonAndNumber(pr);
      if (parsed.unit === 'kg' && parsed.numeric >= 100) return true;
    }
  }
  for (const wk of user.workouts) {
    const label = `${wk.activityName || ''} ${wk.notes || ''}`;
    if (/supino/i.test(label) && wk.metricUnit === 'kg' && (wk.metricValue ?? 0) >= 100) {
      return true;
    }
  }
  return false;
}

function hasCorrida10Km(user: ApiceUserData): boolean {
  for (const pr of user.personalRecords) {
    const lower = pr.exercise.toLowerCase();
    const parsed = inferRecordComparisonAndNumber(pr);
    if (
      (/corrida/i.test(lower) && /10\s*km/i.test(lower)) ||
      ((/corrida/i.test(lower) || pr.category === 'Corrida') &&
        parsed.unit === 'km' &&
        parsed.numeric >= 10)
    ) {
      return true;
    }
  }
  for (const wk of user.workouts) {
    const label = `${wk.activityName || ''} ${wk.notes || ''}`.toLowerCase();
    if (
      wk.recordCategory === 'Corrida' &&
      ((wk.metricUnit === 'km' && (wk.metricValue ?? 0) >= 10) ||
        (wk.distanceKm ?? 0) >= 10 ||
        /10\s*km/i.test(label))
    ) {
      return true;
    }
  }
  return false;
}

function hasLuta10Rounds(user: ApiceUserData): boolean {
  for (const pr of user.personalRecords) {
    const isFight =
      pr.category === 'Luta' ||
      /\b(luta|boxe|jiu|muay|mma|sparring)\b/i.test(pr.exercise);
    if (isFight) {
      const parsed = inferRecordComparisonAndNumber(pr);
      if (parsed.unit === 'rounds' && parsed.numeric >= 10) return true;
    }
  }
  for (const wk of user.workouts) {
    const isFight =
      wk.recordCategory === 'Luta' ||
      wk.type === 'Boxe' ||
      wk.type === 'Jiu Jitsu' ||
      /\b(luta|boxe|jiu|muay|mma|sparring)\b/i.test(wk.activityName || '');
    if (isFight && wk.metricUnit === 'rounds' && (wk.metricValue ?? 0) >= 10) {
      return true;
    }
  }
  return false;
}

export const TITLE_CATALOG: TitleDefinition[] = [
  {
    id: 'iniciante',
    name: 'Iniciante',
    requirementLabel: 'Começa com ele',
    color: 'gray',
    icon: '🛡️',
    checkUnlocked: () => true,
  },
  {
    id: 'guerreiro-7',
    name: 'Guerreiro de 7 Dias',
    requirementLabel: 'Treinar 7 dias seguidos',
    color: 'blue',
    icon: '⚔️',
    checkUnlocked: (ctx) =>
      ctx.workoutCurrentStreak >= 7 || ctx.workoutMaxStreak >= 7,
  },
  {
    id: 'imparavel-30',
    name: 'Imparável 30 Dias',
    requirementLabel: 'Streak 30 dias',
    color: 'purple',
    icon: '🔮',
    checkUnlocked: (ctx) =>
      ctx.consistencyCurrentStreak >= 30 ||
      ctx.consistencyMaxStreak >= 30 ||
      ctx.workoutCurrentStreak >= 30 ||
      ctx.workoutMaxStreak >= 30,
  },
  {
    id: 'cacador-preguica',
    name: 'Caçador de Preguiça',
    requirementLabel: 'Matar Boss Preguiça',
    color: 'emerald',
    icon: '👹',
    checkUnlocked: (ctx) => ctx.defeatedBosses.has('preguica'),
  },
  {
    id: 'matador-procrastinacao',
    name: 'Matador de Procrastinação',
    requirementLabel: 'Matar Boss Procrastinação',
    color: 'orange',
    icon: '🐉',
    checkUnlocked: (ctx) => ctx.defeatedBosses.has('procrastinacao'),
  },
  {
    id: 'exorcista-ansiedade',
    name: 'Exorcista de Ansiedade',
    requirementLabel: 'Matar Boss Ansiedade',
    color: 'pink',
    icon: '👻',
    checkUnlocked: (ctx) => ctx.defeatedBosses.has('ansiedade'),
  },
  {
    id: 'lenda-do-mes',
    name: 'Lenda do Mês',
    requirementLabel: 'Matar Boss Distração (Chefão)',
    color: 'red',
    icon: '😈',
    checkUnlocked: (ctx) => ctx.defeatedBosses.has('distracao'),
  },
  {
    id: 'cacador-supremo',
    name: 'Caçador Supremo',
    requirementLabel: 'Matar os 4 Bosses (50% menos dano do Boss)',
    color: 'gold-glow',
    icon: '👑',
    checkUnlocked: (ctx) =>
      ctx.defeatedBosses.has('preguica') &&
      ctx.defeatedBosses.has('procrastinacao') &&
      ctx.defeatedBosses.has('ansiedade') &&
      ctx.defeatedBosses.has('distracao'),
  },
  {
    id: 'rei-supino',
    name: 'Rei do Supino',
    requirementLabel: 'Recorde Supino 100 kg',
    color: 'blue',
    icon: '🏋️',
    checkUnlocked: (ctx) => hasSupino100Kg(ctx.user),
  },
  {
    id: 'maratonista',
    name: 'Maratonista',
    requirementLabel: 'Recorde Corrida 10 km',
    color: 'emerald',
    icon: '🏃',
    checkUnlocked: (ctx) => hasCorrida10Km(ctx.user),
  },
  {
    id: 'mestre-luta',
    name: 'Mestre da Luta',
    requirementLabel: 'Recorde Luta 10 rounds',
    color: 'red',
    icon: '🥊',
    checkUnlocked: (ctx) => hasLuta10Rounds(ctx.user),
  },
  {
    id: 'lendario',
    name: 'Lendário',
    requirementLabel: 'Chegar Nv. 50',
    color: 'gold',
    icon: '⭐',
    checkUnlocked: (ctx) => ctx.maxLevel >= 50,
  },
];

export function getTitleBadgeClasses(color: TitleColor): {
  pill: string;
  text: string;
} {
  switch (color) {
    case 'gray':
      return {
        pill: 'border-slate-400/50 bg-slate-500/20 text-slate-200',
        text: 'text-slate-300',
      };
    case 'blue':
      return {
        pill: 'border-[#438DFF]/65 bg-[#438DFF]/20 text-[#93C5FD]',
        text: 'text-[#82B6FF]',
      };
    case 'purple':
      return {
        pill: 'border-purple-400/65 bg-purple-500/20 text-purple-200',
        text: 'text-purple-300',
      };
    case 'emerald':
      return {
        pill: 'border-emerald-400/65 bg-emerald-500/20 text-emerald-200',
        text: 'text-emerald-300',
      };
    case 'orange':
      return {
        pill: 'border-orange-400/65 bg-orange-500/20 text-orange-200',
        text: 'text-orange-300',
      };
    case 'pink':
      return {
        pill: 'border-pink-400/65 bg-pink-500/20 text-pink-200',
        text: 'text-pink-300',
      };
    case 'red':
      return {
        pill: 'border-rose-400/70 bg-rose-500/20 text-rose-200',
        text: 'text-rose-300',
      };
    case 'gold':
      return {
        pill: 'border-amber-400/75 bg-amber-500/20 text-amber-200',
        text: 'text-amber-300',
      };
    case 'gold-glow':
      return {
        pill: 'border-amber-300 bg-gradient-to-r from-amber-500/35 via-yellow-500/25 to-amber-500/35 text-amber-100 shadow-[0_0_16px_rgba(251,191,36,0.55)]',
        text: 'text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.65)]',
      };
  }
}

export function getUserUnlockedTitleIds(user: ApiceUserData): string[] {
  const ctx = buildTitleEvalContext(user);
  const stored = new Set<string>(user.unlockedTitleIds ?? ['iniciante']);
  stored.add('iniciante');
  for (const def of TITLE_CATALOG) {
    if (def.checkUnlocked(ctx)) {
      stored.add(def.id);
    }
  }
  return TITLE_CATALOG.filter((t) => stored.has(t.id)).map((t) => t.id);
}

export function getEquippedTitleInfo(user: ApiceUserData): {
  id: string;
  name: string;
  color: TitleColor;
  icon: string;
} {
  const unlocked = getUserUnlockedTitleIds(user);
  if (user.equippedTitleId) {
    const found = TITLE_CATALOG.find(
      (t) => t.id === user.equippedTitleId && unlocked.includes(t.id)
    );
    if (found) {
      return { id: found.id, name: found.name, color: found.color, icon: found.icon };
    }
  }
  if (user.equippedCosmetics?.title) {
    const byName = TITLE_CATALOG.find(
      (t) => t.name === user.equippedCosmetics?.title && unlocked.includes(t.id)
    );
    if (byName) {
      return { id: byName.id, name: byName.name, color: byName.color, icon: byName.icon };
    }
    return {
      id: `legacy:${user.equippedCosmetics.title}`,
      name: user.equippedCosmetics.title,
      color: 'gold',
      icon: '👑',
    };
  }
  return {
    id: 'iniciante',
    name: 'Iniciante',
    color: 'gray',
    icon: '🛡️',
  };
}

export function hasSupremeHunterDefense(user: ApiceUserData): boolean {
  const unlocked = getUserUnlockedTitleIds(user);
  return unlocked.includes('cacador-supremo');
}

export function detectNewTitleUnlocks(
  user: ApiceUserData,
  previousUnlockedIds: string[]
): {
  nextUnlockedIds: string[];
  newlyUnlocked: UnlockedTitlePopupData | null;
} {
  const nextUnlockedIds = getUserUnlockedTitleIds(user);
  const prevSet = new Set(previousUnlockedIds);
  const freshId = nextUnlockedIds.find((id) => id !== 'iniciante' && !prevSet.has(id));
  if (!freshId) {
    return { nextUnlockedIds, newlyUnlocked: null };
  }
  const def = TITLE_CATALOG.find((t) => t.id === freshId);
  return {
    nextUnlockedIds,
    newlyUnlocked: def
      ? {
          id: def.id,
          name: def.name,
          color: def.color,
          description: def.requirementLabel,
        }
      : null,
  };
}

// ======================= LOJA DE SKIN DO AVATAR =======================

export type SkinSlot = 'frame' | 'aura' | 'avatar';

export interface SkinItem {
  id: string;
  slot: SkinSlot;
  name: string;
  price: number;
  description: string;
  icon: string;
  previewClass: string;
  cardAuraClass?: string;
  avatarTintClass?: string;
  avatarBadge?: string;
  requirementText?: string;
  checkRequirement: (user: ApiceUserData) => { ok: boolean; reason?: string };
}

function getSkinEvalStats(user: ApiceUserData) {
  const level = getLevelInfo(user.totalXp).level;
  const maxLevel = Math.max(level, user.highestLevelReached ?? 1);
  const ctx = buildTitleEvalContext(user);
  const maxStreak = Math.max(
    ctx.workoutCurrentStreak,
    ctx.workoutMaxStreak,
    ctx.consistencyCurrentStreak,
    ctx.consistencyMaxStreak
  );
  const hasLegendTitle =
    ctx.maxLevel >= 50 || (user.unlockedTitleIds ?? []).includes('lendario');
  const killed4Bosses =
    ctx.defeatedBosses.has('preguica') &&
    ctx.defeatedBosses.has('procrastinacao') &&
    ctx.defeatedBosses.has('ansiedade') &&
    ctx.defeatedBosses.has('distracao');
  const killedDistracao = ctx.defeatedBosses.has('distracao');

  return { level, maxLevel, maxStreak, hasLegendTitle, killed4Bosses, killedDistracao };
}

export const SKIN_FRAMES: SkinItem[] = [
  {
    id: 'skin-frame-cinza',
    slot: 'frame',
    name: 'Moldura Cinza',
    price: 0,
    description: 'Moldura padrão resistente para iniciar sua jornada.',
    icon: '⬜',
    previewClass: 'border-2 border-slate-400/80 ring-1 ring-slate-300/30',
    checkRequirement: () => ({ ok: true }),
  },
  {
    id: 'skin-frame-azul',
    slot: 'frame',
    name: 'Moldura Azul',
    price: 200,
    description: 'Borda azul elétrica para guerreiros em ascensão.',
    icon: '🔷',
    previewClass:
      'border-2 border-[#82B6FF] ring-2 ring-[#438DFF] shadow-[0_0_16px_rgba(67,141,255,0.65)]',
    requirementText: 'Nv. 10+',
    checkRequirement: (user) => {
      const { maxLevel } = getSkinEvalStats(user);
      return maxLevel >= 10
        ? { ok: true }
        : { ok: false, reason: '🔒 Precisa ser Nv. 10' };
    },
  },
  {
    id: 'skin-frame-fogo',
    slot: 'frame',
    name: 'Moldura de Fogo',
    price: 500,
    description: 'Chamas ardentes em volta do seu avatar.',
    icon: '🔥',
    previewClass:
      'border-2 border-amber-400 ring-2 ring-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.75)]',
    requirementText: 'Nv. 30+',
    checkRequirement: (user) => {
      const { maxLevel } = getSkinEvalStats(user);
      return maxLevel >= 30
        ? { ok: true }
        : { ok: false, reason: '🔒 Precisa ser Nv. 30' };
    },
  },
  {
    id: 'skin-frame-dourada',
    slot: 'frame',
    name: 'Moldura Dourada',
    price: 1000,
    description: 'Ouro puro reservado para a elite consistente.',
    icon: '✨',
    previewClass:
      'border-2 border-yellow-300 ring-2 ring-amber-400 shadow-[0_0_22px_rgba(251,191,36,0.8)]',
    requirementText: 'Nv. 45+',
    checkRequirement: (user) => {
      const { maxLevel } = getSkinEvalStats(user);
      return maxLevel >= 45
        ? { ok: true }
        : { ok: false, reason: '🔒 Precisa ser Nv. 45' };
    },
  },
  {
    id: 'skin-frame-lendaria',
    slot: 'frame',
    name: 'Moldura Lendária',
    price: 2000,
    description: 'Brilho supremo dos caçadores que derrotaram os 4 Bosses.',
    icon: '👑',
    previewClass:
      'border-2 border-amber-200 ring-2 ring-amber-400 shadow-[0_0_26px_rgba(251,191,36,0.9),0_0_12px_rgba(232,121,249,0.65)]',
    requirementText: '4 Bosses + Nv. 50',
    checkRequirement: (user) => {
      const { maxLevel, killed4Bosses } = getSkinEvalStats(user);
      if (!killed4Bosses && maxLevel < 50) {
        return { ok: false, reason: '🔒 Mate os 4 Bosses e chegue ao Nv. 50' };
      }
      if (!killed4Bosses) {
        return { ok: false, reason: '🔒 Mate os 4 Bosses para desbloquear' };
      }
      if (maxLevel < 50) {
        return { ok: false, reason: '🔒 Precisa ser Nv. 50' };
      }
      return { ok: true };
    },
  },
];

export const SKIN_AURAS: SkinItem[] = [
  {
    id: 'skin-aura-none',
    slot: 'aura',
    name: 'Sem Aura',
    price: 0,
    description: 'Visual limpo clássico do card de perfil.',
    icon: '🌫️',
    previewClass: 'bg-[#081426]',
    cardAuraClass:
      'border-[#1D3E73] bg-gradient-to-br from-[#0D1E38] via-[#0B1930] to-[#081426]',
    checkRequirement: () => ({ ok: true }),
  },
  {
    id: 'skin-aura-azul',
    slot: 'aura',
    name: 'Aura Azul',
    price: 300,
    description: 'Energia azul pulsante iluminando o fundo do card de perfil.',
    icon: '💙',
    previewClass:
      'bg-gradient-to-br from-[#164080] via-[#0E2954] to-[#081426] shadow-[0_0_20px_rgba(67,141,255,0.4)]',
    cardAuraClass:
      'border-[#438DFF]/80 bg-gradient-to-br from-[#12386E] via-[#0D2347] to-[#081426] shadow-[0_0_32px_rgba(67,141,255,0.35)]',
    checkRequirement: () => ({ ok: true }),
  },
  {
    id: 'skin-aura-fogo',
    slot: 'aura',
    name: 'Aura de Fogo 🔥',
    price: 800,
    description: 'Chamas intensas envolvem o card de perfil inteiro.',
    icon: '🔥',
    previewClass:
      'bg-gradient-to-br from-orange-600/40 via-red-900/40 to-[#081426] shadow-[0_0_22px_rgba(249,115,22,0.5)]',
    cardAuraClass:
      'border-orange-500/75 bg-gradient-to-br from-[#3D1609] via-[#241226] to-[#091224] shadow-[0_0_36px_rgba(249,115,22,0.35)]',
    requirementText: 'Streak 7 dias',
    checkRequirement: (user) => {
      const { maxStreak } = getSkinEvalStats(user);
      return maxStreak >= 7
        ? { ok: true }
        : { ok: false, reason: '🔒 Precisa de Streak de 7 dias' };
    },
  },
  {
    id: 'skin-aura-dourada',
    slot: 'aura',
    name: 'Aura Dourada ✨',
    price: 1500,
    description: 'Brilho dourado real digno de uma Lenda.',
    icon: '✨',
    previewClass:
      'bg-gradient-to-br from-amber-500/40 via-yellow-900/35 to-[#081426] shadow-[0_0_24px_rgba(251,191,36,0.55)]',
    cardAuraClass:
      'border-amber-400/80 bg-gradient-to-br from-[#3B2B07] via-[#17213B] to-[#081426] shadow-[0_0_40px_rgba(251,191,36,0.35)]',
    requirementText: 'Título Lendário',
    checkRequirement: (user) => {
      const { hasLegendTitle } = getSkinEvalStats(user);
      return hasLegendTitle
        ? { ok: true }
        : { ok: false, reason: '🔒 Precisa do Título Lendário (Nv. 50)' };
    },
  },
  {
    id: 'skin-aura-boss',
    slot: 'aura',
    name: 'Aura de Boss 👹',
    price: 2000,
    description: 'Poder sombrio roxo e carmesim arrancado do Chefão Distração.',
    icon: '👹',
    previewClass:
      'bg-gradient-to-br from-purple-700/45 via-rose-900/45 to-[#12061A] shadow-[0_0_26px_rgba(225,29,72,0.55)]',
    cardAuraClass:
      'border-rose-500/80 bg-gradient-to-br from-[#2B0B3D] via-[#2B0C28] to-[#0A1326] shadow-[0_0_40px_rgba(190,18,60,0.4)]',
    requirementText: 'Matar Boss Distração',
    checkRequirement: (user) => {
      const { killedDistracao } = getSkinEvalStats(user);
      return killedDistracao
        ? { ok: true }
        : { ok: false, reason: '🔒 Mate o Boss Distração para desbloquear' };
    },
  },
];

export const SKIN_AVATAR_THEMES: SkinItem[] = [
  {
    id: 'skin-avatar-azul',
    slot: 'avatar',
    name: 'Avatar Padrão Azul',
    price: 0,
    description: 'Armadura azul ÁPICE tradicional do avatar.',
    icon: '🔵',
    previewClass: 'bg-[#12315B] text-[#82B6FF]',
    avatarTintClass: 'bg-[#438DFF]/20 ring-inset ring-1 ring-[#82B6FF]/50',
    avatarBadge: '🔵',
    checkRequirement: () => ({ ok: true }),
  },
  {
    id: 'skin-avatar-vermelho',
    slot: 'avatar',
    name: 'Avatar Guerreiro Vermelho',
    price: 400,
    description: 'Traje escarlate de batalha para impor respeito.',
    icon: '⚔️',
    previewClass: 'bg-rose-950 text-rose-300',
    avatarTintClass:
      'bg-gradient-to-t from-rose-600/45 via-red-500/20 to-transparent ring-inset ring-2 ring-rose-400/70',
    avatarBadge: '⚔️',
    checkRequirement: () => ({ ok: true }),
  },
  {
    id: 'skin-avatar-ninja',
    slot: 'avatar',
    name: 'Avatar Ninja Preto',
    price: 600,
    description: 'Manto sombrio furtivo para mestres da disciplina.',
    icon: '🥷',
    previewClass: 'bg-zinc-950 text-zinc-200',
    avatarTintClass:
      'bg-gradient-to-t from-black/75 via-zinc-900/40 to-transparent ring-inset ring-2 ring-zinc-300/50',
    avatarBadge: '🥷',
    requirementText: 'Nv. 35+',
    checkRequirement: (user) => {
      const { maxLevel } = getSkinEvalStats(user);
      return maxLevel >= 35
        ? { ok: true }
        : { ok: false, reason: '🔒 Precisa ser Nv. 35' };
    },
  },
  {
    id: 'skin-avatar-dourado',
    slot: 'avatar',
    name: 'Avatar Dourado',
    price: 1200,
    description: 'Aura solar dourada imortalizando seu boneco no topo.',
    icon: '🌟',
    previewClass: 'bg-amber-950 text-amber-300',
    avatarTintClass:
      'bg-gradient-to-t from-amber-500/45 via-yellow-400/20 to-transparent ring-inset ring-2 ring-amber-300/80',
    avatarBadge: '🌟',
    requirementText: 'Nv. 50',
    checkRequirement: (user) => {
      const { maxLevel } = getSkinEvalStats(user);
      return maxLevel >= 50
        ? { ok: true }
        : { ok: false, reason: '🔒 Precisa ser Nv. 50' };
    },
  },
];

export const ALL_SKIN_ITEMS: SkinItem[] = [
  ...SKIN_FRAMES,
  ...SKIN_AURAS,
  ...SKIN_AVATAR_THEMES,
];

export const DEFAULT_FREE_SKIN_IDS = [
  'skin-frame-cinza',
  'skin-aura-none',
  'skin-avatar-azul',
];

export function getEquippedSkins(user: ApiceUserData): {
  frame: SkinItem;
  aura: SkinItem;
  avatarTheme: SkinItem;
} {
  const eq = user.equippedCosmetics ?? {};
  const frame =
    SKIN_FRAMES.find((f) => f.id === eq.skinFrameId) ?? SKIN_FRAMES[0];
  const aura =
    SKIN_AURAS.find((a) => a.id === eq.auraId) ?? SKIN_AURAS[0];
  const avatarTheme =
    SKIN_AVATAR_THEMES.find((t) => t.id === eq.avatarThemeId) ??
    SKIN_AVATAR_THEMES[0];
  return { frame, aura, avatarTheme };
}
