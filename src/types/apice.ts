export type NavTab =
  | 'home'
  | 'routine'
  | 'finance'
  | 'goals'
  | 'performance'
  | 'diet'
  | 'profile';

export type CharacterClass =
  | 'Atleta'
  | 'Empreendedor'
  | 'Estudioso'
  | 'Disciplinado';

export type AttributeKey =
  | 'Disciplina'
  | 'Saúde'
  | 'Força'
  | 'Conhecimento'
  | 'Finanças'
  | 'Produtividade';

export type RoutineMode = 'trabalho' | 'folga' | 'personalizada';

export type RecurrenceType = 'diaria' | 'trabalho' | 'folga' | 'unica';

export interface TaskItem {
  id: string;
  title: string;
  time: string; // HH:mm
  category: AttributeKey;
  xp: number;
  recurrence: RecurrenceType;
  routineId: string; // 'default' or custom routine id
  completedDates: string[]; // YYYY-MM-DD
  createdAt: string;
  isClassPreset?: boolean;
  presetClass?: CharacterClass;
  conquistaId?: number;
  isAutoRoutineMaster?: boolean;
}

export interface CustomRoutine {
  id: string;
  name: string;
  description: string;
}

export type TransactionType =
  | 'receita'
  | 'despesa'
  | 'transferencia'
  | 'investimento'
  | 'reserva'
  | 'retirada_meta';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  category: string;
  description: string;
  cardId?: string;
  goalId?: string;
  installmentsTotal?: number;
  installmentCurrent?: number;
  isDemo?: boolean;
}

export interface CreditCard {
  id: string;
  name: string;
  brand: 'Nubank' | 'C6 Bank' | 'Inter' | 'Itaú' | 'Outro';
  limit: number;
  closingDay: number;
  dueDay: number;
  manualUsedAmount: number;
}

export interface Investment {
  id: string;
  name: string;
  institution: string;
  type: 'CDB' | 'Tesouro Direto' | 'FII' | 'Ações' | 'Cripto' | 'Outro';
  amount: number;
  annualRatePct: number;
  date: string; // YYYY-MM-DD
}

export interface FinancialGoal {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string; // YYYY-MM-DD
  createdAt: string;
  isPrimary?: boolean;
}

export type WorkoutType =
  | 'Boxe'
  | 'Musculação'
  | 'Corrida'
  | 'Corda'
  | 'Caminhada'
  | 'Mobilidade'
  | 'Jiu Jitsu'
  | 'Outro';

export type WorkoutIntensity = 'Leve' | 'Moderada' | 'Alta' | 'Máxima';

export type WorkoutRecordCategory =
  | 'Musculação'
  | 'Corrida'
  | 'Luta'
  | 'Cardio'
  | 'Outros';

export type RecordUnit = 'kg' | 'km' | 'min' | 'km/h' | 'rounds' | 'repetições';

export type RecordComparisonMode = 'max' | 'min';

export interface WorkoutExerciseEntry {
  name: string;
  weightKg: number;
  sets: number;
  reps: number;
  isNewRecord?: boolean;
}

export interface Workout {
  id: string;
  type: WorkoutType;
  date: string; // YYYY-MM-DD
  durationMinutes: number;
  intensity: WorkoutIntensity;
  notes: string;
  xpEarned: number;
  calories?: number;
  recordCategory?: WorkoutRecordCategory;
  activityName?: string;
  metricValue?: number;
  metricUnit?: RecordUnit;
  distanceKm?: number;
  isRecordWorkout?: boolean;
  recordId?: string;
  mode?: 'rapido' | 'detalhado';
  exercises?: WorkoutExerciseEntry[];
  coinsEarned?: number;
  bossDamage?: number;
  paceLabel?: string;
  fightType?: string;
  roundDurationMin?: number;
  roundsCount?: number;
}

