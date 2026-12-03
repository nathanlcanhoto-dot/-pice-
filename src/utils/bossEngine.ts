import {
  BossCounterattackEvent,
  BossId,
  BossOutcomeModalData,
  WeeklyBossDamageEvent,
  WeeklyBossState,
} from '../types/apice';

export interface BossTemplate {
  id: BossId;
  name: string;
  emoji: string;
  baseHp: number;
  isMonthlyChef?: boolean;
  victoryTitleName: string;
}

export const BOSS_ROSTER: BossTemplate[] = [
  {
    id: 'preguica',
    name: 'Preguiça',
    emoji: '👹',
    baseHp: 3000,
    victoryTitleName: 'Caçador de Preguiça',
  },
  {
    id: 'procrastinacao',
    name: 'Procrastinação',
    emoji: '🐉',
    baseHp: 3100,
    victoryTitleName: 'Matador de Procrastinação',
  },
  {
    id: 'ansiedade',
    name: 'Ansiedade',
    emoji: '👻',
    baseHp: 3200,
    victoryTitleName: 'Exorcista de Ansiedade',
  },
  {
    id: 'distracao',
    name: 'Distração',
    emoji: '😈',
    baseHp: 3500,
    isMonthlyChef: true,
    victoryTitleName: 'Lenda do Mês',
  },
];

export const BOSS_DAMAGE = {
  MISSION_NORMAL: 50,
  WORKOUT_QUICK: 30,
  WORKOUT_DETAILED_BASE: 80,
  WORKOUT_DETAILED_EXTRA: 20,
  WORKOUT_OR_RECORD: 80,
  MISSION_40_CRIT: 200,
} as const;

export const BOSS_VICTORY_REWARDS = {
  XP: 500,
  COINS: 150,
  TITLE_ID: 'title-cacador',
  TITLE_NAME: 'Caçador',
} as const;

export const BOSS_DEFEAT_PENALTY = {
  XP_LOSS: 100,
  NEXT_HP_BONUS: 100,
} as const;

export function parseLocalDate(isoDate: string): Date {
  return new Date(`${isoDate}T12:00:00`);
}

export function formatLocalDateISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function shiftDateISO(isoDate: string, deltaDays: number): string {
  const d = parseLocalDate(isoDate);
  d.setDate(d.getDate() + deltaDays);
  return formatLocalDateISO(d);
}

export function diffDaysISO(fromISO: string, toISO: string): number {
  const a = parseLocalDate(fromISO).getTime();
  const b = parseLocalDate(toISO).getTime();
  return Math.round((b - a) / 86400000);
}

export function getWeekWindow(todayISO: string): {
  weekStartISO: string;
  weekEndISO: string;
} {
  const d = parseLocalDate(todayISO);
  const day = d.getDay(); // 0 = Sun, 1 = Mon .. 6 = Sat
  const offsetToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + offsetToMonday);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return {
    weekStartISO: formatLocalDateISO(monday),
    weekEndISO: formatLocalDateISO(sunday),
  };
}

export function getBossTemplateForWeek(weekStartISO: string): BossTemplate {
  const anchor = '2026-11-30'; // Monday anchor so 1st week is Preguiça (1400)
  const weeksSince = Math.floor(diffDaysISO(anchor, weekStartISO) / 7);
  const idx = ((weeksSince % BOSS_ROSTER.length) + BOSS_ROSTER.length) % BOSS_ROSTER.length;
  return BOSS_ROSTER[idx];
}

export function createWeeklyBoss(
  todayISO: string,
  hpPenalty = 0
): WeeklyBossState {
  const { weekStartISO, weekEndISO } = getWeekWindow(todayISO);
  const template = getBossTemplateForWeek(weekStartISO);
  const safePenalty = Math.max(0, Math.round(hpPenalty));
  return {
    weekStartISO,
    weekEndISO,
    bossId: template.id,
    bossName: template.name,
    bossEmoji: template.emoji,
    baseHp: template.baseHp,
    hpPenalty: safePenalty,
    healedHp: 0,
    maxHp: template.baseHp + safePenalty,
    status: 'active',
    damageByDate: {},
    visitDates: [todayISO],
    counterattackDates: [],
    events: [],
  };
}

