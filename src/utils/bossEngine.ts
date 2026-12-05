import {
  ApiceUserData,
  AtletaSkillId,
  AttributeKey,
  BossCounterattackEvent,
  BossId,
  BossOutcomeModalData,
  CharacterClass,
  RpgAttackBreakdown,
  RpgCampaignEnemyDef,
  RpgCampaignEnemyView,
  RpgTargetId,
  WeeklyBossDamageEvent,
  WeeklyBossState,
} from '../types/apice';

export const MAX_RPG_PP = 10;
export const PP_PER_ATLETA_MISSION = 2;

export interface AtletaSkillDef {
  id: AtletaSkillId;
  name: string;
  unlockLevel: number;
  power: number;
  ppCost: number;
  icon: string;
}

export const ATLETA_SKILLS: readonly AtletaSkillDef[] = [
  {
    id: 'soco_relampago',
    name: 'Soco Relâmpago',
    unlockLevel: 1,
    power: 50,
    ppCost: 1,
    icon: '⚡',
  },
  {
    id: 'sprint',
    name: 'Sprint',
    unlockLevel: 15,
    power: 75,
    ppCost: 1,
    icon: '💨',
  },
  {
    id: 'joelhada_voadora',
    name: 'Joelhada Voadora',
    unlockLevel: 30,
    power: 95,
    ppCost: 2,
    icon: '🦵',
  },
  {
    id: 'martelo_duplo',
    name: 'Martelo Duplo',
    unlockLevel: 50,
    power: 130,
    ppCost: 3,
    icon: '🔨',
  },
] as const;

export function getAtletaSkillById(skillId?: AtletaSkillId | null): AtletaSkillDef {
  if (!skillId) return ATLETA_SKILLS[0];
  return ATLETA_SKILLS.find((s) => s.id === skillId) ?? ATLETA_SKILLS[0];
}

export interface BossTemplate {
  id: BossId;
  weekNumber: number;
  name: string;
  emoji: string;
  baseHp: number;
  mainClass: CharacterClass | 'Todas';
  mainAttribute: AttributeKey | 'Todos';
  bossAttackDamage: number;
  coinsReward: number;
  xpReward: number;
  isFinalChaos?: boolean;
  isMonthlyChef?: boolean;
  victoryTitleName: string;
}