export interface PersonalRecord {
  id: string;
  exercise: string;
  value: string;
  date: string;
  notes?: string;
  category?: WorkoutRecordCategory;
  unit?: RecordUnit;
  numericValue?: number;
  comparisonMode?: RecordComparisonMode;
  workoutId?: string;
}

export type BossId =
  | 'preguica'
  | 'distracao'
  | 'procrastinacao'
  | 'caos_financeiro'
  | 'caos_final'
  | 'ansiedade';

export interface WeeklyBossDamageEvent {
  sourceKey: string;
  date: string; // YYYY-MM-DD
  amount: number;
  label: string;
}

export type RpgTargetId = 'boss' | 'minion1' | 'minion2' | 'minion3';

export type AtletaSkillId =
  | 'soco_relampago'
  | 'sprint'
  | 'joelhada_voadora'
  | 'martelo_duplo';

export type RpgBattleItemId =
  | 'bandagem'
  | 'bebida-esportiva'
  | 'marmita-fitness'
  | 'segundo-folego';

export interface RpgCampaignEnemyDef {
  index: number; // 0..49
  typeIndex: number; // 0..9
  name: string;
  maxHp: number;
}

export interface RpgCampaignEnemyView {
  index: number; // 0..49
  typeIndex: number; // 0..9
  name: string;
  hp: number;
  maxHp: number;
  level?: number;
  attackDamage?: number;
  speed?: number;
}

export interface RpgEnemyTurnHit {
  targetId: RpgTargetId;
  targetName: string;
  damage: number;
}

export interface RpgAttackBreakdown {
  id: string;
  damage: number;
  swordDamage: number;
  attrName: AttributeKey;
  attrValue: number;
  productivityPct: number;
  classMultiplier: number;
  shieldMultiplier: number;
  immune?: boolean;
  isCrit?: boolean;
  atkPotionUsed?: boolean;
  playerFirst?: boolean;
  revivedBySegundoFolego?: boolean;
  revivedDuringEnemyFirst?: boolean;
  enemyFirstHits?: RpgEnemyTurnHit[];
  enemyTurnHits?: RpgEnemyTurnHit[];
  classSkillName?: string;
  skillId?: AtletaSkillId;
  skillPower?: number;
  almaHealAmount?: number;
  missionTitle: string;
  targetId?: RpgTargetId;
  targetName?: string;
  timestamp: number;
}

export interface BossHitAnimationData {
  id: string;
  amount: number;
  isCrit: boolean;
  isImmune?: boolean;
  classSkillName?: string;
  skillId?: AtletaSkillId;
  skillPower?: number;
  label: string;
  timestamp: number;
}

export interface RecordUnlockPopupData {
  id: string;
  activityName: string;
  valueLabel: string;
  xpBonus: number;
  beatenCount: number;
  extraNames?: string[];
}

export interface AppSettings {
  soundsEnabled: boolean;
  vibrationEnabled: boolean;
  predictionEnabled: boolean;
  bossSoundsEnabled: boolean;
  victorySoundsEnabled: boolean;
  damageSoundsEnabled: boolean;
  bossAnimationsEnabled: boolean;
  bossAngryNotifsEnabled: boolean;
}

export interface BossCounterattackEvent {
  date: string;
  missedDays: number;
  bossName: string;
  bossEmoji: string;
  xpLost: number;
  coinsLost: number;
  playerHpLost?: number;
  formulaDetail?: string;
  bossHealedHp: number;
  protectedBySupremeHunter: boolean;
  message: string;
  isNearEscape?: boolean;
}