export interface EvaluatedBoss {
  maxHp: number;
  remainingHp: number;
  totalDamageDealt: number;
  defeatedPct: number;
  attackedDaysCount: number;
  attackStreakDays: number;
  requiredDaysTarget: number;
  daysUntilSunday: number;
  paceDenominatorDays: number;
  neededPerDay: number;
  storedDamageToday: number;
  hitDailyCapToday: boolean;
  missedYesterday: boolean;
  usedFourStrongDaysAlert: boolean;
  todayRawDamage: number;
  todayEffectiveDamage: number;
  isMonthlyChef: boolean;
  consecutiveMissedDays: number;
  ragePct: 0 | 50 | 100;
  rageLevel: 'calmo' | 'bravo' | 'furioso';
  rageLabel: string;
  willAttackTomorrow: boolean;
  isNearEscape: boolean;
}

export function evaluateWeeklyBoss(
  boss: WeeklyBossState,
  todayISO: string
): EvaluatedBoss {
  const template =
    BOSS_ROSTER.find((b) => b.id === boss.bossId) ?? BOSS_ROSTER[0];
  const maxHp = Math.max(100, boss.maxHp);
  const day1MinRemaining = Math.round(maxHp * 0.6); // 60% minimum HP on Day 1 (1800 / 3000)
  const day1Cap = Math.max(100, maxHp - day1MinRemaining); // 40% max effective damage on Day 1 (1200)
  const laterDayCap = Math.max(100, Math.round(maxHp * 0.4));

  const dateSet = new Set<string>([
    ...Object.keys(boss.damageByDate ?? {}),
    ...(boss.visitDates ?? []),
    todayISO,
  ]);

  const activeWindowDates = Array.from(dateSet)
    .filter((d) => d >= boss.weekStartISO && d <= boss.weekEndISO && d <= todayISO)
    .sort();

  const attackedDates = activeWindowDates.filter(
    (d) => (boss.damageByDate?.[d] ?? 0) > 0
  );
  const firstAttackDate = attackedDates[0] ?? null;

  let totalDealt = 0;
  let carryPool = 0;
  let storedDamageToday = 0;
  let hitDailyCapToday = false;
  let todayEffectiveDamage = 0;

  if (firstAttackDate) {
    for (const d of activeWindowDates) {
      if (d < firstAttackDate) continue;
      const raw = Math.max(0, boss.damageByDate?.[d] ?? 0);
      const isFirstAttackDay = d === firstAttackDate;
      const cap = isFirstAttackDay ? day1Cap : laterDayCap;
      const available = isFirstAttackDay ? raw : raw + carryPool;
      const dealt = Math.min(cap, available, Math.max(0, maxHp - totalDealt));
      const excess = Math.max(0, available - Math.min(cap, available));

      totalDealt += dealt;
      carryPool = excess;

      if (d === todayISO) {
        todayEffectiveDamage = dealt;
        storedDamageToday = carryPool;
        hitDailyCapToday = carryPool > 0;
      }
    }
  }

  const healedHp = Math.max(0, Math.round(boss.healedHp ?? 0));
  const remainingHp =
    boss.status === 'defeated'
      ? 0
      : Math.min(maxHp, Math.max(0, maxHp - totalDealt + healedHp));
  const defeatedPct =
    boss.status === 'defeated'
      ? 100
      : Math.min(100, Math.round(((maxHp - remainingHp) / maxHp) * 100));

  const daysUntilSunday = Math.max(0, diffDaysISO(todayISO, boss.weekEndISO));
  const paceDenominatorDays = Math.max(1, daysUntilSunday);
  const neededPerDay =
    remainingHp > 0 ? Math.ceil(remainingHp / paceDenominatorDays) : 0;

  const yesterdayISO = shiftDateISO(todayISO, -1);
  const missedYesterday =
    boss.status === 'active' &&
    remainingHp > 0 &&
    yesterdayISO >= boss.weekStartISO &&
    (boss.damageByDate?.[yesterdayISO] ?? 0) === 0;

  const usedFourStrongDaysAlert =
    boss.status === 'active' &&
    remainingHp > 0 &&
    attackedDates.length >= 4;

  // Compute consecutive missed days before todayISO within the Boss lifespan
  const attackedToday = (boss.damageByDate?.[todayISO] ?? 0) > 0;
  const earliestVisit =
    boss.visitDates && boss.visitDates.length > 0
      ? [...boss.visitDates].sort()[0]
      : todayISO;
  const trackingStart =
    earliestVisit > boss.weekStartISO ? earliestVisit : boss.weekStartISO;

  let consecutiveMissedDays = 0;
  if (boss.status === 'active' && remainingHp > 0 && !attackedToday) {
    let cursor = yesterdayISO;
    while (cursor >= trackingStart) {
      if ((boss.damageByDate?.[cursor] ?? 0) > 0) {
        break;
      }
      consecutiveMissedDays += 1;
      cursor = shiftDateISO(cursor, -1);
    }
  }

  let ragePct: 0 | 50 | 100 = 0;
  let rageLevel: 'calmo' | 'bravo' | 'furioso' = 'calmo';
  let rageLabel = 'Calmo (0%)';

  if (consecutiveMissedDays === 1) {
    ragePct = 50;
    rageLevel = 'bravo';
    rageLabel = 'Bravo (50% · 1 dia sem atacar)';
  } else if (consecutiveMissedDays >= 2) {
    ragePct = 100;
    rageLevel = 'furioso';
    rageLabel = `Furioso (100% · ${consecutiveMissedDays} dias sem atacar)`;
  }

  const willAttackTomorrow =
    boss.status === 'active' && remainingHp > 0 && consecutiveMissedDays === 1;
  const isNearEscape =
    boss.status === 'active' && remainingHp > 0 && consecutiveMissedDays >= 4;

  // Attack combo streak (consecutive days attacking Boss up to today or yesterday)
  let attackStreakDays = 0;
  let streakCursor = (boss.damageByDate?.[todayISO] ?? 0) > 0 ? todayISO : yesterdayISO;
  while (streakCursor >= boss.weekStartISO) {
    if ((boss.damageByDate?.[streakCursor] ?? 0) > 0) {
      attackStreakDays += 1;
      streakCursor = shiftDateISO(streakCursor, -1);
    } else {
      break;
    }
  }

  return {
    maxHp,
    remainingHp,
    totalDamageDealt: maxHp - remainingHp,
    defeatedPct,
    attackedDaysCount: attackedDates.length,
    attackStreakDays,
    requiredDaysTarget: 4,
    daysUntilSunday,
    paceDenominatorDays,
    neededPerDay,
    storedDamageToday,
    hitDailyCapToday,
    missedYesterday,
    usedFourStrongDaysAlert,
    todayRawDamage: Math.max(0, boss.damageByDate?.[todayISO] ?? 0),
    todayEffectiveDamage,
    isMonthlyChef: Boolean(template.isMonthlyChef),
    consecutiveMissedDays,
    ragePct,
    rageLevel,
    rageLabel,
    willAttackTomorrow,
    isNearEscape,
  };
}