export const BOSS_ROSTER: BossTemplate[] = [
  {
    id: 'preguica',
    weekNumber: 1,
    name: 'PREGUIÇA',
    emoji: '👹',
    baseHp: 800,
    mainClass: 'Atleta',
    mainAttribute: 'Força',
    bossAttackDamage: 40,
    coinsReward: 150,
    xpReward: 500,
    victoryTitleName: 'Caçador de Preguiça',
  },
  {
    id: 'distracao',
    weekNumber: 2,
    name: 'DISTRAÇÃO',
    emoji: '😈',
    baseHp: 1000,
    mainClass: 'Estudioso',
    mainAttribute: 'Conhecimento',
    bossAttackDamage: 55,
    coinsReward: 200,
    xpReward: 600,
    victoryTitleName: 'Lenda do Mês',
  },
  {
    id: 'procrastinacao',
    weekNumber: 3,
    name: 'PROCRASTINAÇÃO',
    emoji: '🐉',
    baseHp: 1200,
    mainClass: 'Disciplinado',
    mainAttribute: 'Disciplina',
    bossAttackDamage: 70,
    coinsReward: 250,
    xpReward: 700,
    victoryTitleName: 'Matador de Procrastinação',
  },
  {
    id: 'caos_financeiro',
    weekNumber: 4,
    name: 'CAOS FINANCEIRO',
    emoji: '💸',
    baseHp: 1500,
    mainClass: 'Empreendedor',
    mainAttribute: 'Finanças',
    bossAttackDamage: 90,
    coinsReward: 350,
    xpReward: 850,
    victoryTitleName: 'Dominador do Caos',
  },
  {
    id: 'caos_final',
    weekNumber: 7,
    name: 'CAOS FINAL',
    emoji: '👾',
    baseHp: 5000,
    mainClass: 'Todas',
    mainAttribute: 'Todos',
    bossAttackDamage: 140,
    coinsReward: 1000,
    xpReward: 1500,
    isFinalChaos: true,
    isMonthlyChef: true,
    victoryTitleName: 'Caçador Supremo',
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
  HP_LOSS: 100,
  COINS_LOSS: 200,
  XP_LOSS: 0,
  NEXT_HP_BONUS: 0,
} as const;

export const CAMPAIGN_TYPE_HPS = [
  65, 75, 85, 75, 85, 95, 85, 95, 105, 110,
] as const;

export const CAMPAIGN_ENEMIES_PER_TYPE = 5;
export const CAMPAIGN_TOTAL_ENEMIES = 50;

export function clampRpgLevel(level: number): number {
  if (!Number.isFinite(level)) return 1;
  return Math.max(1, Math.min(99, Math.floor(level)));
}

/**
 * Dano base do player por nível (lvl 1..99):
 * Lvl 1 = 25 | Lvl 20 = 82 | Lvl 50 = 172 | Lvl 99 = 319
 */
export function getPlayerBaseDamageForLevel(level: number): number {
  const L = clampRpgLevel(level);
  return 25 + (L - 1) * 3;
}

export function getPlayerAttackStat(level: number, forcaAttr: number): number {
  const safeForca = Math.max(0, Math.floor(forcaAttr));
  return getPlayerBaseDamageForLevel(level) + safeForca * 2;
}

export function getEnemyDefenseForLevel(level: number, isFinalBoss = false): number {
  const L = clampRpgLevel(level);
  const minionDef = 45 + (L - 1) * 1.5;
  return isFinalBoss ? Math.round(minionDef * 1.15) : minionDef;
}

/**
 * Dano base do minion (~2.5x menor que o dano do player):
 * Lvl 1 = 10 | Lvl 20 = 33 | Lvl 50 = 69 | Lvl 99 = 128
 */
export function getMinionDamageForLevel(level: number): number {
  return Math.max(2, Math.round(getPlayerBaseDamageForLevel(level) / 2.5));
}

/**
 * HP Máximo do Player:
 * - Base = 29x o dano do minion (garante que o minion precise de 28 a 30 hits para matar o player)
 * - Saúde = a cada 10 pontos de Saúde = +10 de HP máximo
 */
export function getPlayerMaxHp(level: number, saudeAttr: number): number {
  const minionDmg = getMinionDamageForLevel(level);
  const baseHp = minionDmg * 29;
  const saudeBonus = Math.floor(Math.max(0, saudeAttr) / 10) * 10;
  return baseHp + saudeBonus;
}

/**
 * HP do minion normal travado para morrer em 2 a 4 hits (2.6x, 3.0x, 3.4x do dano base do player).
 */
export function getMinionMaxHpForLevel(level: number, slotOffset = 0): number {
  const baseDmg = getPlayerBaseDamageForLevel(level);
  const mults = [2.6, 3.0, 3.4];
  const mult = mults[((slotOffset % 3) + 3) % 3];
  return Math.max(20, Math.round(baseDmg * mult));
}

/**
 * HP do Boss travado para morrer em 5 a 6 hits (5.5x do dano base do player).
 */
export function getBossMaxHpForLevel(level: number): number {
  return Math.max(50, Math.round(getPlayerBaseDamageForLevel(level) * 5.5));
}

export function getBossAttackDamageForLevel(level: number): number {
  return Math.max(4, Math.round(getMinionDamageForLevel(level) * 1.4));
}

/**
 * Velocidade dos minions por nível (comparada com Produtividade do player).
 * Lvl 1 = 2 | Lvl 20 = 12 | Lvl 50 = 28 | Lvl 99 = 55
 */
export function getMinionSpeedForLevel(level: number): number {
  const L = clampRpgLevel(level);
  return 2 + Math.floor((L - 1) * 0.55);
}

export function getBossSpeedForLevel(level: number): number {
  return Math.max(3, Math.round(getMinionSpeedForLevel(level) * 1.25));
}

/**
 * Decide quem ataca primeiro pela velocidade (Produtividade vs velocidade do inimigo):
 * - Produtividade > velocidade do inimigo => Player ataca primeiro
 * - Produtividade < velocidade do inimigo => Inimigo ataca primeiro
 */
export function resolveWaveTurnStarter(
  produtividade: number,
  enemyLevel: number,
  explicitEnemySpeed?: number
): 'player' | 'enemies' {
  const safeProd = Math.max(0, Math.floor(produtividade));
  const enemySpeed =
    typeof explicitEnemySpeed === 'number' && Number.isFinite(explicitEnemySpeed)
      ? Math.max(0, Math.floor(explicitEnemySpeed))
      : getMinionSpeedForLevel(enemyLevel);
  if (safeProd > enemySpeed) return 'player';
  if (safeProd < enemySpeed) return 'enemies';
  return Math.random() < 0.5 ? 'player' : 'enemies';
}

/**
 * Defesa (Disciplina): a cada 10 pontos = -1 de dano tomado (mínimo 1 de dano).
 */
export function calculateEnemyAttackDamageOnPlayer(
  rawEnemyDamage: number,
  disciplinaAttr: number
): number {
  const reduction = Math.floor(Math.max(0, disciplinaAttr) / 10);
  return Math.max(1, Math.round(rawEnemyDamage) - reduction);
}

export function getClassStandardAttackName(characterClass: CharacterClass): string {
  switch (characterClass) {
    case 'Atleta':
      return 'Soco Relâmpago';
    case 'Empreendedor':
      return 'Chuva de Moedas';
    case 'Estudioso':
      return 'Tacada de Livro';
    case 'Disciplinado':
    default:
      return 'Soco Certo';
  }
}

export const CAMPAIGN_ENEMIES_BY_BOSS: Record<BossId, readonly string[]> = {
  preguica: [
    'SOFÁ',
    'COBERTOR',
    'SONO',
    'CANSAÇO',
    'DESÂNIMO',
    'CORPO PESADO',
    'FALTA DE ENERGIA',
    'VONTADE DE FICAR DEITADO',
    'FALTA DE MOTIVAÇÃO',
    'CORPO TRAVADO',
  ],
  distracao: [
    'NOTIFICAÇÃO',
    'CELULAR',
    'REDE SOCIAL',
    'TV LIGADA',
    'CONVERSA PARALELA',
    'MÚSICA ALTA',
    'FALTA DE FOCO',
    'PREGUIÇA DE ESTUDAR',
    'PROCRASTINAÇÃO JR',
    'MENTE BAGUNÇADA',
  ],
  procrastinacao: [
    'DEPOIS EU FAÇO',
    'AMANHÃ EU FAÇO',
    '5 MINUTOS',
    'MEDO DE ERRAR',
    'PREGUIÇA DE COMEÇAR',
    'TAREFA ACUMULADA',
    'PRAZO ESTOURADO',
    'DESORGANIZAÇÃO',
    'FALTA DE ROTINA',
    'MENTE ADIANDO',
  ],
  caos_financeiro: [
    'IFOOD',
    'PROMOÇÃO FALSA',
    'GASTO POR IMPULSO',
    'DÍVIDA NO CARTÃO',
    'PARCELA ATRASADA',
    'DINHEIRO SUMINDO',
    'CONTA ACUMULADA',
    'SEM RESERVA',
    'CARTÃO ESTOURADO',
    'DESCONTROLE TOTAL',
  ],
  caos_final: [
    'SOMBRA DA DÚVIDA',
    'ECOS DO CANSAÇO',
    'DISTRAÇÃO CRÔNICA',
    'DESPERDÍCIO',
    'AUTOSSABOTAGEM',
    'VÓRTICE DO CAOS',
    'MEDO DE AVANÇAR',
    'DESÂNIMO PROFUNDO',
    'TEMPESTADE MENTAL',
    'GUARDIÃO DO CAOS',
  ],
  ansiedade: [
    'PRESSA',
    'RUÍDO MENTAL',
    'APERTO NO PEITO',
    'PENSAMENTO ACEITO',
    'MEDO DO AMANHÃ',
    'INSÔNIA',
    'TENSÃO',
    'EXCESSO DE FUTURO',
    'COLAPSO DE FOCO',
    'NÉVOA MENTAL',
  ],
};

export function getCampaignEnemiesForBoss(
  bossId: BossId,
  enemyLevel = 1
): RpgCampaignEnemyDef[] {
  const typeNames =
    CAMPAIGN_ENEMIES_BY_BOSS[bossId] ?? CAMPAIGN_ENEMIES_BY_BOSS.preguica;
  const list: RpgCampaignEnemyDef[] = [];
  for (let i = 0; i < CAMPAIGN_TOTAL_ENEMIES; i++) {
    const typeIndex = Math.floor(i / CAMPAIGN_ENEMIES_PER_TYPE);
    list.push({
      index: i,
      typeIndex,
      name: typeNames[typeIndex] ?? typeNames[0],
      maxHp: getMinionMaxHpForLevel(enemyLevel, i % 3),
    });
  }
  return list;
}

export function buildWaveEnemies(
  bossId: BossId,
  startIndex: number,
  enemyLevel = 1
): RpgCampaignEnemyView[] {
  if (startIndex >= CAMPAIGN_TOTAL_ENEMIES) return [];
  const L = clampRpgLevel(enemyLevel);
  const enemies = getCampaignEnemiesForBoss(bossId, L);
  const atk = getMinionDamageForLevel(L);
  const spd = getMinionSpeedForLevel(L);
  const wave: RpgCampaignEnemyView[] = [];
  for (let offset = 0; offset < 3; offset++) {
    const idx = startIndex + offset;
    if (idx >= CAMPAIGN_TOTAL_ENEMIES) break;
    const def = enemies[idx];
    const maxHp = getMinionMaxHpForLevel(L, offset);
    wave.push({
      index: def.index,
      typeIndex: def.typeIndex,
      name: def.name,
      hp: maxHp,
      maxHp,
      level: L,
      attackDamage: atk,
      speed: spd,
    });
  }
  return wave;
}

export function getVisibleQueueEnemies(
  boss: WeeklyBossState,
  activeClassLevel = 1
): RpgCampaignEnemyView[] {
  const defeatedCount = Math.max(
    0,
    Math.min(CAMPAIGN_TOTAL_ENEMIES, boss.campaignDefeatedCount ?? 0)
  );
  if (defeatedCount >= CAMPAIGN_TOTAL_ENEMIES) return [];

  const waveLevel = clampRpgLevel(boss.enemyLevel ?? activeClassLevel);

  if (
    Array.isArray(boss.currentWaveEnemies) &&
    boss.currentWaveEnemies.length > 0 &&
    boss.currentWaveEnemies.some((e) => e.hp > 0)
  ) {
    return boss.currentWaveEnemies.map((e) => {
      const lvl = clampRpgLevel(e.level ?? waveLevel);
      return {
        ...e,
        level: lvl,
        attackDamage: e.attackDamage ?? getMinionDamageForLevel(lvl),
        speed: e.speed ?? getMinionSpeedForLevel(lvl),
        hp: Math.max(0, Math.min(e.maxHp, e.hp)),
      };
    });
  }

  const waveBase = Math.floor(defeatedCount / 3) * 3;
  const enemies = getCampaignEnemiesForBoss(boss.bossId, waveLevel);
  const atk = getMinionDamageForLevel(waveLevel);
  const spd = getMinionSpeedForLevel(waveLevel);
  const visible: RpgCampaignEnemyView[] = [];
  for (let offset = 0; offset < 3; offset++) {
    const idx = waveBase + offset;
    if (idx >= CAMPAIGN_TOTAL_ENEMIES) break;
    const def = enemies[idx];
    const maxHp = getMinionMaxHpForLevel(waveLevel, offset);
    let hp = maxHp;
    if (idx < defeatedCount) {
      hp = 0;
    } else if (idx === defeatedCount) {
      hp = Math.max(1, Math.min(maxHp, boss.currentEnemyHp ?? maxHp));
    }
    visible.push({
      index: def.index,
      typeIndex: def.typeIndex,
      name: def.name,
      hp,
      maxHp,
      level: waveLevel,
      attackDamage: atk,
      speed: spd,
    });
  }
  return visible;
}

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

export function getBossTemplateForStage(stageIndex: number): BossTemplate {
  const len = BOSS_ROSTER.length;
  const safeIdx = ((Math.floor(stageIndex) % len) + len) % len;
  return BOSS_ROSTER[safeIdx];
}

export function getBossTemplateForWeek(
  weekStartISO: string,
  stageIndex?: number
): BossTemplate {
  if (typeof stageIndex === 'number' && Number.isFinite(stageIndex)) {
    return getBossTemplateForStage(stageIndex);
  }
  const anchor = '2026-11-30'; // Monday anchor -> Stage 0 (Semana 1 - PREGUIÇA)
  const weeksSince = Math.max(0, Math.floor(diffDaysISO(anchor, weekStartISO) / 7));
  return getBossTemplateForStage(weeksSince);
}

export function getGuildClassesForUser(user: ApiceUserData): CharacterClass[] {
  const set = new Set<CharacterClass>(user.guildClasses ?? []);
  set.add(user.profile.characterClass);
  if (user.classProgress) {
    for (const cls of ['Atleta', 'Empreendedor', 'Estudioso', 'Disciplinado'] as CharacterClass[]) {
      if ((user.classProgress[cls]?.missionsCompleted ?? 0) > 0) {
        set.add(cls);
      }
    }
  }
  return Array.from(set);
}

export function hasCompleteGuildClasses(user: ApiceUserData): boolean {
  const present = new Set(getGuildClassesForUser(user));
  return (
    present.has('Atleta') &&
    present.has('Empreendedor') &&
    present.has('Estudioso') &&
    present.has('Disciplinado')
  );
}

export function createWeeklyBoss(
  todayISO: string,
  hpPenalty = 0,
  stageIndex = 0,
  enemyLevel = 1,
  produtividadeAttr = 0
): WeeklyBossState {
  const { weekStartISO, weekEndISO } = getWeekWindow(todayISO);
  const template = getBossTemplateForStage(stageIndex);
  const L = clampRpgLevel(enemyLevel);
  const safePenalty = Math.max(0, Math.round(hpPenalty));
  const bossBaseHp = getBossMaxHpForLevel(L);
  const starter = resolveWaveTurnStarter(produtividadeAttr, L);
  const initialWave = buildWaveEnemies(template.id, 0, L);

  return {
    weekStartISO,
    weekEndISO,
    bossId: template.id,
    bossName: template.name,
    bossEmoji: template.emoji,
    weekNumber: template.weekNumber,
    mainClass: template.mainClass,
    mainAttribute: template.mainAttribute,
    bossAttackDamage: getBossAttackDamageForLevel(L),
    rpgVersion: 4,
    baseHp: bossBaseHp,
    hpPenalty: safePenalty,
    healedHp: 0,
    maxHp: bossBaseHp + safePenalty,
    campaignDefeatedCount: 0,
    campaignWaveIndex: 0,
    currentWaveEnemies: initialWave,
    currentEnemyHp: initialWave[0]?.hp ?? getMinionMaxHpForLevel(L, 0),
    enemyLevel: L,
    waveStarter: starter,
    waveTurnPhase: starter,
    waveOpeningPending: starter === 'enemies',
    marmitaUsedInBattle: false,
    segundoFolegoUsedInBattle: false,
    status: 'active',
    damageByDate: {},
    visitDates: [todayISO],
    counterattackDates: [],
    events: [],
  };
}

export function calculateRpgMissionDamage(params: {
  swordDamage?: number;
  classLevel?: number;
  forcaValue?: number;
  conhecimentoValue?: number;
  skillPower?: number;
  isFinalBoss?: boolean;
  atkPotionActive?: boolean;
  attrName: AttributeKey;
  attrValue: number;
  productivityValue: number;
  userClass: CharacterClass;
  boss: WeeklyBossState;
  hasAllGuildClasses: boolean;
  missionTitle: string;
}): RpgAttackBreakdown {
  const template =
    BOSS_ROSTER.find((b) => b.id === params.boss.bossId) ?? BOSS_ROSTER[0];
  const mainClass = params.boss.mainClass ?? template.mainClass;
  const isFinalChaos =
    template.isFinalChaos || params.boss.bossId === 'caos_final';

  // Wrong class deals 0 damage ("Imune! Troque para {CLASS}")
  const isClassMatch =
    mainClass === 'Todas' || mainClass === params.userClass;

  const classLevel = clampRpgLevel(params.classLevel ?? params.boss.enemyLevel ?? 1);
  const forca = Math.max(0, params.forcaValue ?? 0);
  const conhecimento = Math.max(0, params.conhecimentoValue ?? 0);
  const playerAttack = getPlayerAttackStat(classLevel, forca);
  const enemyLevel = clampRpgLevel(params.boss.enemyLevel ?? classLevel);
  const enemyDefense = getEnemyDefenseForLevel(enemyLevel, Boolean(params.isFinalBoss));
  const skillPower = Math.max(10, params.skillPower ?? 50);

  if (!isClassMatch) {
    return {
      id: `atk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      damage: 0,
      swordDamage: playerAttack,
      attrName: params.attrName,
      attrValue: Math.max(0, params.attrValue),
      productivityPct: Math.max(0, params.productivityValue),
      classMultiplier: 0,
      shieldMultiplier: 1,
      immune: true,
      isCrit: false,
      atkPotionUsed: false,
      skillPower,
      missionTitle: params.missionTitle,
      timestamp: Date.now(),
    };
  }

  const atkBuffMultiplier = params.atkPotionActive ? 2 : 1;

  // CONHECIMENTO: a cada 10 pontos = +0,5% de chance de crítico (0,05% por ponto, 2x de dano)
  const critChancePct = Math.min(75, Math.round(conhecimento * 0.05 * 100) / 100);
  const isCrit = critChancePct > 0 && Math.random() * 100 < critChancePct;
  const critMultiplier = isCrit ? 2 : 1;

  const classMultiplier = 1;
  const shieldMultiplier = isFinalChaos && !params.hasAllGuildClasses ? 0.5 : 1;

  // Dano igual Pokémon: (Ataque do Atleta x Poder do Golpe / Defesa do Minion) * variação de 85% a 100%
  const basePokemonDamage = (playerAttack * skillPower) / enemyDefense;
  const varianceMultiplier = 0.85 + Math.random() * 0.15;
  const rawDamage =
    basePokemonDamage * varianceMultiplier * atkBuffMultiplier * critMultiplier;
  const finalDamage = Math.max(
    1,
    Math.round(rawDamage * classMultiplier * shieldMultiplier)
  );

  return {
    id: `atk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    damage: finalDamage,
    swordDamage: playerAttack,
    attrName: params.attrName,
    attrValue: Math.max(0, params.attrValue),
    productivityPct: Math.max(0, params.productivityValue),
    classMultiplier,
    shieldMultiplier,
    immune: false,
    isCrit,
    atkPotionUsed: Boolean(params.atkPotionActive),
    skillPower,
    missionTitle: params.missionTitle,
    timestamp: Date.now(),
  };
}

export function applyCampaignAttackDamage(
  boss: WeeklyBossState,
  damage: number,
  sourceKey: string,
  date: string,
  missionTitle: string,
  targetId: RpgTargetId = 'minion1',
  nextWaveLevel = 1,
  produtividadeAttr = 0
): {
  updatedBoss: WeeklyBossState;
  killedNames: string[];
  hitTargetName: string;
  hitTargetId: RpgTargetId;
  hitFinalBoss: boolean;
  reachedFinalBossNow: boolean;
  waveCleared: boolean;
  clearedWaveMinionsCount: number;
} {
  if (boss.status === 'defeated' || damage <= 0) {
    return {
      updatedBoss: boss,
      killedNames: [],
      hitTargetName: boss.bossName.toUpperCase(),
      hitTargetId: 'boss',
      hitFinalBoss: false,
      reachedFinalBossNow: false,
      waveCleared: false,
      clearedWaveMinionsCount: 0,
    };
  }

  const L = clampRpgLevel(nextWaveLevel);
  const defeatedCount = Math.max(
    0,
    Math.min(CAMPAIGN_TOTAL_ENEMIES, boss.campaignDefeatedCount ?? 0)
  );

  if (defeatedCount < CAMPAIGN_TOTAL_ENEMIES) {
    const currentWave = getVisibleQueueEnemies(boss, L);
    const preferredSlot =
      targetId === 'minion2' ? 1 : targetId === 'minion3' ? 2 : 0;
    const preferredAlive =
      currentWave[preferredSlot] && currentWave[preferredSlot].hp > 0;
    const resolvedSlot = preferredAlive
      ? preferredSlot
      : Math.max(
          0,
          currentWave.findIndex((e) => e.hp > 0)
        );
    const targetEnemy = currentWave[resolvedSlot];
    const resolvedTargetId: RpgTargetId =
      resolvedSlot === 1 ? 'minion2' : resolvedSlot === 2 ? 'minion3' : 'minion1';

    if (!targetEnemy) {
      return {
        updatedBoss: boss,
        killedNames: [],
        hitTargetName: boss.bossName.toUpperCase(),
        hitTargetId: 'boss',
        hitFinalBoss: false,
        reachedFinalBossNow: true,
        waveCleared: true,
        clearedWaveMinionsCount: 0,
      };
    }

    const safeDmg = Math.max(1, Math.round(damage));
    const nextHp = Math.max(0, targetEnemy.hp - safeDmg);
    const killedThisEnemy = targetEnemy.hp > 0 && nextHp === 0;
    const killedNames = killedThisEnemy ? [targetEnemy.name] : [];

    const updatedWave = currentWave.map((e, idx) =>
      idx === resolvedSlot ? { ...e, hp: nextHp } : e
    );

    const nextDefeatedCount = Math.min(
      CAMPAIGN_TOTAL_ENEMIES,
      defeatedCount + (killedThisEnemy ? 1 : 0)
    );
    const waveCleared = updatedWave.every((e) => e.hp <= 0);
    const currentWaveIdx =
      boss.campaignWaveIndex ?? Math.floor(defeatedCount / 3);
    const visitSet = new Set([...(boss.visitDates ?? []), date]);
    const reachedFinalBossNow =
      waveCleared && nextDefeatedCount >= CAMPAIGN_TOTAL_ENEMIES;

    if (!waveCleared) {
      const firstAlive = updatedWave.find((e) => e.hp > 0);
      return {
        updatedBoss: {
          ...boss,
          campaignDefeatedCount: nextDefeatedCount,
          campaignWaveIndex: currentWaveIdx,
          currentWaveEnemies: updatedWave,
          currentEnemyHp: firstAlive ? firstAlive.hp : 0,
          waveTurnPhase: 'player',
          waveOpeningPending: false,
          visitDates: Array.from(visitSet).sort(),
        },
        killedNames,
        hitTargetName: targetEnemy.name,
        hitTargetId: resolvedTargetId,
        hitFinalBoss: false,
        reachedFinalBossNow: false,
        waveCleared: false,
        clearedWaveMinionsCount: 0,
      };
    }

    // All 3 minions of this wave were defeated -> advance scenario/wave at current class level!
    const nextWaveIdx = currentWaveIdx + 1;
    const nextWave = reachedFinalBossNow
      ? []
      : buildWaveEnemies(boss.bossId, nextDefeatedCount, L);
    const nextStarter = resolveWaveTurnStarter(produtividadeAttr, L);
    const bossMaxForLevel = getBossMaxHpForLevel(L);

    return {
      updatedBoss: {
        ...boss,
        campaignDefeatedCount: nextDefeatedCount,
        campaignWaveIndex: nextWaveIdx,
        currentWaveEnemies: nextWave,
        currentEnemyHp: nextWave[0]?.hp ?? 0,
        enemyLevel: L,
        baseHp: reachedFinalBossNow ? bossMaxForLevel : boss.baseHp,
        maxHp: reachedFinalBossNow ? bossMaxForLevel : boss.maxHp,
        bossAttackDamage: getBossAttackDamageForLevel(L),
        waveStarter: nextStarter,
        waveTurnPhase: nextStarter,
        waveOpeningPending: nextStarter === 'enemies',
        marmitaUsedInBattle: false,
        segundoFolegoUsedInBattle: false,
        visitDates: Array.from(visitSet).sort(),
      },
      killedNames,
      hitTargetName: targetEnemy.name,
      hitTargetId: resolvedTargetId,
      hitFinalBoss: false,
      reachedFinalBossNow,
      waveCleared: true,
      clearedWaveMinionsCount: currentWave.length,
    };
  }

  const syncedBoss: WeeklyBossState = {
    ...boss,
    enemyLevel: L,
    bossAttackDamage: getBossAttackDamageForLevel(L),
  };

  const updatedBoss = applyBossDamageEvent(syncedBoss, {
    sourceKey,
    date,
    amount: damage,
    label: missionTitle,
  });

  return {
    updatedBoss,
    killedNames: [],
    hitTargetName: boss.bossName.toUpperCase(),
    hitTargetId: 'boss',
    hitFinalBoss: true,
    reachedFinalBossNow: false,
    waveCleared: false,
    clearedWaveMinionsCount: 0,
  };
}

export function calculateMissedDayPlayerDamage(
  maxPlayerHp: number,
  disciplinaValue: number
): number {
  const baseThird = Math.ceil(Math.max(10, maxPlayerHp) * 0.35);
  return calculateEnemyAttackDamageOnPlayer(baseThird, disciplinaValue);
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
  isFinalChaos: boolean;
  weekNumber: number;
  mainClass: CharacterClass | 'Todas';
  mainAttribute: AttributeKey | 'Todos';
  bossAttackDamage: number;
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

  const dateSet = new Set<string>([
    ...Object.keys(boss.damageByDate ?? {}),
    ...(boss.visitDates ?? []),
    todayISO,
  ]);

  const activeWindowDates = Array.from(dateSet)
    .filter((d) => d <= todayISO)
    .sort();

  const attackedDates = activeWindowDates.filter(
    (d) => (boss.damageByDate?.[d] ?? 0) > 0
  );

  // Direct sum of all damage dealt to this Boss (instant HP reduction on every mission)
  let totalDealt = 0;
  for (const dmg of Object.values(boss.damageByDate ?? {})) {
    totalDealt += Math.max(0, dmg);
  }
  const todayRawDamage = Math.max(0, boss.damageByDate?.[todayISO] ?? 0);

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
    (boss.damageByDate?.[yesterdayISO] ?? 0) === 0;

  const usedFourStrongDaysAlert =
    boss.status === 'active' &&
    remainingHp > 0 &&
    attackedDates.length >= 4;

  const attackedToday = todayRawDamage > 0;
  const earliestVisit =
    boss.visitDates && boss.visitDates.length > 0
      ? [...boss.visitDates].sort()[0]
      : todayISO;
  const trackingStart = earliestVisit;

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

  let attackStreakDays = 0;
  let streakCursor = attackedToday ? todayISO : yesterdayISO;
  while (streakCursor >= trackingStart) {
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
    storedDamageToday: 0,
    hitDailyCapToday: false,
    missedYesterday,
    usedFourStrongDaysAlert,
    todayRawDamage,
    todayEffectiveDamage: todayRawDamage,
    isMonthlyChef: Boolean(template.isMonthlyChef),
    isFinalChaos: Boolean(template.isFinalChaos),
    weekNumber: boss.weekNumber ?? template.weekNumber,
    mainClass: boss.mainClass ?? template.mainClass,
    mainAttribute: boss.mainAttribute ?? template.mainAttribute,
    bossAttackDamage: boss.bossAttackDamage ?? template.bossAttackDamage,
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
  disciplinaValue: number,
  userHasActivityYesterday: boolean,
  hasSupremeHunter: boolean,
  todayISO: string,
  maxPlayerHp = 290,
  lastActiveDateISO?: string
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
  const yesterdayISO = shiftDateISO(todayISO, -1);
  const earliestVisit =
    boss.visitDates && boss.visitDates.length > 0
      ? [...boss.visitDates].sort()[0]
      : todayISO;

  // Player only takes damage if they existed/visited yesterday or earlier AND did no mission/damage yesterday
  const existedBeforeToday = earliestVisit <= yesterdayISO;
  const missedYesterday =
    existedBeforeToday &&
    !userHasActivityYesterday &&
    (boss.damageByDate?.[yesterdayISO] ?? 0) === 0;

  if (!missedYesterday) {
    return { updatedBoss: boss, counterattack: null };
  }

  // Count how many unpunished consecutive days were missed up to yesterday
  const prevCounterDate =
    boss.counterattackDates && boss.counterattackDates.length > 0
      ? [...boss.counterattackDates].sort().slice(-1)[0]
      : undefined;
  const referenceDate =
    lastActiveDateISO && lastActiveDateISO >= earliestVisit
      ? lastActiveDateISO
      : earliestVisit;
  const baseline =
    prevCounterDate && prevCounterDate > referenceDate
      ? prevCounterDate
      : referenceDate;
  const unpunishedMissedDays = Math.max(1, diffDaysISO(baseline, todayISO));

  const perDayDmg = calculateMissedDayPlayerDamage(maxPlayerHp, disciplinaValue);
  const defenseMult = hasSupremeHunter ? 0.5 : 1;
  const effectivePerDay = Math.max(1, Math.round(perDayDmg * defenseMult));
  const playerHpLost =
    unpunishedMissedDays >= 3
      ? Math.max(maxPlayerHp, effectivePerDay * unpunishedMissedDays)
      : Math.min(maxPlayerHp, effectivePerDay * unpunishedMissedDays);

  const nextCounterattackDates = [...(boss.counterattackDates ?? []), todayISO];
  const updatedBoss: WeeklyBossState = {
    ...boss,
    counterattackDates: nextCounterattackDates,
  };

  const totalMissed = Math.max(unpunishedMissedDays, evalNow.consecutiveMissedDays);
  const lostByThreeDays = totalMissed >= 3;

  return {
    updatedBoss,
    counterattack: {
      date: todayISO,
      missedDays: totalMissed,
      bossName: boss.bossName,
      bossEmoji: boss.bossEmoji,
      xpLost: 0,
      coinsLost: 0,
      playerHpLost,
      formulaDetail: `Dias sem missão: ${totalMissed} (3 dias sem missão = derrota) · -${playerHpLost} HP`,
      bossHealedHp: 0,
      protectedBySupremeHunter: hasSupremeHunter,
      message: lostByThreeDays
        ? `${boss.bossEmoji} Você ficou ${totalMissed} dias sem fazer missões e foi derrotado! Use um Segundo Fôlego na Loja para voltar à batalha.`
        : `${boss.bossEmoji} Você falhou ontem (${totalMissed}/3 dias) e levou -${playerHpLost} HP! Faça suas missões hoje para não perder.`,
      isNearEscape: totalMissed >= 2,
    },
  };
}

export function applyBossDamageEvent(
  boss: WeeklyBossState,
  event: WeeklyBossDamageEvent
): WeeklyBossState {
  if (boss.status === 'defeated') return boss;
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

export function getSundayCountdownInfo(weekEndISO: string): {
  label: string;
  isUrgentUnder24h: boolean;
  diffMs: number;
} {
  const now = new Date();
  const end = new Date(`${weekEndISO}T23:59:59`);
  const diffMs = Math.max(0, end.getTime() - now.getTime());
  const isUrgentUnder24h = diffMs < 86400000;

  if (!isUrgentUnder24h) {
    const days = Math.floor(diffMs / 86400000);
    return {
      label: days === 1 ? 'Falta 1 dia' : `Faltam ${days} dias`,
      isUrgentUnder24h: false,
      diffMs,
    };
  }

  const hours = Math.floor(diffMs / 3600000);
  const mins = Math.floor((diffMs % 3600000) / 60000);
  const secs = Math.floor((diffMs % 60000) / 1000);
  return {
    label: `Faltam ${String(hours).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`,
    isUrgentUnder24h: true,
    diffMs,
  };
}

export function getTimeRemainingToSundayLabel(weekEndISO: string): string {
  return getSundayCountdownInfo(weekEndISO).label;
}

export function buildVictoryOutcome(
  boss: WeeklyBossState,
  defeatedInDays: number,
  currentStageIndex = 0
): BossOutcomeModalData {
  const template =
    BOSS_ROSTER.find((b) => b.id === boss.bossId) ??
    getBossTemplateForStage(currentStageIndex);
  const nextTemplate = getBossTemplateForStage(currentStageIndex + 1);
  return {
    type: 'victory',
    weekStartISO: boss.weekStartISO,
    bossName: boss.bossName,
    bossEmoji: boss.bossEmoji,
    defeatedInDays: Math.max(1, defeatedInDays),
    xpDelta: template.xpReward,
    coinsDelta: template.coinsReward,
    titleUnlocked: template.victoryTitleName ?? BOSS_VICTORY_REWARDS.TITLE_NAME,
    nextBossLabel: `Semana ${nextTemplate.weekNumber} - ${nextTemplate.name} (HP ${nextTemplate.baseHp}) · Começa Segunda 00:00`,
  };
}

export function buildDefeatOutcome(
  boss: WeeklyBossState,
  evalResult: EvaluatedBoss,
  nextStageIndex?: number
): BossOutcomeModalData {
  const nextTemplate =
    typeof nextStageIndex === 'number'
      ? getBossTemplateForStage(nextStageIndex)
      : undefined;
  return {
    type: 'defeat',
    weekStartISO: boss.weekStartISO,
    bossName: boss.bossName,
    bossEmoji: boss.bossEmoji,
    damagePct: evalResult.defeatedPct,
    remainingHp: evalResult.remainingHp,
    defeatedEnemiesCount: Math.max(
      0,
      Math.min(CAMPAIGN_TOTAL_ENEMIES, boss.campaignDefeatedCount ?? 0)
    ),
    xpDelta: 0,
    coinsDelta: -BOSS_DEFEAT_PENALTY.COINS_LOSS,
    coinsLost: BOSS_DEFEAT_PENALTY.COINS_LOSS,
    hpLost: BOSS_DEFEAT_PENALTY.HP_LOSS,
    streakReset: true,
    escapeBanner:
      'Você não matou o Boss a tempo! Ele escapou. -100 HP / -200 moedas',
    nextBossLabel: nextTemplate
      ? `Semana ${nextTemplate.weekNumber} - ${nextTemplate.name} (0/50)`
      : undefined,
  };
}