export interface WeeklyBossState {
  weekStartISO: string; // Monday YYYY-MM-DD
  weekEndISO: string; // Sunday YYYY-MM-DD
  bossId: BossId;
  bossName: string;
  bossEmoji: string;
  weekNumber?: number; // 1, 2, 3, 4, 7
  mainClass?: CharacterClass | 'Todas';
  mainAttribute?: AttributeKey | 'Todos';
  bossAttackDamage?: number;
  rpgVersion?: number;
  baseHp: number;
  hpPenalty: number;
  healedHp?: number;
  maxHp: number;
  minion1Hp?: number;
  minion1MaxHp?: number;
  minion2Hp?: number;
  minion2MaxHp?: number;
  campaignDefeatedCount?: number; // 0..50 campaign enemies defeated before Final Boss
  campaignWaveIndex?: number; // current 3-minion battle wave index (only advances when all minions in wave die)
  currentWaveEnemies?: RpgCampaignEnemyView[]; // active 3-minion battle slots
  currentEnemyHp?: number; // HP of front active enemy (index = campaignDefeatedCount)
  enemyLevel?: number; // current wave enemy level (matches player's active class level 1..99)
  waveStarter?: 'player' | 'enemies'; // decided by Produtividade vs enemy speed
  waveTurnPhase?: 'player' | 'enemies';
  waveOpeningPending?: boolean; // true when enemies won speed check and haven't taken opening turn yet
  marmitaUsedInBattle?: boolean;
  segundoFolegoUsedInBattle?: boolean;
  status: 'active' | 'defeated';
  defeatedAtDate?: string;
  defeatedInDays?: number;
  damageByDate: Record<string, number>;
  visitDates: string[];
  counterattackDates?: string[];
  events: WeeklyBossDamageEvent[];
}

export interface BossOutcomeModalData {
  type: 'victory' | 'defeat';
  weekStartISO: string;
  bossName: string;
  bossEmoji: string;
  defeatedInDays?: number;
  damagePct?: number;
  remainingHp?: number;
  defeatedEnemiesCount?: number;
  xpDelta: number;
  coinsDelta: number;
  coinsLost?: number;
  hpLost?: number;
  streakReset?: boolean;
  escapeBanner?: string;
  titleUnlocked?: string;
  nextBossLabel?: string;
}

export interface UnlockedTitlePopupData {
  id: string;
  name: string;
  color: string;
  description: string;
}

export interface ProgressPhoto {
  id: string;
  date: string;
  caption: string;
  dataUrl?: string;
  hasPhoto?: boolean;
}

export interface XpEvent {
  id: string;
  sourceKey: string; // Unique guard against repeated check/uncheck farming
  label: string;
  category: AttributeKey;
  xp: number;
  date: string; // YYYY-MM-DD
  timestamp: string;
  characterClass?: CharacterClass;
  classes?: CharacterClass[];
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  currentProgress: number;
  unit: string;
  xpBonus: number;
  joined: boolean;
  completed: boolean;
  category: AttributeKey;
}

export interface AchievementTierStatus {
  nivel: 1 | 2 | 3;
  meta: string;
  xp: number;
  targetValue: number;
  unlocked: boolean;
}

export interface Achievement {
  id: string;
  achievementNumber?: number;
  icon?: string;
  title: string;
  description: string;
  category: AttributeKey;
  unlocked: boolean;
  currentTier?: number;
  maxTier?: number;
  tiers?: AchievementTierStatus[];
  manualStep?: number;
  manualCount?: number;
  currentValue: number;
  targetValue: number;
  progressPct: number;
  progressLabel: string;
  xpBonus: number;
}

export interface UserProfile {
  id: string;
  name: string;
  avatarUrl: string;
  characterClass: CharacterClass;
  monthlyBudget: number;
  autoReservePct: number;
  dailyGoalFocus: string;
  privacyBlurPhotos: boolean;
  routineMode: RoutineMode;
  activeCustomRoutineId: string;
  weightKg?: number;
  heightCm?: number;
  age?: number;
  createdAt: string;
}

export interface ClassProgressSummary {
  missionsCompleted: number;
  unlockedAchievementIds: string[];
  missionCompletedDates?: Record<string, string[]>;
}

export interface EquippedCosmetics {
  frame?: string;
  title?: string;
  badge?: string;
  theme?: string;
  hasCrown?: boolean;
  isGoldenProfile?: boolean;
  skinFrameId?: string;
  auraId?: string;
  avatarThemeId?: string;
}