export function resolveBossCounterattackForToday(
  boss: WeeklyBossState,
  userTotalXp: number,
  userCoins: number,
  hasSupremeHunter: boolean,
  todayISO: string
): {
  updatedBoss: WeeklyBossState;
  counterattack: BossCounterattackEvent | null;
} {
  if (boss.status !== 'active') {
    return { updatedBoss: boss, counterattack: null };
  }
  const alreadyHandled = (boss.counterattackDates ?? []).includes(todayISO);
  if (alreadyHandled) {
    return { updatedBoss: boss, counterattack: null };
  }

  const evalNow = evaluateWeeklyBoss(boss, todayISO);
  if (evalNow.consecutiveMissedDays < 2) {
    return { updatedBoss: boss, counterattack: null };
  }

  const missed = evalNow.consecutiveMissedDays;
  const defenseMult = hasSupremeHunter ? 0.5 : 1;

  let xpLost = 0;
  let coinsLost = 0;
  let healHp = 0;
  let isNearEscape = false;
  let message = '';

  if (missed === 2) {
    const rawXp = Math.round(50 * defenseMult);
    xpLost = Math.min(Math.max(0, userTotalXp), rawXp);
    message = `👹 O BOSS ${boss.bossName.toUpperCase()} TE ATACOU! Você perdeu -${xpLost} XP por ficar 2 dias sem treinar. Ataque hoje para se vingar!`;
  } else if (missed === 3) {
    const rawXp = Math.round(100 * defenseMult);
    const rawCoins = Math.round(50 * defenseMult);
    xpLost = Math.min(Math.max(0, userTotalXp), rawXp);
    coinsLost = Math.min(Math.max(0, userCoins), rawCoins);
    healHp = 100;
    message = `👹 O BOSS FICOU MAIS FORTE! Você perdeu -${xpLost} XP e -${coinsLost} Moedas. Ele recuperou +100 HP!`;
  } else {
    healHp = 200;
    isNearEscape = true;
    message = `💀 O Boss está quase escapando! Ele recuperou +200 HP. Se você não atacar hoje, ele escapa no domingo!`;
  }

  const protectedBySupremeHunter =
    hasSupremeHunter && (missed === 2 || missed === 3);

  const nextCounterattackDates = [...(boss.counterattackDates ?? []), todayISO];
  const updatedBoss: WeeklyBossState = {
    ...boss,
    healedHp: (boss.healedHp ?? 0) + healHp,
    counterattackDates: nextCounterattackDates,
  };

  return {
    updatedBoss,
    counterattack: {
      date: todayISO,
      missedDays: missed,
      bossName: boss.bossName,
      bossEmoji: boss.bossEmoji,
      xpLost,
      coinsLost,
      bossHealedHp: healHp,
      protectedBySupremeHunter,
      message,
      isNearEscape,
    },
  };
}

export function applyBossDamageEvent(
  boss: WeeklyBossState,
  event: WeeklyBossDamageEvent
): WeeklyBossState {
  if (boss.status === 'defeated') return boss;
  if (event.date < boss.weekStartISO || event.date > boss.weekEndISO) {
    return boss;
  }
  if (boss.events.some((ev) => ev.sourceKey === event.sourceKey)) {
    return boss;
  }
  const safeAmount = Math.max(0, Math.round(event.amount));
  if (safeAmount === 0) return boss;

  const prevDayRaw = boss.damageByDate[event.date] ?? 0;
  const visitSet = new Set([...(boss.visitDates ?? []), event.date]);

  return {
    ...boss,
    damageByDate: {
      ...boss.damageByDate,
      [event.date]: prevDayRaw + safeAmount,
    },
    visitDates: Array.from(visitSet).sort(),
    events: [event, ...boss.events].slice(0, 400),
  };
}

export function revokeBossDamageEvent(
  boss: WeeklyBossState,
  sourceKey: string
): WeeklyBossState {
  if (boss.status === 'defeated') return boss;
  const target = boss.events.find((ev) => ev.sourceKey === sourceKey);
  if (!target) return boss;

  const nextDayVal = Math.max(
    0,
    (boss.damageByDate[target.date] ?? 0) - target.amount
  );
  const nextDamageByDate = { ...boss.damageByDate };
  if (nextDayVal === 0) {
    delete nextDamageByDate[target.date];
  } else {
    nextDamageByDate[target.date] = nextDayVal;
  }

  return {
    ...boss,
    damageByDate: nextDamageByDate,
    events: boss.events.filter((ev) => ev.sourceKey !== sourceKey),
  };
}

export function getTimeRemainingToSundayLabel(weekEndISO: string): string {
  const now = new Date();
  const end = new Date(`${weekEndISO}T23:59:59`);
  const diffMs = Math.max(0, end.getTime() - now.getTime());
  const days = Math.floor(diffMs / 86400000);
  const hours = Math.floor((diffMs % 86400000) / 3600000);
  return `${days}d ${hours}h`;
}

export function buildVictoryOutcome(
  boss: WeeklyBossState,
  defeatedInDays: number
): BossOutcomeModalData {
  const template = BOSS_ROSTER.find((b) => b.id === boss.bossId);
  return {
    type: 'victory',
    weekStartISO: boss.weekStartISO,
    bossName: boss.bossName,
    bossEmoji: boss.bossEmoji,
    defeatedInDays: Math.max(1, defeatedInDays),
    xpDelta: BOSS_VICTORY_REWARDS.XP,
    coinsDelta: BOSS_VICTORY_REWARDS.COINS,
    titleUnlocked: template?.victoryTitleName ?? BOSS_VICTORY_REWARDS.TITLE_NAME,
  };
}

export function buildDefeatOutcome(
  boss: WeeklyBossState,
  evalResult: EvaluatedBoss
): BossOutcomeModalData {
  return {
    type: 'defeat',
    weekStartISO: boss.weekStartISO,
    bossName: boss.bossName,
    bossEmoji: boss.bossEmoji,
    damagePct: evalResult.defeatedPct,
    remainingHp: evalResult.remainingHp,
    xpDelta: -BOSS_DEFEAT_PENALTY.XP_LOSS,
    coinsDelta: 0,
  };
}