export interface ApiceUserData {
  profile: UserProfile;
  totalXp: number;
  tasks: TaskItem[];
  customRoutines: CustomRoutine[];
  categories: string[];
  transactions: Transaction[];
  cards: CreditCard[];
  investments: Investment[];
  goals: FinancialGoal[];
  workouts: Workout[];
  personalRecords: PersonalRecord[];
  progressPhotos: ProgressPhoto[];
  xpHistory: XpEvent[];
  consistencyLog: Record<string, number>; // YYYY-MM-DD -> XP earned that day
  challenges: Challenge[];
  hasDemoData: boolean;
  classProgress?: Partial<Record<CharacterClass, ClassProgressSummary>>;
  phantomReserveCleanedV2?: boolean;
  carroPhantomCleanedV3?: boolean;
  coins?: number;
  unlockedCosmetics?: string[];
  equippedCosmetics?: EquippedCosmetics;
  highestLevelReached?: number;
  claimedStreakRewards?: number[];
  completedAllMissionsDays?: string[];
  claimedAllMissionsBonusDays?: string[];
  xpBalancedV4?: boolean;
  xpBalancedV5?: boolean;
  xpBalancedV6?: boolean;
  xpBalancedV7?: boolean;
  diet?: DietData;
  achievementProgress?: Record<string, number>;
  weeklyBoss?: WeeklyBossState;
  nextBossHpPenalty?: number;
  pendingBossOutcome?: BossOutcomeModalData | null;
  defeatedBossIds?: BossId[];
  bossDefeatedDates?: string[];
  unlockedTitleIds?: string[];
  equippedTitleId?: string;
  pendingTitleUnlock?: UnlockedTitlePopupData | null;
  pendingBossCounterattack?: BossCounterattackEvent | null;
  rpgBossStage?: number;
  rpgPlayerHp?: number;
  swordDamage?: number;
  lastClassChangeWeekISO?: string;
  lastRpgAttack?: RpgAttackBreakdown | null;
  guildClasses?: CharacterClass[];
  usedAttackMissionIdsByDate?: Record<string, string[]>;
  rpgActionQueue?: {
    taskId: string;
    date: string;
    category: AttributeKey;
    title: string;
    characterClass?: CharacterClass;
  }[];
  rpgActionsMigrated?: boolean;
  rpgPp?: number;
  rpgPpDate?: string;
  ppGrantedMissionIdsByDate?: Record<string, string[]>;
  rpgTestZeroedOnceV1?: boolean;
  classXp?: Partial<Record<CharacterClass, number>>;
  rpgInventory?: {
    bandagens: number;
    bebidasEsportivas: number;
    marmitasFitness: number;
    segundosFolegos: number;
  };
  ownedGloves?: string[];
  equippedGloveId?: string | null;
  rpgAtkBuffActive?: boolean;
  streakResetDate?: string;
  lastBossEscapeMessage?: string | null;
}

export type DietGoalType = 'perder_peso' | 'ganhar_massa' | 'manter_definir';

export type MealType = 'cafe' | 'almoco' | 'lanche' | 'jantar';

export interface DietMealEntry {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  mealType: MealType;
  description: string;
  photoDataUrl?: string;
  hasPhoto?: boolean;
  isHealthy: boolean;
  followedPlan: boolean;
  xpEarned: number;
  coinsEarned: number;
}

export interface DietWeightEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
}

export interface DietData {
  goal: DietGoalType | null;
  waterGoalMl: number;
  waterLog: Record<string, number>;
  targetWeightDeltaKg?: number;
  meals: DietMealEntry[];
  weightLogs: DietWeightEntry[];
  noSugarDates: string[];
  claimedDietRewards: string[];
}

export interface ApiceStorageRoot {
  version: number;
  activeUserId: string;
  users: Record<string, ApiceUserData>;
}
