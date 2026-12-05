import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ACTIVE_CLASSES,
  buildDemoOverlayData,
  createBlankUser,
  DEFAULT_CATEGORIES,
  getClassMissions,
  getTaskOriginClass,
  isRoutineMasterTask,
} from '../data/presets';
import {
  Achievement,
  ApiceStorageRoot,
  ApiceUserData,
  AtletaSkillId,
  AttributeKey,
  BossHitAnimationData,
  CharacterClass,
  ClassProgressSummary,
  CreditCard,
  CustomRoutine,
  DietGoalType,
  DietMealEntry,
  DietWeightEntry,
  FinancialGoal,
  Investment,
  MealType,
  PersonalRecord,
  RecordComparisonMode,
  RecordUnlockPopupData,
  RecordUnit,
  RpgAttackBreakdown,
  RpgBattleItemId,
  RpgEnemyTurnHit,
  RpgTargetId,
  TaskItem,
  Transaction,
  UserProfile,
  WeeklyBossState,
  Workout,
  WorkoutExerciseEntry,
  WorkoutIntensity,
  WorkoutRecordCategory,
  XpEvent,
} from '../types/apice';
import { createDefaultDietData, DIET_PLANS } from '../data/dietPlans';
import {
  clearIndexedDBVault,
  deduplicateUserData,
  mirrorStoreToIndexedDB,
  recoverStoreFromIndexedDB,
} from '../utils/offlineSync';
import {
  calculateWorkoutCalories,
  computeAttributes,
  computeStreak,
  evaluateAchievementsForClass,
  evaluateAllClassProgress,
  getClassLevelInfo,
  getLevelInfo,
  getTodayISO,
  MASTER_ACHIEVEMENT_ID,
} from '../utils/rpg';
import {
  BOSS_DAMAGE,
  BOSS_DEFEAT_PENALTY,
  BOSS_ROSTER,
  BOSS_VICTORY_REWARDS,
  CAMPAIGN_TOTAL_ENEMIES,
  MAX_RPG_PP,
  PP_PER_ATLETA_MISSION,
  applyCampaignAttackDamage,
  buildDefeatOutcome,
  buildVictoryOutcome,
  buildWaveEnemies,
  calculateEnemyAttackDamageOnPlayer,
  calculateRpgMissionDamage,
  createWeeklyBoss,
  evaluateWeeklyBoss,
  getAtletaSkillById,
  getBossAttackDamageForLevel,
  getBossMaxHpForLevel,
  getBossSpeedForLevel,
  getBossTemplateForStage,
  getClassStandardAttackName,
  getGuildClassesForUser,
  getMinionDamageForLevel,
  getMinionSpeedForLevel,
  getPlayerMaxHp,
  getVisibleQueueEnemies,
  getWeekWindow,
  hasCompleteGuildClasses,
  resolveBossCounterattackForToday,
  resolveWaveTurnStarter,
  revokeBossDamageEvent,
  shiftDateISO,
} from '../utils/bossEngine';
import {
  formatRecordMetricValue,
  getDefaultIntensityForCategory,
  inferRecordCategory,
  isBetterRecordValue,
  mapCategoryToWorkoutType,
  normalizeActivityKey,
} from '../utils/workoutRecords';
import {
  AtletaGloveItem,
  LEVEL_MILESTONE_REWARDS,
  LevelMilestoneReward,
  ShopItem,
  getAtletaGloveById,
} from '../data/shopAndRewards';
import {
  DEFAULT_FREE_SKIN_IDS,
  SkinItem,
  TITLE_CATALOG,
  detectNewTitleUnlocks,
  getUserUnlockedTitleIds,
  hasSupremeHunterDefense,
} from '../data/titlesAndSkins';
import { LevelUpCelebration } from '../components/common/LevelUpModal';
import { ClassLevelUpCelebration } from '../components/common/ClassLevelUpModal';
import {
  compressImageToMax300KB,
  deletePhotoBlob,
  savePhotoBlob,
} from '../utils/photoVault';
import { playBossAttackHit } from '../utils/feedbackEffects';

const STORAGE_KEY = 'apice_platform_store_v1';
const CLASS_STORAGE_KEY = 'apice_selected_class_v1';
const FRESH_RESET_FLAG_KEY = 'apice_rpg_fresh_reset_v8';

function wipeLegacyProgressIfNeeded(): boolean {
  try {
    if (localStorage.getItem(FRESH_RESET_FLAG_KEY) === 'done') {
      return false;
    }
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('apice_') && k !== 'apice_app_settings_v1') {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      localStorage.removeItem(k);
    }
    void clearIndexedDBVault();
    localStorage.setItem(FRESH_RESET_FLAG_KEY, 'done');
    return true;
  } catch {
    return false;
  }
}

function getCurrentTimeHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function normalizeCharacterClass(rawClass: string | undefined): CharacterClass {
  if (rawClass && (ACTIVE_CLASSES as string[]).includes(rawClass)) {
    return rawClass as CharacterClass;
  }
  return 'Empreendedor';
}

function isPresetOrLegacyTask(task: TaskItem): boolean {
  return (
    task.isClassPreset === true ||
    task.id.startsWith('cls-') ||
    task.id.startsWith('starter-') ||
    task.id.startsWith('demo-t')
  );
}

function inferActionClass(action: {
  taskId: string;
  category: AttributeKey;
  characterClass?: CharacterClass;
}): CharacterClass {
  if (
    action.characterClass &&
    (ACTIVE_CLASSES as string[]).includes(action.characterClass)
  ) {
    return action.characterClass;
  }
  const idLower = (action.taskId || '').toLowerCase();
  if (idLower.includes('atleta')) return 'Atleta';
  if (idLower.includes('empreendedor')) return 'Empreendedor';
  if (idLower.includes('estudioso')) return 'Estudioso';
  if (idLower.includes('disciplinado')) return 'Disciplinado';
  if (action.category === 'Força') return 'Atleta';
  if (action.category === 'Finanças') return 'Empreendedor';
  if (action.category === 'Conhecimento') return 'Estudioso';
  return 'Disciplinado';
}


function extractMissionDatesForClass(
  tasks: TaskItem[],
  characterClass: CharacterClass,
  existingMap: Record<string, string[]> = {}
): Record<string, string[]> {
  const prefix = `cls-${characterClass.toLowerCase()}-`;
  const result: Record<string, string[]> = { ...existingMap };
  for (const t of tasks) {
    if (t.id.startsWith(prefix)) {
      result[t.id] = [...t.completedDates];
    }
  }
  return result;
}

function buildUpdatedClassProgress(
  user: ApiceUserData,
  targetClass: CharacterClass = user.profile.characterClass
): Partial<Record<CharacterClass, ClassProgressSummary>> {
  const prev = user.classProgress ?? {};
  const next: Partial<Record<CharacterClass, ClassProgressSummary>> = {};

  for (const cls of ACTIVE_CLASSES) {
    const prevEntry = prev[cls];
    const prefix = `task:cls-${cls.toLowerCase()}-`;
    const historyMissions = user.xpHistory.filter((ev) =>
      ev.sourceKey.startsWith(prefix)
    ).length;

    const evaluated = evaluateAchievementsForClass(user, cls);
    const unlockedSet = new Set<string>(prevEntry?.unlockedAchievementIds ?? []);
    for (const ach of evaluated) {
      if (ach.unlocked) unlockedSet.add(ach.id);
      for (const tier of ach.tiers ?? []) {
        if (tier.unlocked) {
          unlockedSet.add(`${ach.id}:n${tier.nivel}`);
        }
      }
    }

    const savedDates =
      cls === targetClass
        ? extractMissionDatesForClass(
            user.tasks,
            cls,
            prevEntry?.missionCompletedDates ?? {}
          )
        : prevEntry?.missionCompletedDates ?? {};

    const datesCompletedCount = Object.values(savedDates).reduce(
      (sum, arr) => sum + arr.length,
      0
    );

    next[cls] = {
      missionsCompleted: Math.max(
        prevEntry?.missionsCompleted ?? 0,
        historyMissions,
        datesCompletedCount
      ),
      unlockedAchievementIds: Array.from(unlockedSet),
      missionCompletedDates: savedDates,
    };
  }

  return next;
}

function replaceClassPresetTasks(
  tasks: TaskItem[],
  characterClass: CharacterClass,
  savedMissionDates: Record<string, string[]> = {}
): TaskItem[] {
  const customTasks = tasks.filter((t) => !isPresetOrLegacyTask(t));
  const classMissions = getClassMissions(characterClass, tasks, savedMissionDates);
  return [...classMissions, ...customTasks];
}

function isTxLinkedToGoal(tx: Transaction, goal: FinancialGoal): boolean {
  if (tx.goalId && tx.goalId === goal.id) return true;
  if (
    tx.type === 'reserva' &&
    tx.id.startsWith('goal-dep-') &&
    tx.description === `Aporte na meta: ${goal.name}`
  ) {
    return true;
  }
  return false;
}

/**
 * Garante na inicialização que Finanças e Sonhos/Metas estejam 100% sincronizados
 * tendo goals[].currentAmount como única fonte da verdade.
 */
function reconcileFinancesAndGoals(user: ApiceUserData): ApiceUserData {
  let nextUser = user;

  // Limpeza automática única V2: remove reservas fantasmas antigas soltas sem meta
  if (!nextUser.phantomReserveCleanedV2) {
    const cleanedTransactions = nextUser.transactions.filter((tx) => {
      if (tx.type !== 'reserva') return true;
      return Boolean(nextUser.hasDemoData && tx.isDemo);
    });
    nextUser = {
      ...nextUser,
      transactions: cleanedTransactions,
      phantomReserveCleanedV2: true,
    };
  }

  // Limpeza forçada única V3: zera R$ 250 (ou valor preso sem movimentação real) na meta "Carro"
  if (!nextUser.carroPhantomCleanedV3) {
    if (!nextUser.hasDemoData) {
      const nextGoals = nextUser.goals.map((g) => {
        if (g.name.trim().toLowerCase() === 'carro' && g.currentAmount > 0) {
          const hasRealTx = nextUser.transactions.some(
            (tx) =>
              tx.type === 'reserva' &&
              (tx.goalId === g.id || tx.description.includes(g.name))
          );
          if (!hasRealTx) {
            return { ...g, currentAmount: 0 };
          }
        }
        return g;
      });
      nextUser = {
        ...nextUser,
        goals: nextGoals,
        carroPhantomCleanedV3: true,
      };
    } else {
      nextUser = {
        ...nextUser,
        carroPhantomCleanedV3: true,
      };
    }
  }

  return nextUser;
}

function ensureWeeklyBossForUser(
  user: ApiceUserData,
  todayISO: string = getTodayISO()
): ApiceUserData {
  const { weekStartISO } = getWeekWindow(todayISO);
  let nextUser = user;
  const stageIndex = Math.max(0, nextUser.rpgBossStage ?? 0);
  const attrs = computeAttributes(nextUser, nextUser.profile.characterClass);
  const activeClassLevel = getClassLevelInfo(
    nextUser.classXp?.[nextUser.profile.characterClass] ?? 0
  ).level;
  const maxPlayerHp = getPlayerMaxHp(activeClassLevel, attrs.Saúde);
  const currentPlayerHp =
    typeof nextUser.rpgPlayerHp === 'number'
      ? Math.min(maxPlayerHp, Math.max(0, nextUser.rpgPlayerHp))
      : maxPlayerHp;

  const normalizedPp =
    nextUser.rpgPpDate === todayISO
      ? Math.max(0, Math.min(MAX_RPG_PP, nextUser.rpgPp ?? 0))
      : 0;

  const rawInv = (nextUser.rpgInventory ?? {}) as Partial<{
    bandagens: number;
    bebidasEsportivas: number;
    marmitasFitness: number;
    segundosFolegos: number;
    hpPotions: number;
    revives: number;
  }>;

  nextUser = {
    ...nextUser,
    swordDamage: nextUser.swordDamage ?? 25,
    rpgBossStage: stageIndex,
    rpgPlayerHp: currentPlayerHp,
    rpgPp: normalizedPp,
    rpgPpDate: todayISO,
    rpgActionsMigrated: true,
    rpgActionQueue: [],
    guildClasses: getGuildClassesForUser(nextUser),
    rpgInventory: {
      bandagens: rawInv.bandagens ?? 0,
      bebidasEsportivas: rawInv.bebidasEsportivas ?? rawInv.hpPotions ?? 0,
      marmitasFitness: rawInv.marmitasFitness ?? 0,
      segundosFolegos: rawInv.segundosFolegos ?? rawInv.revives ?? 0,
    },
    ownedGloves: Array.isArray(nextUser.ownedGloves) ? nextUser.ownedGloves : [],
    equippedGloveId: nextUser.equippedGloveId ?? null,
    rpgAtkBuffActive: Boolean(nextUser.rpgAtkBuffActive),
  };

  let boss = nextUser.weeklyBoss;

  if (!boss || (boss.rpgVersion ?? 0) < 4) {
    boss = createWeeklyBoss(
      todayISO,
      0,
      stageIndex,
      activeClassLevel,
      attrs.Produtividade
    );
    return {
      ...nextUser,
      weeklyBoss: boss,
      nextBossHpPenalty: 0,
    };
  }

  // Ensure wave state is populated & scaled on existing active campaign bosses
  if (
    boss.status === 'active' &&
    (boss.campaignDefeatedCount ?? 0) < CAMPAIGN_TOTAL_ENEMIES &&
    (!Array.isArray(boss.currentWaveEnemies) ||
      boss.currentWaveEnemies.length === 0 ||
      boss.currentWaveEnemies.every((e) => e.hp <= 0))
  ) {
    const defCount = Math.max(0, boss.campaignDefeatedCount ?? 0);
    const waveStart = Math.floor(defCount / 3) * 3;
    const seededWave = buildWaveEnemies(boss.bossId, waveStart, activeClassLevel).map((e) => {
      if (e.index < defCount) return { ...e, hp: 0 };
      if (e.index === defCount) {
        return {
          ...e,
          hp: Math.max(1, Math.min(e.maxHp, boss?.currentEnemyHp ?? e.maxHp)),
        };
      }
      return e;
    });
    const starter =
      boss.waveStarter ?? resolveWaveTurnStarter(attrs.Produtividade, activeClassLevel);
    boss = {
      ...boss,
      enemyLevel: activeClassLevel,
      campaignWaveIndex: boss.campaignWaveIndex ?? Math.floor(defCount / 3),
      currentWaveEnemies: seededWave,
      waveStarter: starter,
      waveTurnPhase: boss.waveTurnPhase ?? starter,
      waveOpeningPending:
        boss.waveOpeningPending !== undefined
          ? boss.waveOpeningPending
          : starter === 'enemies',
    };
  } else if (boss.status === 'active' && boss.enemyLevel !== activeClassLevel) {
    // Keep minion & boss level always synced to player's active class level
    const prevWave = boss.currentWaveEnemies ?? [];
    const targetWave = buildWaveEnemies(
      boss.bossId,
      Math.floor((boss.campaignDefeatedCount ?? 0) / 3) * 3,
      activeClassLevel
    );
    const rescaledWave = prevWave.map((e, idx) => {
      const ref = targetWave[idx];
      if (!ref) return { ...e, level: activeClassLevel };
      if (e.hp <= 0) return { ...ref, index: e.index, typeIndex: e.typeIndex, name: e.name, hp: 0 };
      const ratio = e.maxHp > 0 ? e.hp / e.maxHp : 1;
      return {
        ...ref,
        index: e.index,
        typeIndex: e.typeIndex,
        name: e.name,
        hp: Math.max(1, Math.min(ref.maxHp, Math.round(ref.maxHp * ratio))),
      };
    });
    const isBossPhase = (boss.campaignDefeatedCount ?? 0) >= CAMPAIGN_TOTAL_ENEMIES;
    const syncedBossHp = isBossPhase ? getBossMaxHpForLevel(activeClassLevel) : boss.maxHp;
    boss = {
      ...boss,
      enemyLevel: activeClassLevel,
      bossAttackDamage: getBossAttackDamageForLevel(activeClassLevel),
      baseHp: isBossPhase ? syncedBossHp : boss.baseHp,
      maxHp: syncedBossHp,
      currentWaveEnemies: rescaledWave.length > 0 ? rescaledWave : boss.currentWaveEnemies,
    };
  }

  // Week rolled over (Monday 00:00+) -> settle previous boss and enter next Boss immediately
  if (boss.weekStartISO < weekStartISO) {
    let outcome = nextUser.pendingBossOutcome ?? null;
    let nextStage = stageIndex;
    let nextPlayerHp = currentPlayerHp;
    let nextCoins = nextUser.coins ?? 0;
    let nextStreakResetDate = nextUser.streakResetDate;
    let escapeMessage = nextUser.lastBossEscapeMessage ?? null;

    if (boss.status === 'active') {
      const prevEval = evaluateWeeklyBoss(boss, boss.weekEndISO);
      nextStage = stageIndex + 1;
      nextPlayerHp = Math.max(0, currentPlayerHp - BOSS_DEFEAT_PENALTY.HP_LOSS);
      nextCoins = Math.max(0, nextCoins - BOSS_DEFEAT_PENALTY.COINS_LOSS);
      nextStreakResetDate = shiftDateISO(weekStartISO, -1);
      escapeMessage =
        'Você não matou o Boss a tempo! Ele escapou. -100 HP / -200 moedas';
      outcome = buildDefeatOutcome(boss, prevEval, nextStage);
    } else {
      escapeMessage = null;
    }

    const newBoss = createWeeklyBoss(
      todayISO,
      0,
      nextStage,
      activeClassLevel,
      attrs.Produtividade
    );
    return {
      ...nextUser,
      rpgBossStage: nextStage,
      rpgPlayerHp: nextPlayerHp,
      coins: nextCoins,
      streakResetDate: nextStreakResetDate,
      lastBossEscapeMessage: escapeMessage,
      weeklyBoss: newBoss,
      nextBossHpPenalty: 0,
      pendingBossOutcome: outcome,
    };
  }

  // Same week: record today's visit
  const visits = boss.visitDates ?? [];
  if (!visits.includes(todayISO) && todayISO >= boss.weekStartISO && todayISO <= boss.weekEndISO) {
    boss = {
      ...boss,
      visitDates: [...visits, todayISO].sort(),
    };
  }

  // Check victory transition (must defeat all 50 campaign enemies + Boss)
  if (boss.status === 'active') {
    const evalNow = evaluateWeeklyBoss(boss, todayISO);
    const defeatedAllCampaign =
      (boss.campaignDefeatedCount ?? 0) >= CAMPAIGN_TOTAL_ENEMIES;
    if (defeatedAllCampaign && evalNow.remainingHp <= 0) {
      const defeatedInDays = Math.max(1, evalNow.attackedDaysCount);
      const template =
        BOSS_ROSTER.find((b) => b.id === boss!.bossId) ??
        getBossTemplateForStage(stageIndex);

      boss = {
        ...boss,
        status: 'defeated',
        defeatedAtDate: todayISO,
        defeatedInDays,
      };

      const nextDefeatedBossIds = Array.from(
        new Set([...(nextUser.defeatedBossIds ?? []), boss.bossId])
      );
      const nextBossDefeatedDates = Array.from(
        new Set([...(nextUser.bossDefeatedDates ?? []), todayISO])
      );

      const winKey = `boss-win:${boss.weekStartISO}:${boss.bossId}:${stageIndex}`;
      const alreadyRewarded = nextUser.xpHistory.some(
        (ev) => ev.sourceKey === winKey
      );
      const nextStage = stageIndex + 1;

      if (!alreadyRewarded) {
        nextUser = grantXpAtomic(
          nextUser,
          winKey,
          `Boss derrotado: ${boss.bossName}`,
          'Disciplina',
          template.xpReward,
          todayISO
        );
        const unlockedSet = new Set(nextUser.unlockedCosmetics ?? []);
        unlockedSet.add(BOSS_VICTORY_REWARDS.TITLE_ID);
        const updatedAttrs = computeAttributes(nextUser, nextUser.profile.characterClass);
        const updatedClassLvl = getClassLevelInfo(
          nextUser.classXp?.[nextUser.profile.characterClass] ?? 0
        ).level;
        const healedPlayerMaxHp = getPlayerMaxHp(updatedClassLvl, updatedAttrs.Saúde);
        nextUser = {
          ...nextUser,
          coins: (nextUser.coins ?? 0) + template.coinsReward,
          unlockedCosmetics: Array.from(unlockedSet),
          defeatedBossIds: nextDefeatedBossIds,
          bossDefeatedDates: nextBossDefeatedDates,
          rpgBossStage: nextStage,
          rpgPlayerHp: healedPlayerMaxHp,
          lastBossEscapeMessage: null,
          pendingBossOutcome: buildVictoryOutcome(boss, defeatedInDays, stageIndex),
        };
      } else {
        nextUser = {
          ...nextUser,
          defeatedBossIds: nextDefeatedBossIds,
          bossDefeatedDates: nextBossDefeatedDates,
          rpgBossStage: nextStage,
        };
      }
    } else {
      // Missed yesterday (or 3 days without mission => defeat!)
      const yesterdayISO = shiftDateISO(todayISO, -1);
      const userHasActivityYesterday =
        (nextUser.consistencyLog?.[yesterdayISO] ?? 0) > 0 ||
        nextUser.workouts.some((w) => w.date === yesterdayISO);

      const activeMissionDates = Object.entries(nextUser.consistencyLog ?? {})
        .filter(([, xp]) => xp > 0)
        .map(([d]) => d)
        .sort();
      const lastActiveDateISO =
        activeMissionDates.length > 0
          ? activeMissionDates[activeMissionDates.length - 1]
          : undefined;

      const { updatedBoss, counterattack } = resolveBossCounterattackForToday(
        boss,
        attrs.Disciplina,
        userHasActivityYesterday,
        hasSupremeHunterDefense(nextUser),
        todayISO,
        maxPlayerHp,
        lastActiveDateISO
      );
      boss = updatedBoss;
      if (counterattack) {
        const hpLost = counterattack.playerHpLost ?? 0;
        nextUser = {
          ...nextUser,
          rpgPlayerHp: Math.max(0, currentPlayerHp - hpLost),
          pendingBossCounterattack: counterattack,
        };
      }
    }
  }

  return {
    ...nextUser,
    weeklyBoss: boss,
  };
}

function migrateUserIfNeeded(user: ApiceUserData): ApiceUserData {
  const safeClass = normalizeCharacterClass(user.profile.characterClass);
  const classWasMigrated = user.profile.characterClass !== safeClass;

  let nextUser: ApiceUserData = {
    ...user,
    profile: {
      ...user.profile,
      characterClass: safeClass,
    },
  };

  nextUser = reconcileFinancesAndGoals(nextUser);

  const clsLower = safeClass.toLowerCase();
  const hasAllNewMissions = nextUser.tasks.some(
    (t) => t.id === `cls-${clsLower}-40`
  );
  const hasOldGeneralistaMissions = nextUser.tasks.some((t) =>
    t.id.startsWith('cls-generalista-')
  );

  if (!hasAllNewMissions || hasOldGeneralistaMissions || classWasMigrated) {
    const savedDates =
      nextUser.classProgress?.[safeClass]?.missionCompletedDates ?? {};
    nextUser = {
      ...nextUser,
      tasks: replaceClassPresetTasks(nextUser.tasks, safeClass, savedDates),
    };
  }

  if (!nextUser.xpBalancedV5 || !nextUser.xpBalancedV6 || !nextUser.xpBalancedV7) {
    const needsSwap39And40 = Boolean(nextUser.xpBalancedV6) && !nextUser.xpBalancedV7;
    const oldTask39Dates =
      needsSwap39And40
        ? nextUser.tasks.find((t) => t.id === `cls-${clsLower}-39`)?.completedDates ?? []
        : [];
    const oldTask40Dates =
      needsSwap39And40
        ? nextUser.tasks.find((t) => t.id === `cls-${clsLower}-40`)?.completedDates ?? []
        : [];

    const freshPresets = getClassMissions(safeClass);
    const presetById = new Map(freshPresets.map((p) => [p.id, p]));
    let migratedTasks = nextUser.tasks.map((t) => {
      const preset = presetById.get(t.id);
      if (!preset) return t;
      let nextDates = t.completedDates;
      if (needsSwap39And40) {
        if (t.id === `cls-${clsLower}-39`) nextDates = oldTask40Dates;
        if (t.id === `cls-${clsLower}-40`) nextDates = oldTask39Dates;
      }
      return {
        ...t,
        title: preset.title,
        xp: preset.xp,
        category: preset.category,
        conquistaId: preset.conquistaId,
        isAutoRoutineMaster: preset.isAutoRoutineMaster,
        completedDates: nextDates,
      };
    });

    // Ensure #40 is strictly locked unless all 39 prerequisite missions (1..39) are done on that date
    const today = getTodayISO();
    const prereqTasks = migratedTasks.filter(
      (t) => t.id.startsWith(`cls-${clsLower}-`) && !isRoutineMasterTask(t)
    );
    const masterTask = migratedTasks.find((t) => isRoutineMasterTask(t));
    if (masterTask && masterTask.completedDates.includes(today)) {
      const all39DoneToday =
        prereqTasks.length >= 39 &&
        prereqTasks.every((t) => t.completedDates.includes(today));
      if (!all39DoneToday) {
        migratedTasks = migratedTasks.map((t) =>
          isRoutineMasterTask(t)
            ? { ...t, completedDates: t.completedDates.filter((d) => d !== today) }
            : t
        );
        nextUser = revokeXpAtomic(
          { ...nextUser, tasks: migratedTasks },
          `task:${masterTask.id}:${today}`
        );
      } else {
        nextUser = { ...nextUser, tasks: migratedTasks };
      }
    } else {
      nextUser = { ...nextUser, tasks: migratedTasks };
    }

    nextUser = {
      ...nextUser,
      xpBalancedV4: true,
      xpBalancedV5: true,
      xpBalancedV6: true,
      xpBalancedV7: true,
    };
  }

  const migratedCosmetics = Array.from(
    new Set([
      ...(Array.isArray(nextUser.unlockedCosmetics) ? nextUser.unlockedCosmetics : []),
      ...DEFAULT_FREE_SKIN_IDS,
    ])
  );
  const prevEquipped = nextUser.equippedCosmetics ?? {};
  const migratedDefeatedBosses = Array.from(
    new Set([
      ...(Array.isArray(nextUser.defeatedBossIds) ? nextUser.defeatedBossIds : []),
      ...(nextUser.weeklyBoss?.status === 'defeated' ? [nextUser.weeklyBoss.bossId] : []),
    ])
  );
  const migratedBossDates = Array.from(
    new Set([
      ...(Array.isArray(nextUser.bossDefeatedDates) ? nextUser.bossDefeatedDates : []),
      ...(nextUser.weeklyBoss?.status === 'defeated' && nextUser.weeklyBoss.defeatedAtDate
        ? [nextUser.weeklyBoss.defeatedAtDate]
        : []),
    ])
  );

  nextUser = {
    ...nextUser,
    coins: typeof nextUser.coins === 'number' ? nextUser.coins : 0,
    unlockedCosmetics: migratedCosmetics,
    equippedCosmetics: {
      ...prevEquipped,
      skinFrameId: prevEquipped.skinFrameId || 'skin-frame-cinza',
      auraId: prevEquipped.auraId || 'skin-aura-none',
      avatarThemeId: prevEquipped.avatarThemeId || 'skin-avatar-azul',
    },
    defeatedBossIds: migratedDefeatedBosses,
    bossDefeatedDates: migratedBossDates,
    highestLevelReached: typeof nextUser.highestLevelReached === 'number' ? nextUser.highestLevelReached : getLevelInfo(nextUser.totalXp).level,
    claimedStreakRewards: Array.isArray(nextUser.claimedStreakRewards) ? nextUser.claimedStreakRewards : [],
    completedAllMissionsDays: Array.isArray(nextUser.completedAllMissionsDays) ? nextUser.completedAllMissionsDays : [],
    claimedAllMissionsBonusDays: Array.isArray(nextUser.claimedAllMissionsBonusDays)
      ? nextUser.claimedAllMissionsBonusDays
      : Array.isArray(nextUser.completedAllMissionsDays)
      ? [...nextUser.completedAllMissionsDays]
      : [],
    achievementProgress: nextUser.achievementProgress ?? {},
    diet: nextUser.diet
      ? {
          goal: nextUser.diet.goal ?? null,
          waterGoalMl: typeof nextUser.diet.waterGoalMl === 'number' && nextUser.diet.waterGoalMl > 0 ? nextUser.diet.waterGoalMl : 3000,
          waterLog: nextUser.diet.waterLog ?? {},
          targetWeightDeltaKg: nextUser.diet.targetWeightDeltaKg,
          meals: Array.isArray(nextUser.diet.meals) ? nextUser.diet.meals : [],
          weightLogs: Array.isArray(nextUser.diet.weightLogs) ? nextUser.diet.weightLogs : [],
          noSugarDates: Array.isArray(nextUser.diet.noSugarDates) ? nextUser.diet.noSugarDates : [],
          claimedDietRewards: Array.isArray(nextUser.diet.claimedDietRewards) ? nextUser.diet.claimedDietRewards : [],
        }
      : createDefaultDietData(),
    classXp: nextUser.classXp ?? (() => {
      const initialClassXp: Partial<Record<CharacterClass, number>> = {
        Atleta: 0,
        Empreendedor: 0,
        Estudioso: 0,
        Disciplinado: 0,
      };
      for (const ev of nextUser.xpHistory) {
        if (ev.sourceKey.startsWith('task:cls-atleta-')) {
          initialClassXp.Atleta = (initialClassXp.Atleta ?? 0) + ev.xp;
        } else if (ev.sourceKey.startsWith('task:cls-empreendedor-')) {
          initialClassXp.Empreendedor = (initialClassXp.Empreendedor ?? 0) + ev.xp;
        } else if (ev.sourceKey.startsWith('task:cls-estudioso-')) {
          initialClassXp.Estudioso = (initialClassXp.Estudioso ?? 0) + ev.xp;
        } else if (ev.sourceKey.startsWith('task:cls-disciplinado-')) {
          initialClassXp.Disciplinado = (initialClassXp.Disciplinado ?? 0) + ev.xp;
        }
      }
      return initialClassXp;
    })(),
    classProgress: buildUpdatedClassProgress(nextUser, safeClass),
  };

  // ZERAR HOJE SÓ UMA VEZ PARA TESTE DO SISTEMA DE PP (missões de Atleta de hoje + PP = 0/10)
  if (!nextUser.rpgTestZeroedOnceV1) {
    const today = getTodayISO();
    let workingUser = nextUser;
    const atletaClassXpMap: Partial<Record<CharacterClass, number>> = {
      ...(workingUser.classXp ?? {}),
    };

    const resetTasks = workingUser.tasks.map((t) => {
      const originCls = getTaskOriginClass(t);
      const isAtletaTask = originCls === 'Atleta' || t.id.startsWith('cls-atleta-');
      if (!isAtletaTask || !t.completedDates.includes(today)) {
        return t;
      }
      const srcKey = `task:${t.id}:${today}`;
      const existingEv = workingUser.xpHistory.find((ev) => ev.sourceKey === srcKey);
      if (existingEv) {
        const classesToDeduct =
          existingEv.classes && existingEv.classes.length > 0
            ? existingEv.classes
            : (['Atleta'] as CharacterClass[]);
        for (const cls of classesToDeduct) {
          atletaClassXpMap[cls] = Math.max(0, (atletaClassXpMap[cls] ?? 0) - existingEv.xp);
        }
        workingUser = revokeXpAtomic(workingUser, srcKey);
      }
      return {
        ...t,
        completedDates: t.completedDates.filter((d) => d !== today),
      };
    });

    const nextUsedByDate = { ...(workingUser.usedAttackMissionIdsByDate ?? {}) };
    delete nextUsedByDate[today];
    const nextPpGrantedByDate = { ...(workingUser.ppGrantedMissionIdsByDate ?? {}) };
    delete nextPpGrantedByDate[today];

    const prevAtletaDates = workingUser.classProgress?.Atleta?.missionCompletedDates ?? {};
    const cleanedAtletaDates: Record<string, string[]> = {};
    for (const [mId, dates] of Object.entries(prevAtletaDates)) {
      cleanedAtletaDates[mId] = dates.filter((d) => d !== today);
    }

    workingUser = {
      ...workingUser,
      tasks: resetTasks,
      classXp: atletaClassXpMap,
      completedAllMissionsDays: (workingUser.completedAllMissionsDays ?? []).filter(
        (d) => d !== today
      ),
      claimedAllMissionsBonusDays: (
        workingUser.claimedAllMissionsBonusDays ?? []
      ).filter((d) => d !== today),
      usedAttackMissionIdsByDate: nextUsedByDate,
      ppGrantedMissionIdsByDate: nextPpGrantedByDate,
      rpgActionQueue: [],
      rpgPp: 0,
      rpgPpDate: today,
      lastRpgAttack: null,
      rpgTestZeroedOnceV1: true,
      classProgress: {
        ...(workingUser.classProgress ?? {}),
        Atleta: {
          missionsCompleted: workingUser.classProgress?.Atleta?.missionsCompleted ?? 0,
          unlockedAchievementIds:
            workingUser.classProgress?.Atleta?.unlockedAchievementIds ?? [],
          missionCompletedDates: cleanedAtletaDates,
        },
      },
    };
    nextUser = {
      ...workingUser,
      classProgress: buildUpdatedClassProgress(workingUser, safeClass),
    };
  }

  nextUser = ensureWeeklyBossForUser(nextUser, getTodayISO());
  nextUser = {
    ...nextUser,
    unlockedTitleIds: getUserUnlockedTitleIds(nextUser),
    equippedTitleId: nextUser.equippedTitleId || 'iniciante',
  };

  return nextUser;
}

function loadInitialStore(): ApiceStorageRoot {
  const didWipe = wipeLegacyProgressIfNeeded();

  if (!didWipe) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ApiceStorageRoot;
        if (parsed && parsed.users && parsed.activeUserId && parsed.users[parsed.activeUserId]) {
          const migratedUsers: Record<string, ApiceUserData> = {};
          for (const [uid, u] of Object.entries(parsed.users)) {
            migratedUsers[uid] = migrateUserIfNeeded(u);
          }
          return {
            ...parsed,
            users: migratedUsers,
          };
        }
      }
    } catch (err) {
      console.error('Erro ao ler dados locais da ÁPICE:', err);
    }
  }

  const starter = ensureWeeklyBossForUser(
    createBlankUser('Guerreiro', 'Atleta'),
    getTodayISO()
  );
  return {
    version: 1,
    activeUserId: starter.profile.id,
    users: {
      [starter.profile.id]: starter,
    },
  };
}

// Module-level listener for level up events
let globalLevelUpListener: ((celeb: LevelUpCelebration) => void) | null = null;

export function registerLevelUpListener(listener: ((celeb: LevelUpCelebration) => void) | null) {
  globalLevelUpListener = listener;
}

function getRpgStageClass(user: ApiceUserData): CharacterClass {
  const stageMainClass =
    user.weeklyBoss?.mainClass ??
    getBossTemplateForStage(user.rpgBossStage ?? 0).mainClass;
  if (stageMainClass && stageMainClass !== 'Todas') {
    return stageMainClass;
  }
  return user.profile.characterClass || 'Atleta';
}

function grantXpAtomic(
  user: ApiceUserData,
  sourceKey: string,
  label: string,
  category: AttributeKey,
  xp: number,
  date: string,
  onLevelUp?: (celeb: LevelUpCelebration) => void,
  classMeta?: { characterClass?: CharacterClass; classes?: CharacterClass[] }
): ApiceUserData {
  // Anti-exploit guard: never grant duplicate XP for the same sourceKey
  if (user.xpHistory.some((ev) => ev.sourceKey === sourceKey)) {
    return user;
  }

  const safeXp = Math.max(0, Math.min(5000, Math.round(xp)));
  if (safeXp === 0) return user;

  const event: XpEvent = {
    id: `xp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sourceKey,
    label,
    category,
    xp: safeXp,
    date,
    timestamp: new Date().toISOString(),
    ...(classMeta?.characterClass ? { characterClass: classMeta.characterClass } : {}),
    ...(classMeta?.classes && classMeta.classes.length > 0
      ? { classes: classMeta.classes }
      : {}),
  };

  const oldTotalXp = user.totalXp;
  const newTotalXp = oldTotalXp + safeXp;
  const oldLevel = getLevelInfo(oldTotalXp).level;
  const newLevelInfo = getLevelInfo(newTotalXp);
  const newLevel = newLevelInfo.level;

  let nextCoins = user.coins ?? 0;
  let nextUnlocked = [...(user.unlockedCosmetics ?? [])];
  let nextEquipped = { ...(user.equippedCosmetics ?? {}) };
  const prevHighest = Math.max(user.highestLevelReached ?? 1, oldLevel);
  let highestLvl = prevHighest;

  if (newLevel > prevHighest) {
    const levelsGained = newLevel - prevHighest;
    const coinsEarned = levelsGained * 50;
    nextCoins += coinsEarned;
    highestLvl = newLevel;

    // Check milestone rewards for every level gained
    let latestMilestone: LevelMilestoneReward | null = null;
    for (let lvl = prevHighest + 1; lvl <= newLevel; lvl++) {
      const milestone = LEVEL_MILESTONE_REWARDS[lvl];
      if (milestone) {
        latestMilestone = milestone;
        if (milestone.rewardType === 'theme') {
          if (!nextUnlocked.includes('theme-dourado')) nextUnlocked.push('theme-dourado');
          nextEquipped.theme = 'dark-gold';
        } else if (milestone.rewardType === 'crown') {
          if (!nextUnlocked.includes('crown-lenda')) nextUnlocked.push('crown-lenda');
          nextEquipped.hasCrown = true;
        } else if (milestone.rewardType === 'legend') {
          if (!nextUnlocked.includes('title-lenda')) nextUnlocked.push('title-lenda');
          if (!nextUnlocked.includes('theme-dourado')) nextUnlocked.push('theme-dourado');
          nextEquipped.title = 'Lenda';
          nextEquipped.isGoldenProfile = true;
          nextCoins += milestone.coinsBonus || 5000;
        } else if (milestone.cosmeticId) {
          if (!nextUnlocked.includes(milestone.cosmeticId)) {
            nextUnlocked.push(milestone.cosmeticId);
          }
          if (milestone.coinsBonus) {
            nextCoins += milestone.coinsBonus;
          }
        }
      }
    }

    const celeb: LevelUpCelebration = {
      level: newLevel,
      sublevelTitle: newLevelInfo.sublevelTitle,
      fullTitle: newLevelInfo.fullTitle,
      coinsEarned,
      reward: latestMilestone,
    };

    if (onLevelUp) {
      onLevelUp(celeb);
    } else if (globalLevelUpListener) {
      globalLevelUpListener(celeb);
    }
  }

  // Check 7 days streak bonus
  let nextClaimedStreak = [...(user.claimedStreakRewards ?? [])];
  const nextConsistencyLog = {
    ...user.consistencyLog,
    [date]: (user.consistencyLog[date] ?? 0) + safeXp,
  };
  const currentStreak = computeStreak(nextConsistencyLog, date, user.streakResetDate);
  if (currentStreak >= 7) {
    const milestone = Math.floor(currentStreak / 7) * 7;
    if (!nextClaimedStreak.includes(milestone)) {
      nextCoins += 300;
      nextClaimedStreak.push(milestone);
    }
  }

  return {
    ...user,
    totalXp: newTotalXp,
    coins: nextCoins,
    unlockedCosmetics: nextUnlocked,
    equippedCosmetics: nextEquipped,
    highestLevelReached: highestLvl,
    claimedStreakRewards: nextClaimedStreak,
    xpHistory: [event, ...user.xpHistory].slice(0, 1500),
    consistencyLog: nextConsistencyLog,
  };
}

function revokeXpAtomic(user: ApiceUserData, sourceKey: string): ApiceUserData {
  const existing = user.xpHistory.find((ev) => ev.sourceKey === sourceKey);
  if (!existing) return user;

  const nextDayXp = Math.max(0, (user.consistencyLog[existing.date] ?? 0) - existing.xp);
  const nextConsistency = { ...user.consistencyLog };
  if (nextDayXp === 0) {
    delete nextConsistency[existing.date];
  } else {
    nextConsistency[existing.date] = nextDayXp;
  }

  return {
    ...user,
    totalXp: Math.max(0, user.totalXp - existing.xp),
    xpHistory: user.xpHistory.filter((ev) => ev.sourceKey !== sourceKey),
    consistencyLog: nextConsistency,
  };
}

function syncChallenges(user: ApiceUserData): ApiceUserData {
  const today = getTodayISO();
  const streak = computeStreak(user.consistencyLog, today, user.streakResetDate);
  const workoutsCount = user.workouts.length;
  const reservesCount = user.transactions.filter(
    (t) => t.type === 'reserva' || t.type === 'investimento'
  ).length;

  let nextUser = user;
  const updatedChallenges = user.challenges.map((ch) => {
    let progress = ch.currentProgress;
    if (ch.id === 'ch-7days') progress = streak;
    if (ch.id === 'ch-workouts') progress = workoutsCount;
    if (ch.id === 'ch-capital') progress = reservesCount;

    const justCompleted = ch.joined && !ch.completed && progress >= ch.targetCount;
    if (justCompleted) {
      nextUser = grantXpAtomic(
        nextUser,
        `challenge:${ch.id}`,
        `Desafio concluído: ${ch.title}`,
        ch.category,
        ch.xpBonus,
        today
      );
    }

    return {
      ...ch,
      currentProgress: progress,
      completed: ch.completed || (ch.joined && progress >= ch.targetCount),
    };
  });

  return {
    ...nextUser,
    challenges: updatedChallenges,
  };
}

function syncAchievements(user: ApiceUserData): {
  user: ApiceUserData;
  newlyUnlocked: Achievement[];
} {
  const today = getTodayISO();
  let nextUser = user;
  const newlyUnlocked: Achievement[] = [];

  const achievements = evaluateAchievementsForClass(
    nextUser,
    nextUser.profile.characterClass
  );
  for (const ach of achievements) {
    if (ach.tiers && ach.tiers.length > 0) {
      for (const tier of ach.tiers) {
        if (!tier.unlocked) continue;
        const tierKey = `ach:${ach.id}:n${tier.nivel}`;
        if (!nextUser.xpHistory.some((ev) => ev.sourceKey === tierKey)) {
          nextUser = grantXpAtomic(
            nextUser,
            tierKey,
            `Conquista: ${ach.title} (Nível ${tier.nivel})`,
            ach.category,
            tier.xp,
            today
          );
          newlyUnlocked.push({
            ...ach,
            id: `${ach.id}:n${tier.nivel}`,
            title: `${ach.title} · Nível ${tier.nivel}`,
            description: tier.meta,
            xpBonus: tier.xp,
            currentTier: tier.nivel,
          });
        }
      }
    } else if (ach.unlocked) {
      const sourceKey = `ach:${ach.id}`;
      if (!nextUser.xpHistory.some((ev) => ev.sourceKey === sourceKey)) {
        nextUser = grantXpAtomic(
          nextUser,
          sourceKey,
          `Conquista: ${ach.title}`,
          ach.category,
          ach.xpBonus || 100,
          today
        );
        newlyUnlocked.push(ach);
      }
    }
  }

  // Persist per-class progress across all 4 classes
  nextUser = {
    ...nextUser,
    classProgress: buildUpdatedClassProgress(nextUser, nextUser.profile.characterClass),
  };

  // Unlock special achievement "Mestre de Todas as Classes" upon reaching 160/160
  const allReport = evaluateAllClassProgress(nextUser);
  if (allReport.masterAchievement.unlocked) {
    const masterKey = `ach:${MASTER_ACHIEVEMENT_ID}`;
    if (!nextUser.xpHistory.some((ev) => ev.sourceKey === masterKey)) {
      nextUser = grantXpAtomic(
        nextUser,
        masterKey,
        `Conquista Especial: ${allReport.masterAchievement.title}`,
        allReport.masterAchievement.category,
        allReport.masterAchievement.xpBonus || 500,
        today
      );
      newlyUnlocked.push(allReport.masterAchievement);
    }
  }

  return { user: nextUser, newlyUnlocked };
}

export function useApiceStore() {
  const [store, setStore] = useState<ApiceStorageRoot>(loadInitialStore);
  const [toast, setToast] = useState<string | null>(null);
  const [unlockQueue, setUnlockQueue] = useState<Achievement[]>([]);
  const [levelUpQueue, setLevelUpQueue] = useState<LevelUpCelebration[]>([]);
  const [classLevelUpQueue, setClassLevelUpQueue] = useState<ClassLevelUpCelebration[]>([]);
  const [routineMasterUnlockedAt, setRoutineMasterUnlockedAt] = useState<number>(0);
  const [bossHit, setBossHit] = useState<BossHitAnimationData | null>(null);
  const [critFlashAt, setCritFlashAt] = useState<number>(0);
  const [recordUnlockPopup, setRecordUnlockPopup] = useState<RecordUnlockPopupData | null>(null);

  const dismissRecordUnlockPopup = useCallback(() => {
    setRecordUnlockPopup(null);
  }, []);
  const hasAttemptedRecoveryRef = useRef(false);
  const isMigratingPhotosRef = useRef(false);

  useEffect(() => {
    registerLevelUpListener((celeb) => {
      setLevelUpQueue((prev) => [...prev, celeb]);
    });
    return () => {
      registerLevelUpListener(null);
    };
  }, []);

  // Attempt IndexedDB recovery only if localStorage had no prior user state AND no fresh reset
  useEffect(() => {
    if (hasAttemptedRecoveryRef.current) return;
    hasAttemptedRecoveryRef.current = true;
    const raw = localStorage.getItem(STORAGE_KEY);
    const freshDone = localStorage.getItem(FRESH_RESET_FLAG_KEY) === 'done';
    if (!raw && !freshDone) {
      recoverStoreFromIndexedDB().then((recovered) => {
        if (recovered) {
          const migratedUsers: Record<string, ApiceUserData> = {};
          for (const [uid, u] of Object.entries(recovered.users)) {
            migratedUsers[uid] = migrateUserIfNeeded(u);
          }
          setStore({ ...recovered, users: migratedUsers });
        }
      });
    }
  }, []);

  // Durable dual-layer persistence (localStorage + explicit selected class + IndexedDB mirror)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
      const active = store.users[store.activeUserId];
      if (active?.profile?.characterClass) {
        localStorage.setItem(CLASS_STORAGE_KEY, active.profile.characterClass);
      }
    } catch (err) {
      console.error('Erro ao salvar dados no localStorage:', err);
    }
    mirrorStoreToIndexedDB(store);
  }, [store]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  const dismissUnlockCelebration = useCallback(() => {
    setUnlockQueue((prev) => prev.slice(1));
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Clear transient bossHit right after animation window so switching tabs never replays an old attack
  useEffect(() => {
    if (!bossHit) return;
    const t = setTimeout(() => {
      setBossHit((curr) => (curr?.id === bossHit.id ? null : curr));
    }, 1800);
    return () => clearTimeout(t);
  }, [bossHit]);

  // À meia-noite zera o PP automaticamente para 0/10 (sem recarga automática)
  useEffect(() => {
    const syncMidnightPp = () => {
      const today = getTodayISO();
      setStore((prev) => {
        const current = prev.users[prev.activeUserId];
        if (!current || current.rpgPpDate === today) return prev;
        return {
          ...prev,
          users: {
            ...prev.users,
            [prev.activeUserId]: ensureWeeklyBossForUser(current, today),
          },
        };
      });
    };
    syncMidnightPp();
    const intervalId = window.setInterval(syncMidnightPp, 30000);
    const onFocusOrVis = () => syncMidnightPp();
    window.addEventListener('focus', onFocusOrVis);
    document.addEventListener('visibilitychange', onFocusOrVis);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', onFocusOrVis);
      document.removeEventListener('visibilitychange', onFocusOrVis);
    };
  }, []);

  const rawActiveUser = store.users[store.activeUserId];
  const activeUser = rawActiveUser || createBlankUser(store.activeUserId || 'Guerreiro', 'Disciplinado');

  // Migrate any legacy base64 photos from localStorage into IndexedDB (<= 300KB)
  useEffect(() => {
    if (isMigratingPhotosRef.current) return;
    const allUsers = Object.values(store.users);
    const hasLegacy = allUsers.some(
      (u) =>
        u.progressPhotos.some((p) => Boolean(p.dataUrl)) ||
        (u.diet?.meals ?? []).some((m) => Boolean(m.photoDataUrl))
    );
    if (!hasLegacy) return;

    isMigratingPhotosRef.current = true;
    (async () => {
      try {
        const migratedPhotoIds = new Set<string>();
        const migratedMealIds = new Set<string>();

        for (const u of allUsers) {
          for (const p of u.progressPhotos) {
            if (!p.dataUrl) continue;
            try {
              const blob = await compressImageToMax300KB(p.dataUrl);
              await savePhotoBlob(p.id, blob);
              migratedPhotoIds.add(p.id);
            } catch {
              // Keep photo record safe even if single image fails
            }
          }
          for (const m of u.diet?.meals ?? []) {
            if (!m.photoDataUrl) continue;
            try {
              const blob = await compressImageToMax300KB(m.photoDataUrl);
              await savePhotoBlob(m.id, blob);
              migratedMealIds.add(m.id);
            } catch {
              // Keep meal record safe
            }
          }
        }

        if (migratedPhotoIds.size === 0 && migratedMealIds.size === 0) return;

        setStore((prev) => {
          const nextUsers: Record<string, ApiceUserData> = {};
          for (const [uid, uData] of Object.entries(prev.users)) {
            nextUsers[uid] = {
              ...uData,
              progressPhotos: uData.progressPhotos.map((p) =>
                migratedPhotoIds.has(p.id)
                  ? { id: p.id, date: p.date, caption: p.caption, hasPhoto: true }
                  : p
              ),
              diet: uData.diet
                ? {
                    ...uData.diet,
                    meals: uData.diet.meals.map((m) =>
                      migratedMealIds.has(m.id)
                        ? { ...m, photoDataUrl: undefined, hasPhoto: true }
                        : m
                    ),
                  }
                : undefined,
            };
          }
          return { ...prev, users: nextUsers };
        });
      } finally {
        isMigratingPhotosRef.current = false;
      }
    })();
  }, [store.users]);

  const updateActiveUser = useCallback(
    (
      updater: (prev: ApiceUserData) => ApiceUserData,
      _meta?: unknown
    ) => {
      const unlockedBuffer: Achievement[] = [];
      setStore((prev) => {
        const current = prev.users[prev.activeUserId];
        if (!current) return prev;
        const prevUnlockedTitles =
          current.unlockedTitleIds ?? getUserUnlockedTitleIds(current);
        const afterAction = syncChallenges(
          ensureWeeklyBossForUser(updater(current), getTodayISO())
        );
        const { user: withAch, newlyUnlocked } = syncAchievements(afterAction);
        if (newlyUnlocked.length > 0) {
          unlockedBuffer.push(...newlyUnlocked);
        }
        const titleResult = detectNewTitleUnlocks(withAch, prevUnlockedTitles);
        const withTitles: ApiceUserData = {
          ...withAch,
          unlockedTitleIds: titleResult.nextUnlockedIds,
          pendingTitleUnlock:
            withAch.pendingTitleUnlock ?? titleResult.newlyUnlocked ?? null,
        };
        const updated = deduplicateUserData(withTitles);
        const today = getTodayISO();
        const prevTodayXp = current.consistencyLog[today] ?? 0;
        const nextTodayXp = updated.consistencyLog[today] ?? 0;
        if (prevTodayXp === 0 && nextTodayXp > 0) {
          const streak = computeStreak(
            updated.consistencyLog,
            today,
            updated.streakResetDate
          );
          setTimeout(() => {
            notify(`Streak mantido! 🔥 ${streak} ${streak === 1 ? 'dia seguido' : 'dias seguidos'}, continue amanhã!`);
          }, 100);
        }
        return {
          ...prev,
          users: {
            ...prev.users,
            [prev.activeUserId]: updated,
          },
        };
      });
      setTimeout(() => {
        if (unlockedBuffer.length > 0) {
          setUnlockQueue((prev) => [...prev, ...unlockedBuffer]);
        }
      }, 0);
    },
    [notify]
  );

  // Tasks & Habits (completing a mission grants XP and +1 Available RPG Attack)
  const toggleTaskCompletion = useCallback(
    (taskId: string, date: string = getTodayISO()) => {
      let feedback = '';
      let triggeredMasterUnlock = false;
      let triggeredHit: BossHitAnimationData | null = null;
      const classLevelUpsBuffer: ClassLevelUpCelebration[] = [];

      updateActiveUser((user) => {
        const target = user.tasks.find((t) => t.id === taskId);
        if (!target) return user;
        // #40 ("Completar rotina de hoje") NÃO pode ser marcada ou desmarcada manualmente
        if (isRoutineMasterTask(target)) {
          feedback = '🔒 A missão #40 desbloqueia automaticamente ao completar as outras 39 missões!';
          return user;
        }

        const isDone = target.completedDates.includes(date);
        const sourceKey = `task:${taskId}:${date}`;
        const atkSourceKey = `atk:${taskId}:${date}`;
        const classSlug = user.profile.characterClass.toLowerCase();
        const activeClass = user.profile.characterClass;
        const missionOriginClass = getTaskOriginClass(target);
        // XP, nível de classe e atributos das missões vão ESTRITAMENTE para a classe exigida pela fase atual do RPG
        const rpgStageClass = getRpgStageClass(user);
        const affectedClasses: CharacterClass[] = [rpgStageClass];

        let nextTasks = user.tasks.map((t) => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            completedDates: isDone
              ? t.completedDates.filter((d) => d !== date)
              : [...t.completedDates, date],
          };
        });

        let updatedUser: ApiceUserData;
        if (isDone) {
          feedback = `Missão desmarcada (${target.xp} XP estornados)`;
          const existingEv = user.xpHistory.find((ev) => ev.sourceKey === sourceKey);
          const hadXpEntry = Boolean(existingEv);
          const classesToRevoke =
            existingEv?.classes && existingEv.classes.length > 0
              ? existingEv.classes
              : [rpgStageClass];
          const revoked = revokeXpAtomic({ ...user, tasks: nextTasks }, sourceKey);
          const nextClassXpMap: Partial<Record<CharacterClass, number>> = {
            ...(revoked.classXp ?? {}),
          };
          if (hadXpEntry) {
            for (const cls of classesToRevoke) {
              const prevVal = Math.max(0, nextClassXpMap[cls] ?? 0);
              nextClassXpMap[cls] = Math.max(0, prevVal - target.xp);
            }
          }
          const currentPp =
            revoked.rpgPpDate === date
              ? Math.max(0, Math.min(MAX_RPG_PP, revoked.rpgPp ?? 0))
              : 0;
          const prevGrantedToday = revoked.ppGrantedMissionIdsByDate?.[date] ?? [];
          let nextPp = currentPp;
          let nextGrantedToday = prevGrantedToday;
          if (missionOriginClass === 'Atleta' && prevGrantedToday.includes(taskId)) {
            if (currentPp >= PP_PER_ATLETA_MISSION) {
              nextPp = Math.max(0, currentPp - PP_PER_ATLETA_MISSION);
              nextGrantedToday = prevGrantedToday.filter((id) => id !== taskId);
            } else {
              nextPp = 0;
            }
          }
          let nextBoss = revoked.weeklyBoss;
          if (nextBoss) {
            nextBoss = revokeBossDamageEvent(nextBoss, sourceKey);
            nextBoss = revokeBossDamageEvent(nextBoss, atkSourceKey);
          }
          updatedUser = {
            ...revoked,
            classXp: nextClassXpMap,
            rpgPp: nextPp,
            rpgPpDate: date,
            ppGrantedMissionIdsByDate: {
              ...(revoked.ppGrantedMissionIdsByDate ?? {}),
              [date]: nextGrantedToday,
            },
            rpgActionQueue: [],
            weeklyBoss: nextBoss,
            lastRpgAttack:
              revoked.lastRpgAttack?.missionTitle === target.title
                ? null
                : revoked.lastRpgAttack,
          };
        } else {
          const alreadyHadXpEntry = user.xpHistory.some((ev) => ev.sourceKey === sourceKey);
          const granted = grantXpAtomic(
            { ...user, tasks: nextTasks },
            sourceKey,
            target.title,
            target.category,
            target.xp,
            date,
            undefined,
            { characterClass: rpgStageClass, classes: affectedClasses }
          );

          const nextClassXpMap: Partial<Record<CharacterClass, number>> = {
            ...(granted.classXp ?? {}),
          };
          let newActiveClsLevel = getClassLevelInfo(
            nextClassXpMap[activeClass] ?? 0
          ).level;
          const oldActiveLvl = getClassLevelInfo(
            user.classXp?.[activeClass] ?? 0
          ).level;

          if (!alreadyHadXpEntry) {
            for (const cls of affectedClasses) {
              const prevClsXp = Math.max(0, nextClassXpMap[cls] ?? 0);
              const oldClsLevel = getClassLevelInfo(prevClsXp).level;
              const nextClsXp = prevClsXp + target.xp;
              const newClsLevel = getClassLevelInfo(nextClsXp).level;
              nextClassXpMap[cls] = nextClsXp;
              if (cls === activeClass) {
                newActiveClsLevel = newClsLevel;
              }
              if (newClsLevel > oldClsLevel) {
                classLevelUpsBuffer.push({
                  id: `cls-lvl-${cls}-${newClsLevel}-${Date.now()}`,
                  characterClass: cls,
                  newLevel: newClsLevel,
                  classTotalXp: nextClsXp,
                });
              }
            }
          }

          // Finanças generates gold when completing Finanças missions
          const preAttrs = computeAttributes(user, activeClass);
          const postAttrs = computeAttributes(granted, activeClass);
          const missionClassAttrs = computeAttributes(granted, rpgStageClass);
          const financasGoldBonus =
            !alreadyHadXpEntry && target.category === 'Finanças'
              ? 5 + Math.floor(missionClassAttrs.Finanças / 5)
              : 0;

          // Scale player HP cleanly when Saúde / Class level raises Max HP
          const oldMaxHp = getPlayerMaxHp(oldActiveLvl, preAttrs.Saúde);
          const newMaxHp = getPlayerMaxHp(newActiveClsLevel, postAttrs.Saúde);
          const hpIncrease = Math.max(0, newMaxHp - oldMaxHp);
          const nextHp =
            (granted.rpgPlayerHp ?? oldMaxHp) > 0
              ? Math.min(newMaxHp, (granted.rpgPlayerHp ?? oldMaxHp) + hpIncrease)
              : 0;

          const currentPp =
            granted.rpgPpDate === date
              ? Math.max(0, Math.min(MAX_RPG_PP, granted.rpgPp ?? 0))
              : 0;
          const grantedIdsToday = granted.ppGrantedMissionIdsByDate?.[date] ?? [];
          let nextPp = currentPp;
          let nextGrantedIdsToday = grantedIdsToday;

          if (missionOriginClass === 'Atleta' && !grantedIdsToday.includes(taskId)) {
            nextPp = Math.min(MAX_RPG_PP, currentPp + PP_PER_ATLETA_MISSION);
            nextGrantedIdsToday = [...grantedIdsToday, taskId];
            feedback = `+${target.xp} XP · ${target.title}${
              financasGoldBonus > 0 ? ` · +${financasGoldBonus} ouro` : ''
            } · +${PP_PER_ATLETA_MISSION} PP (${nextPp}/${MAX_RPG_PP})`;
          } else if (missionOriginClass === 'Atleta' && currentPp >= MAX_RPG_PP) {
            feedback = `+${target.xp} XP · ${target.title}${
              financasGoldBonus > 0 ? ` · +${financasGoldBonus} ouro` : ''
            } (PP ${MAX_RPG_PP}/${MAX_RPG_PP})`;
          } else {
            feedback = `+${target.xp} XP · ${target.title}${
              financasGoldBonus > 0 ? ` · +${financasGoldBonus} ouro` : ''
            }`;
          }

          updatedUser = {
            ...granted,
            coins: (granted.coins ?? 0) + financasGoldBonus,
            rpgPlayerHp: nextHp,
            classXp: nextClassXpMap,
            rpgPp: nextPp,
            rpgPpDate: date,
            ppGrantedMissionIdsByDate: {
              ...(granted.ppGrantedMissionIdsByDate ?? {}),
              [date]: nextGrantedIdsToday,
            },
            rpgActionQueue: [],
            guildClasses: getGuildClassesForUser(granted),
          };
        }

        // Recompute Missão #40 ("Completar rotina de hoje" · +300 XP) automatically from missions 1..39
        const masterTask = nextTasks.find((t) => isRoutineMasterTask(t));
        const prereqTasks = nextTasks.filter(
          (t) => t.id.startsWith(`cls-${classSlug}-`) && !isRoutineMasterTask(t)
        );
        const all39Done =
          prereqTasks.length >= 39 &&
          prereqTasks.every((t) => t.completedDates.includes(date));

        if (masterTask) {
          const masterWasDone = masterTask.completedDates.includes(date);
          const masterSourceKey = `task:${masterTask.id}:${date}`;
          const masterClass = rpgStageClass;

          if (all39Done && !masterWasDone) {
            triggeredMasterUnlock = true;
            const masterHadXp = updatedUser.xpHistory.some(
              (ev) => ev.sourceKey === masterSourceKey
            );
            nextTasks = nextTasks.map((t) =>
              t.id === masterTask.id
                ? { ...t, completedDates: [...t.completedDates, date] }
                : t
            );
            updatedUser = grantXpAtomic(
              { ...updatedUser, tasks: nextTasks },
              masterSourceKey,
              masterTask.title,
              masterTask.category,
              300,
              date,
              undefined,
              { characterClass: masterClass, classes: [masterClass] }
            );
            if (!masterHadXp) {
              const prevMasterClsXp = Math.max(0, updatedUser.classXp?.[masterClass] ?? 0);
              const oldMasterClsLvl = getClassLevelInfo(prevMasterClsXp).level;
              const nextMasterClsXp = prevMasterClsXp + 300;
              const newMasterClsLvl = getClassLevelInfo(nextMasterClsXp).level;
              if (newMasterClsLvl > oldMasterClsLvl) {
                classLevelUpsBuffer.push({
                  id: `cls-lvl-${masterClass}-${newMasterClsLvl}-${Date.now()}-m`,
                  characterClass: masterClass,
                  newLevel: newMasterClsLvl,
                  classTotalXp: nextMasterClsXp,
                });
              }
              updatedUser = {
                ...updatedUser,
                classXp: {
                  ...(updatedUser.classXp ?? {}),
                  [masterClass]: nextMasterClsXp,
                },
              };
            }
            const activeClsLevelMaster = getClassLevelInfo(
              updatedUser.classXp?.[updatedUser.profile.characterClass] ?? 0
            ).level;
            const attrsMaster = computeAttributes(
              updatedUser,
              updatedUser.profile.characterClass
            );
            const ensuredBoss =
              updatedUser.weeklyBoss ??
              createWeeklyBoss(
                date,
                0,
                updatedUser.rpgBossStage ?? 0,
                activeClsLevelMaster,
                attrsMaster.Produtividade
              );
            const masterBreakdown = calculateRpgMissionDamage({
              classLevel: activeClsLevelMaster,
              forcaValue: attrsMaster.Força,
              conhecimentoValue: attrsMaster.Conhecimento,
              atkPotionActive: false,
              attrName: masterTask.category,
              attrValue: attrsMaster[masterTask.category] ?? 0,
              productivityValue: attrsMaster.Produtividade ?? 0,
              userClass: updatedUser.profile.characterClass,
              boss: ensuredBoss,
              hasAllGuildClasses: hasCompleteGuildClasses(updatedUser),
              missionTitle: 'Crítico #40: Rotina Completa',
            });
            const critDamage = masterBreakdown.immune
              ? 0
              : Math.max(BOSS_DAMAGE.MISSION_40_CRIT, masterBreakdown.damage);
            const critBreakdown = {
              ...masterBreakdown,
              isCrit: !masterBreakdown.immune,
              damage: critDamage,
              targetId: 'boss' as RpgTargetId,
              targetName: ensuredBoss.bossName,
            };
            const campaignRes = masterBreakdown.immune
              ? {
                  updatedBoss: ensuredBoss,
                  hitTargetName: ensuredBoss.bossName,
                  hitFinalBoss: false,
                }
              : applyCampaignAttackDamage(
                  ensuredBoss,
                  critDamage,
                  masterSourceKey,
                  date,
                  'Crítico #40: Rotina Completa',
                  'minion1',
                  activeClsLevelMaster,
                  attrsMaster.Produtividade
                );

            triggeredHit = {
              id: critBreakdown.id,
              amount: critDamage,
              isCrit: !masterBreakdown.immune,
              isImmune: masterBreakdown.immune,
              label: masterBreakdown.immune
                ? `Imune! Troque para ${ensuredBoss.mainClass}`
                : 'Crítico #40: Rotina Completa',
              timestamp: critBreakdown.timestamp,
            };

            updatedUser = {
              ...updatedUser,
              lastRpgAttack: {
                ...critBreakdown,
                targetName: campaignRes.hitTargetName,
              },
              weeklyBoss: campaignRes.updatedBoss,
            };
            const nextCompletedAll = Array.from(
              new Set([...(updatedUser.completedAllMissionsDays ?? []), date])
            );
            const alreadyClaimedBonus =
              updatedUser.claimedAllMissionsBonusDays?.includes(date) ||
              updatedUser.completedAllMissionsDays?.includes(date);

            if (!alreadyClaimedBonus) {
              updatedUser = {
                ...updatedUser,
                coins: (updatedUser.coins ?? 0) + 100,
                completedAllMissionsDays: nextCompletedAll,
                claimedAllMissionsBonusDays: [
                  ...(updatedUser.claimedAllMissionsBonusDays ?? []),
                  date,
                ],
              };
              feedback += masterBreakdown.immune
                ? ` · 🏆 Rotina Completa! +300 XP, +100 moedas`
                : ` · 🏆 Rotina Completa! +300 XP e +100 moedas!`;
            } else {
              updatedUser = {
                ...updatedUser,
                completedAllMissionsDays: nextCompletedAll,
              };
              feedback += ` · 🏆 Rotina Completa! +300 XP automáticos!`;
            }
          } else if (!all39Done && masterWasDone) {
            const existingMasterEv = updatedUser.xpHistory.find(
              (ev) => ev.sourceKey === masterSourceKey
            );
            const masterHadXp = Boolean(existingMasterEv);
            const masterClassesToRevoke =
              existingMasterEv?.classes && existingMasterEv.classes.length > 0
                ? existingMasterEv.classes
                : [masterClass];
            nextTasks = nextTasks.map((t) =>
              t.id === masterTask.id
                ? { ...t, completedDates: t.completedDates.filter((d) => d !== date) }
                : t
            );
            const nextCompletedAll = (updatedUser.completedAllMissionsDays ?? []).filter(
              (d) => d !== date
            );
            updatedUser = revokeXpAtomic(
              {
                ...updatedUser,
                tasks: nextTasks,
                completedAllMissionsDays: nextCompletedAll,
              },
              masterSourceKey
            );
            if (masterHadXp) {
              const nextMasterClassXpMap: Partial<Record<CharacterClass, number>> = {
                ...(updatedUser.classXp ?? {}),
              };
              for (const cls of masterClassesToRevoke) {
                const prevMasterClsXp = Math.max(0, nextMasterClassXpMap[cls] ?? 0);
                nextMasterClassXpMap[cls] = Math.max(0, prevMasterClsXp - 300);
              }
              updatedUser = {
                ...updatedUser,
                classXp: nextMasterClassXpMap,
              };
            }
            if (updatedUser.weeklyBoss) {
              updatedUser = {
                ...updatedUser,
                weeklyBoss: revokeBossDamageEvent(
                  updatedUser.weeklyBoss,
                  masterSourceKey
                ),
              };
            }
            feedback += ' · #40 desmarcada (-300 XP estornados)';
          }
        }

        return updatedUser;
      }, { entityType: 'task', entityId: `${taskId}:${date}`, action: 'upsert' });

      if (classLevelUpsBuffer.length > 0) {
        setClassLevelUpQueue((prev) => [...prev, ...classLevelUpsBuffer]);
      }
      if (triggeredHit) {
        playBossAttackHit();
        setBossHit(triggeredHit);
      }
      if (triggeredMasterUnlock) {
        setRoutineMasterUnlockedAt(Date.now());
        setCritFlashAt(Date.now());
      }
      if (feedback) notify(feedback);
    },
    [notify, updateActiveUser]
  );

  // Opening salvo when minions win speed check (Produtividade < Minion Speed)
  const resolveOpeningEnemyTurn = useCallback(
    (date: string = getTodayISO()) => {
      let enemyHitsResult: {
        targetId: RpgTargetId;
        targetName: string;
        damage: number;
      }[] = [];

      updateActiveUser((user) => {
        const boss = user.weeklyBoss;
        if (!boss || boss.status !== 'active' || !boss.waveOpeningPending) {
          return user;
        }
        const attrs = computeAttributes(user, user.profile.characterClass);
        const activeClassLevel = getClassLevelInfo(
          user.classXp?.[user.profile.characterClass] ?? 0
        ).level;
        const maxPlayerHp = getPlayerMaxHp(activeClassLevel, attrs.Saúde);
        let playerHp =
          typeof user.rpgPlayerHp === 'number'
            ? Math.min(maxPlayerHp, Math.max(0, user.rpgPlayerHp))
            : maxPlayerHp;

        if (playerHp <= 0) {
          return {
            ...user,
            weeklyBoss: {
              ...boss,
              waveOpeningPending: false,
              waveTurnPhase: 'player',
            },
          };
        }

        const defeatedCount = Math.max(0, boss.campaignDefeatedCount ?? 0);
        const isFinalBossPhase = defeatedCount >= CAMPAIGN_TOTAL_ENEMIES;
        const hits: { targetId: RpgTargetId; targetName: string; damage: number }[] = [];

        if (isFinalBossPhase) {
          const bossDmg = calculateEnemyAttackDamageOnPlayer(
            getBossAttackDamageForLevel(activeClassLevel),
            attrs.Disciplina
          );
          hits.push({
            targetId: 'boss',
            targetName: boss.bossName.toUpperCase(),
            damage: bossDmg,
          });
          playerHp = Math.max(0, playerHp - bossDmg);
        } else {
          const wave = getVisibleQueueEnemies(boss, activeClassLevel);
          wave.forEach((enemy, idx) => {
            if (enemy.hp <= 0) return;
            const slotId: RpgTargetId =
              idx === 1 ? 'minion2' : idx === 2 ? 'minion3' : 'minion1';
            const dmg = calculateEnemyAttackDamageOnPlayer(
              enemy.attackDamage ?? getMinionDamageForLevel(activeClassLevel),
              attrs.Disciplina
            );
            hits.push({
              targetId: slotId,
              targetName: enemy.name,
              damage: dmg,
            });
            playerHp = Math.max(0, playerHp - dmg);
          });
        }

        enemyHitsResult = hits;

        return {
          ...user,
          rpgPlayerHp: playerHp,
          weeklyBoss: {
            ...boss,
            waveOpeningPending: false,
            waveTurnPhase: 'player',
          },
        };
      }, { entityType: 'task', entityId: `opening-turn:${date}`, action: 'upsert' });

      return enemyHitsResult;
    },
    [updateActiveUser]
  );

  // Execute turn-based RPG attack ONLY when the player presses ATACAR
  const executeRpgAttack = useCallback(
    (
      taskId?: string,
      target?: RpgTargetId,
      date: string = getTodayISO(),
      skillId?: AtletaSkillId
    ): boolean => {
      let feedback = '';
      const triggeredHitRef: { current: BossHitAnimationData | null } = {
        current: null,
      };
      let didExecute = false;

      updateActiveUser((user) => {
        const activeClass = user.profile.characterClass;
        const attrs = computeAttributes(user, activeClass);
        const activeClassLevel = getClassLevelInfo(
          user.classXp?.[activeClass] ?? 0
        ).level;
        const maxPlayerHp = getPlayerMaxHp(activeClassLevel, attrs.Saúde);
        const currentPlayerHp =
          typeof user.rpgPlayerHp === 'number'
            ? Math.min(maxPlayerHp, Math.max(0, user.rpgPlayerHp))
            : maxPlayerHp;

        if (currentPlayerHp <= 0) {
          feedback = '💀 Você está com 0 HP! Use Segundo Fôlego ou reinicie a onda.';
          return user;
        }

        const ensuredBoss =
          user.weeklyBoss ??
          createWeeklyBoss(
            date,
            0,
            user.rpgBossStage ?? 0,
            activeClassLevel,
            attrs.Produtividade
          );

        if (ensuredBoss.status === 'defeated') {
          feedback = '🏆 Boss derrotado!';
          return user;
        }

        const defeatedCount = Math.max(
          0,
          Math.min(CAMPAIGN_TOTAL_ENEMIES, ensuredBoss.campaignDefeatedCount ?? 0)
        );
        const isFinalBossPhase = defeatedCount >= CAMPAIGN_TOTAL_ENEMIES;
        const resolvedRequestedTarget: RpgTargetId = isFinalBossPhase
          ? 'boss'
          : target && target !== 'boss'
          ? target
          : 'minion1';
        const activeTargetName = ensuredBoss.bossName.toUpperCase();

        // O golpe, dano, efeito e animação vêm da classe exigida pela FASE atual
        const stageRequiredClass: CharacterClass =
          ensuredBoss.mainClass && ensuredBoss.mainClass !== 'Todas'
            ? ensuredBoss.mainClass
            : activeClass;
        const stageAttrs = computeAttributes(user, stageRequiredClass);
        const stageClassLevel = getClassLevelInfo(
          user.classXp?.[stageRequiredClass] ?? 0
        ).level;
        const atletaSkill =
          stageRequiredClass === 'Atleta' ? getAtletaSkillById(skillId) : null;
        if (atletaSkill && stageClassLevel < atletaSkill.unlockLevel) {
          feedback = `🔒 Desbloqueia no Nível ${atletaSkill.unlockLevel} da classe Atleta!`;
          return user;
        }
        const skillName =
          atletaSkill?.name ?? getClassStandardAttackName(stageRequiredClass);
        const ppCost = atletaSkill ? atletaSkill.ppCost : 1;
        const currentPp =
          user.rpgPpDate === date
            ? Math.max(0, Math.min(MAX_RPG_PP, user.rpgPp ?? 0))
            : 0;

        const attrForMeta: AttributeKey =
          ensuredBoss.mainAttribute && ensuredBoss.mainAttribute !== 'Todos'
            ? ensuredBoss.mainAttribute
            : 'Força';

        const breakdown = calculateRpgMissionDamage({
          classLevel: stageClassLevel,
          forcaValue: stageAttrs.Força,
          conhecimentoValue: stageAttrs.Conhecimento,
          skillPower: atletaSkill?.power ?? 50,
          isFinalBoss: isFinalBossPhase,
          atkPotionActive: Boolean(user.rpgAtkBuffActive),
          attrName: attrForMeta,
          attrValue: stageAttrs[attrForMeta] ?? 0,
          productivityValue: stageAttrs.Produtividade ?? 0,
          userClass: activeClass,
          boss: ensuredBoss,
          hasAllGuildClasses: hasCompleteGuildClasses(user),
          missionTitle: skillName,
        });

        // Wrong class => 0 damage (Immune), does NOT spend PP or alter HP
        if (breakdown.immune) {
          const immuneBreakdown: RpgAttackBreakdown = {
            ...breakdown,
            damage: 0,
            immune: true,
            isCrit: false,
            classSkillName: skillName,
            skillId: atletaSkill?.id,
            skillPower: atletaSkill?.power,
            targetId: resolvedRequestedTarget,
            targetName: activeTargetName,
            enemyFirstHits: [],
            enemyTurnHits: [],
          };
          triggeredHitRef.current = {
            id: immuneBreakdown.id,
            amount: 0,
            isCrit: false,
            isImmune: true,
            classSkillName: skillName,
            skillId: atletaSkill?.id,
            skillPower: atletaSkill?.power,
            label: `Imune! Troque para ${ensuredBoss.mainClass}`,
            timestamp: immuneBreakdown.timestamp,
          };
          return {
            ...user,
            lastBossEscapeMessage: null,
            lastRpgAttack: immuneBreakdown,
          };
        }

        if (currentPp < ppCost) {
          feedback = `PP insuficiente (${currentPp}/${MAX_RPG_PP})! Precisa de ${ppCost} PP.`;
          return user;
        }

        // Quem ataca primeiro é quem tem maior velocidade (Produtividade vs velocidade do inimigo)
        const livingWaveEnemies = isFinalBossPhase
          ? []
          : getVisibleQueueEnemies(ensuredBoss, activeClassLevel).filter((e) => e.hp > 0);
        const fastestEnemySpeed = isFinalBossPhase
          ? getBossSpeedForLevel(activeClassLevel)
          : livingWaveEnemies.length > 0
          ? Math.max(
              ...livingWaveEnemies.map(
                (e) => e.speed ?? getMinionSpeedForLevel(activeClassLevel)
              )
            )
          : getMinionSpeedForLevel(activeClassLevel);
        const starterForTurn = resolveWaveTurnStarter(
          attrs.Produtividade,
          activeClassLevel,
          fastestEnemySpeed
        );
        const playerFirst = starterForTurn === 'player';

        const collectLivingEnemyHits = (waveState: WeeklyBossState): RpgEnemyTurnHit[] => {
          const hits: RpgEnemyTurnHit[] = [];
          if (waveState.status !== 'active') return hits;
          if (isFinalBossPhase) {
            const bossEvalNow = evaluateWeeklyBoss(waveState, date);
            if (bossEvalNow.remainingHp > 0) {
              const bossDmg = calculateEnemyAttackDamageOnPlayer(
                getBossAttackDamageForLevel(activeClassLevel),
                attrs.Disciplina
              );
              hits.push({
                targetId: 'boss',
                targetName: waveState.bossName.toUpperCase(),
                damage: bossDmg,
              });
            }
          } else {
            const currentWave = getVisibleQueueEnemies(waveState, activeClassLevel);
            currentWave.forEach((enemy, idx) => {
              if (enemy.hp <= 0) return;
              const slotId: RpgTargetId =
                idx === 1 ? 'minion2' : idx === 2 ? 'minion3' : 'minion1';
              const enemyDmg = calculateEnemyAttackDamageOnPlayer(
                enemy.attackDamage ?? getMinionDamageForLevel(activeClassLevel),
                attrs.Disciplina
              );
              hits.push({
                targetId: slotId,
                targetName: enemy.name,
                damage: enemyDmg,
              });
            });
          }
          return hits;
        };

        const currentInv = {
          bandagens: user.rpgInventory?.bandagens ?? 0,
          bebidasEsportivas: user.rpgInventory?.bebidasEsportivas ?? 0,
          marmitasFitness: user.rpgInventory?.marmitasFitness ?? 0,
          segundosFolegos: user.rpgInventory?.segundosFolegos ?? 0,
        };
        let nextBossMeta: WeeklyBossState = { ...ensuredBoss };
        let nextPlayerHp = currentPlayerHp;
        let enemyFirstHits: RpgEnemyTurnHit[] = [];
        let enemyTurnHits: RpgEnemyTurnHit[] = [];
        let revivedBySegundoFolego = false;
        let revivedDuringEnemyFirst = false;

        if (!playerFirst) {
          enemyFirstHits = collectLivingEnemyHits(nextBossMeta);
          for (const h of enemyFirstHits) {
            nextPlayerHp = Math.max(0, nextPlayerHp - h.damage);
          }

          if (nextPlayerHp <= 0) {
            // Segundo Fôlego: quando você morre, volta com 100% do HP (máx 1 por batalha)
            if (currentInv.segundosFolegos > 0 && !nextBossMeta.segundoFolegoUsedInBattle) {
              currentInv.segundosFolegos -= 1;
              nextBossMeta.segundoFolegoUsedInBattle = true;
              nextPlayerHp = maxPlayerHp;
              revivedBySegundoFolego = true;
              revivedDuringEnemyFirst = true;
            } else {
              const koBreakdown: RpgAttackBreakdown = {
                ...breakdown,
                damage: 0,
                immune: false,
                isCrit: false,
                playerFirst: false,
                revivedBySegundoFolego: false,
                revivedDuringEnemyFirst: false,
                classSkillName: skillName,
                skillId: atletaSkill?.id,
                skillPower: atletaSkill?.power,
                enemyFirstHits,
                enemyTurnHits: [],
                targetId: resolvedRequestedTarget,
                targetName: activeTargetName,
              };
              triggeredHitRef.current = {
                id: koBreakdown.id,
                amount: 0,
                isCrit: false,
                isImmune: false,
                classSkillName: skillName,
                skillId: atletaSkill?.id,
                skillPower: atletaSkill?.power,
                label: skillName,
                timestamp: koBreakdown.timestamp,
              };
              didExecute = true;
              feedback = '💀 Seu HP chegou a 0!';
              return {
                ...user,
                rpgPlayerHp: 0,
                rpgInventory: currentInv,
                lastBossEscapeMessage: null,
                lastRpgAttack: koBreakdown,
                weeklyBoss: {
                  ...nextBossMeta,
                  waveOpeningPending: false,
                  waveTurnPhase: 'player',
                },
              };
            }
          }
        }

        // Gasta o PP do ataque selecionado
        const nextPp = Math.max(0, currentPp - ppCost);

        const campaignRes = applyCampaignAttackDamage(
          {
            ...nextBossMeta,
            waveOpeningPending: false,
          },
          breakdown.damage,
          `atk:${skillName}:${date}:${Date.now()}`,
          date,
          skillName,
          resolvedRequestedTarget,
          activeClassLevel,
          attrs.Produtividade
        );

        let updatedBossAfterTurn = campaignRes.updatedBoss;

        if (playerFirst && updatedBossAfterTurn.status === 'active' && !campaignRes.waveCleared) {
          enemyTurnHits = collectLivingEnemyHits(updatedBossAfterTurn);
          for (const h of enemyTurnHits) {
            nextPlayerHp = Math.max(0, nextPlayerHp - h.damage);
          }
          if (
            nextPlayerHp <= 0 &&
            currentInv.segundosFolegos > 0 &&
            !updatedBossAfterTurn.segundoFolegoUsedInBattle
          ) {
            currentInv.segundosFolegos -= 1;
            updatedBossAfterTurn = {
              ...updatedBossAfterTurn,
              segundoFolegoUsedInBattle: true,
            };
            nextPlayerHp = maxPlayerHp;
            revivedBySegundoFolego = true;
          }
        }

        // Alma dos Minions: +2% HP per minion defeated in the wave (+6% on clearing all 3 minions)
        let almaHealAmount = 0;
        if (campaignRes.waveCleared && nextPlayerHp > 0 && campaignRes.clearedWaveMinionsCount > 0) {
          const healPct = campaignRes.clearedWaveMinionsCount * 0.02;
          almaHealAmount = Math.max(1, Math.round(maxPlayerHp * healPct));
          nextPlayerHp = Math.min(maxPlayerHp, nextPlayerHp + almaHealAmount);
        }

        const fullBreakdown: RpgAttackBreakdown = {
          ...breakdown,
          targetId: campaignRes.hitTargetId,
          targetName: campaignRes.hitTargetName,
          playerFirst,
          revivedBySegundoFolego,
          revivedDuringEnemyFirst,
          classSkillName: skillName,
          skillId: atletaSkill?.id,
          skillPower: atletaSkill?.power,
          almaHealAmount,
          enemyFirstHits,
          enemyTurnHits,
        };

        // Finanças increases gold earned per kill
        const coinsPerKill = 5 + Math.floor(attrs.Finanças / 5);
        const coinBonus = campaignRes.killedNames.length * coinsPerKill;

        const nextUser: ApiceUserData = {
          ...user,
          coins: (user.coins ?? 0) + coinBonus,
          rpgPlayerHp: nextPlayerHp,
          rpgInventory: currentInv,
          rpgAtkBuffActive: false,
          rpgPp: nextPp,
          rpgPpDate: date,
          rpgActionQueue: [],
          guildClasses: getGuildClassesForUser(user),
          lastBossEscapeMessage: null,
          lastRpgAttack: fullBreakdown,
        };

        if (nextPlayerHp <= 0) {
          feedback = '💀 Seu HP chegou a 0!';
        }

        didExecute = true;
        triggeredHitRef.current = {
          id: fullBreakdown.id,
          amount: fullBreakdown.damage,
          isCrit: Boolean(fullBreakdown.isCrit),
          isImmune: false,
          classSkillName: skillName,
          skillId: atletaSkill?.id,
          skillPower: atletaSkill?.power,
          label: skillName,
          timestamp: fullBreakdown.timestamp,
        };

        return {
          ...nextUser,
          weeklyBoss: updatedBossAfterTurn,
        };
      }, { entityType: 'task', entityId: `atk:${taskId || 'queue'}:${date}`, action: 'upsert' });

      const hit = triggeredHitRef.current;
      if (hit) {
        setBossHit(hit);
      }
      if (feedback) notify(feedback);
      return didExecute;
    },
    [notify, updateActiveUser]
  );

  const retryCurrentRpgWave = useCallback(() => {
    updateActiveUser((user) => {
      const boss = user.weeklyBoss;
      if (!boss || boss.status !== 'active') return user;
      const attrs = computeAttributes(user, user.profile.characterClass);
      const clsLvl = getClassLevelInfo(
        user.classXp?.[user.profile.characterClass] ?? 0
      ).level;
      const maxHp = getPlayerMaxHp(clsLvl, attrs.Saúde);
      const defCount = Math.max(0, boss.campaignDefeatedCount ?? 0);
      const waveBase = Math.floor(defCount / 3) * 3;
      const resetWave =
        defCount >= CAMPAIGN_TOTAL_ENEMIES
          ? []
          : buildWaveEnemies(boss.bossId, waveBase, clsLvl);
      return {
        ...user,
        rpgPlayerHp: maxHp,
        lastRpgAttack: null,
        weeklyBoss: {
          ...boss,
          campaignDefeatedCount: Math.min(defCount, waveBase),
          currentWaveEnemies: resetWave,
          currentEnemyHp: resetWave[0]?.hp ?? boss.currentEnemyHp,
          marmitaUsedInBattle: false,
          segundoFolegoUsedInBattle: false,
          waveOpeningPending: false,
        },
      };
    }, { entityType: 'profile', entityId: 'rpg:retry-wave', action: 'upsert' });
    notify('🔄 Batalha reiniciada com 100% HP!');
  }, [notify, updateActiveUser]);

  const saveTask = useCallback(
    (task: Omit<TaskItem, 'id' | 'completedDates' | 'createdAt'>, existingId?: string) => {
      const targetId = existingId || `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      let blocked = false;
      updateActiveUser((user) => {
        if (existingId) {
          const existing = user.tasks.find((t) => t.id === existingId);
          if (existing && isRoutineMasterTask(existing)) {
            blocked = true;
            return user;
          }
          return {
            ...user,
            tasks: user.tasks.map((t) =>
              t.id === existingId ? { ...t, ...task } : t
            ),
          };
        }
        const created: TaskItem = {
          ...task,
          id: targetId,
          completedDates: [],
          createdAt: getTodayISO(),
        };
        return {
          ...user,
          tasks: [...user.tasks, created],
        };
      }, { entityType: 'task', entityId: targetId, action: 'upsert' });
      if (blocked) {
        notify('🔒 A missão #40 é automática e não pode ser editada.');
      } else {
        notify(existingId ? 'Missão atualizada.' : 'Nova missão adicionada à rotina.');
      }
    },
    [notify, updateActiveUser]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      let blocked = false;
      updateActiveUser((user) => {
        const existing = user.tasks.find((t) => t.id === taskId);
        if (existing && isRoutineMasterTask(existing)) {
          blocked = true;
          return user;
        }
        return {
          ...user,
          tasks: user.tasks.filter((t) => t.id !== taskId),
        };
      }, { entityType: 'task', entityId: taskId, action: 'delete' });
      if (blocked) {
        notify('🔒 A missão #40 não pode ser excluída.');
      } else {
        notify('Missão removida da rotina.');
      }
    },
    [notify, updateActiveUser]
  );

  const addCustomRoutine = useCallback(
    (name: string, description: string) => {
      const id = `routine-${Date.now()}`;
      updateActiveUser((user) => ({
        ...user,
        customRoutines: [...user.customRoutines, { id, name, description }],
        profile: {
          ...user.profile,
          routineMode: 'personalizada',
          activeCustomRoutineId: id,
        },
      }), { entityType: 'routine', entityId: id, action: 'upsert' });
      notify(`Rotina "${name}" criada.`);
    },
    [notify, updateActiveUser]
  );

  // Finances
  const addTransaction = useCallback(
    (tx: Omit<Transaction, 'id'>) => {
      const id = `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const txWithTime: Transaction = {
        ...tx,
        time: tx.time || getCurrentTimeHHMM(),
        id,
      };
      updateActiveUser((user) => {
        const nextTransactions = [txWithTime, ...user.transactions];
        let nextCards = user.cards;
        if (tx.cardId && tx.type === 'despesa') {
          nextCards = user.cards.map((c) =>
            c.id === tx.cardId
              ? { ...c, manualUsedAmount: c.manualUsedAmount + tx.amount }
              : c
          );
        }
        let nextUser: ApiceUserData = {
          ...user,
          transactions: nextTransactions,
          cards: nextCards,
        };
        if (tx.type === 'reserva' || tx.type === 'investimento') {
          nextUser = grantXpAtomic(
            nextUser,
            `fin:${id}`,
            `${tx.type === 'reserva' ? 'Reserva' : 'Investimento'}: ${tx.description}`,
            'Finanças',
            25,
            tx.date
          );
        }
        return nextUser;
      }, { entityType: 'transaction', entityId: id, action: 'upsert' });
      notify('Movimentação financeira registrada.');
    },
    [notify, updateActiveUser]
  );

  const deleteTransaction = useCallback(
    (txId: string) => {
      updateActiveUser((user) => {
        const target = user.transactions.find((t) => t.id === txId);
        let nextCards = user.cards;
        if (target?.cardId && target.type === 'despesa') {
          nextCards = user.cards.map((c) =>
            c.id === target.cardId
              ? { ...c, manualUsedAmount: Math.max(0, c.manualUsedAmount - target.amount) }
              : c
          );
        }

        // Single Source of Truth: deleting a goal-linked reserve in Finanças
        // MUST subtract that exact amount from goals[].currentAmount in Sonhos/Início!
        let nextGoals = user.goals;
        if (target && target.type === 'reserva') {
          const linkedGoal = user.goals.find((g) => isTxLinkedToGoal(target, g));
          if (linkedGoal) {
            nextGoals = user.goals.map((g) =>
              g.id === linkedGoal.id
                ? { ...g, currentAmount: Math.max(0, g.currentAmount - target.amount) }
                : g
            );
          }
        }

        let cleaned = revokeXpAtomic(
          {
            ...user,
            goals: nextGoals,
            transactions: user.transactions.filter((t) => t.id !== txId),
            cards: nextCards,
          },
          `fin:${txId}`
        );
        cleaned = revokeXpAtomic(cleaned, `goal:${txId}`);
        return cleaned;
      }, { entityType: 'transaction', entityId: txId, action: 'delete' });
      notify('Movimentação removida e saldo sincronizado.');
    },
    [notify, updateActiveUser]
  );

  const addCategory = useCallback(
    (category: string) => {
      const clean = category.trim();
      if (!clean) return;
      updateActiveUser((user) => {
        if (user.categories.includes(clean)) return user;
        return {
          ...user,
          categories: [...user.categories, clean],
        };
      });
      notify(`Categoria "${clean}" adicionada.`);
    },
    [notify, updateActiveUser]
  );

  const saveCreditCard = useCallback(
    (card: Omit<CreditCard, 'id'>, existingId?: string) => {
      const targetId = existingId || `card-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      updateActiveUser((user) => {
        if (existingId) {
          return {
            ...user,
            cards: user.cards.map((c) =>
              c.id === existingId ? { ...c, ...card } : c
            ),
          };
        }
        return {
          ...user,
          cards: [
            ...user.cards,
            { ...card, id: targetId },
          ],
        };
      }, { entityType: 'card', entityId: targetId, action: 'upsert' });
      notify(existingId ? 'Cartão atualizado.' : 'Cartão adicionado.');
    },
    [notify, updateActiveUser]
  );

  const deleteCreditCard = useCallback(
    (cardId: string) => {
      updateActiveUser((user) => ({
        ...user,
        cards: user.cards.filter((c) => c.id !== cardId),
      }), { entityType: 'card', entityId: cardId, action: 'delete' });
      notify('Cartão removido.');
    },
    [notify, updateActiveUser]
  );

  const payCardInvoice = useCallback(
    (cardId: string, amount: number) => {
      if (amount <= 0) return;
      const today = getTodayISO();
      updateActiveUser((user) => {
        const card = user.cards.find((c) => c.id === cardId);
        if (!card) return user;
        const payAmt = Math.min(amount, card.manualUsedAmount);
        const tx: Transaction = {
          id: `tx-${Date.now()}`,
          type: 'despesa',
          amount: payAmt,
          date: today,
          category: 'Outros',
          description: `Pagamento fatura ${card.name}`,
        };
        return {
          ...user,
          cards: user.cards.map((c) =>
            c.id === cardId
              ? { ...c, manualUsedAmount: Math.max(0, c.manualUsedAmount - payAmt) }
              : c
          ),
          transactions: [tx, ...user.transactions],
        };
      }, { entityType: 'card', entityId: cardId, action: 'upsert' });
      notify('Pagamento de fatura registrado.');
    },
    [notify, updateActiveUser]
  );

  const addInvestment = useCallback(
    (inv: Omit<Investment, 'id'>) => {
      const id = `inv-${Date.now()}`;
      updateActiveUser((user) => {
        const nextUser: ApiceUserData = {
          ...user,
          investments: [{ ...inv, id }, ...user.investments],
          transactions: [
            {
              id: `tx-${id}`,
              type: 'investimento',
              amount: inv.amount,
              date: inv.date,
              category: 'Outros',
              description: `Aplicação: ${inv.name} (${inv.institution})`,
            },
            ...user.transactions,
          ],
        };
        return grantXpAtomic(
          nextUser,
          `inv:${id}`,
          `Investimento: ${inv.name}`,
          'Finanças',
          35,
          inv.date
        );
      }, { entityType: 'investment', entityId: id, action: 'upsert' });
      notify('+35 XP · Investimento registrado.');
    },
    [notify, updateActiveUser]
  );

  const deleteInvestment = useCallback(
    (invId: string) => {
      updateActiveUser((user) =>
        revokeXpAtomic(
          {
            ...user,
            investments: user.investments.filter((i) => i.id !== invId),
            transactions: user.transactions.filter((t) => t.id !== `tx-${invId}`),
          },
          `inv:${invId}`
        ),
        { entityType: 'investment', entityId: invId, action: 'delete' }
      );
      notify('Investimento removido e saldo atualizado.');
    },
    [notify, updateActiveUser]
  );

  // Goals — Única fonte da verdade (goals[].currentAmount / sonhos[].atual)
  const saveGoal = useCallback(
    (goal: Omit<FinancialGoal, 'id' | 'createdAt'>, existingId?: string) => {
      const targetId = existingId || `goal-${Date.now()}`;
      updateActiveUser((user) => {
        const shouldBePrimary = Boolean(goal.isPrimary) || user.goals.length === 0;
        const baseGoals = shouldBePrimary
          ? user.goals.map((g) => ({ ...g, isPrimary: false }))
          : user.goals;

        if (existingId) {
          const updatedGoals = baseGoals.map((g) =>
            g.id === existingId
              ? { ...g, ...goal, isPrimary: shouldBePrimary ? true : g.isPrimary }
              : g
          );
          return reconcileFinancesAndGoals({
            ...user,
            goals: updatedGoals,
          });
        }
        return {
          ...user,
          goals: [
            {
              ...goal,
              isPrimary: shouldBePrimary,
              id: targetId,
              createdAt: getTodayISO(),
            },
            ...baseGoals,
          ],
        };
      }, { entityType: 'goal', entityId: targetId, action: 'upsert' });
      notify(existingId ? 'Meta atualizada.' : 'Nova meta criada.');
    },
    [notify, updateActiveUser]
  );

  const setPrimaryGoal = useCallback(
    (goalId: string) => {
      updateActiveUser((user) => ({
        ...user,
        goals: user.goals.map((g) => ({
          ...g,
          isPrimary: g.id === goalId,
        })),
      }), { entityType: 'goal', entityId: goalId, action: 'upsert' });
      notify('Meta principal definida no Início.');
    },
    [notify, updateActiveUser]
  );

  const deleteGoal = useCallback(
    (goalId: string) => {
      const today = getTodayISO();
      const nowTime = getCurrentTimeHHMM();
      updateActiveUser((user) => {
        const targetGoal = user.goals.find((g) => g.id === goalId);
        if (!targetGoal) return user;

        let nextTransactions = user.transactions;
        if (targetGoal.currentAmount > 0) {
          const txId = `goal-del-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
          const withdrawalTx: Transaction = {
            id: txId,
            type: 'retirada_meta',
            goalId,
            amount: targetGoal.currentAmount,
            date: today,
            time: nowTime,
            category: 'Metas',
            description: `Retirada da meta - Meta ${targetGoal.name}`,
          };
          nextTransactions = [withdrawalTx, ...nextTransactions];
        }

        return {
          ...user,
          goals: user.goals.filter((g) => g.id !== goalId),
          transactions: nextTransactions,
        };
      }, { entityType: 'goal', entityId: goalId, action: 'delete' });
      notify('Meta removida. Movimentação registrada e Reserva atualizada.');
    },
    [notify, updateActiveUser]
  );

  const guardarNaMeta = useCallback(
    (goalId: string, valor: number) => {
      if (!Number.isFinite(valor) || valor <= 0) return;
      const today = getTodayISO();
      const nowTime = getCurrentTimeHHMM();
      const txId = `goal-dep-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      updateActiveUser((user) => {
        const target = user.goals.find((g) => g.id === goalId);
        if (!target) return user;
        const nextGoals = user.goals.map((g) =>
          g.id === goalId ? { ...g, currentAmount: g.currentAmount + valor } : g
        );
        const reserveTx: Transaction = {
          id: txId,
          type: 'reserva',
          goalId,
          amount: valor,
          date: today,
          time: nowTime,
          category: 'Metas',
          description: `Reserva - Meta ${target.name}`,
        };
        return grantXpAtomic(
          {
            ...user,
            goals: nextGoals,
            transactions: [reserveTx, ...user.transactions],
          },
          `goal:${txId}`,
          `Aporte em meta: ${target.name}`,
          'Finanças',
          30,
          today
        );
      }, { entityType: 'goal', entityId: goalId, action: 'upsert' });
      notify('+30 XP · Valor guardado na meta e registrado em Movimentações.');
    },
    [notify, updateActiveUser]
  );

  const removerDaMeta = useCallback(
    (goalId: string, valor: number) => {
      if (!Number.isFinite(valor) || valor <= 0) return;
      const today = getTodayISO();
      const nowTime = getCurrentTimeHHMM();
      const txId = `goal-wd-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      updateActiveUser((user) => {
        const target = user.goals.find((g) => g.id === goalId);
        if (!target || target.currentAmount <= 0) return user;

        const actualRemoved = Math.min(target.currentAmount, valor);
        const nextGoals = user.goals.map((g) =>
          g.id === goalId
            ? { ...g, currentAmount: Math.max(0, g.currentAmount - actualRemoved) }
            : g
        );
        const withdrawalTx: Transaction = {
          id: txId,
          type: 'retirada_meta',
          goalId,
          amount: actualRemoved,
          date: today,
          time: nowTime,
          category: 'Metas',
          description: `Retirada da meta - Meta ${target.name}`,
        };

        return {
          ...user,
          goals: nextGoals,
          transactions: [withdrawalTx, ...user.transactions],
        };
      }, { entityType: 'goal', entityId: goalId, action: 'upsert' });
      notify('Retirada da meta registrada em Movimentações.');
    },
    [notify, updateActiveUser]
  );

  const editarValorMeta = useCallback(
    (goalId: string, novoValor: number) => {
      if (!Number.isFinite(novoValor) || novoValor < 0) return;
      const today = getTodayISO();
      const nowTime = getCurrentTimeHHMM();
      const txId = `goal-adj-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      updateActiveUser((user) => {
        const target = user.goals.find((g) => g.id === goalId);
        if (!target) return user;

        const safeNew = Math.max(0, novoValor);
        const diff = safeNew - target.currentAmount;
        if (diff === 0) return user;

        const nextGoals = user.goals.map((g) =>
          g.id === goalId ? { ...g, currentAmount: safeNew } : g
        );

        const adjustTx: Transaction =
          diff < 0
            ? {
                id: txId,
                type: 'retirada_meta',
                goalId,
                amount: Math.abs(diff),
                date: today,
                time: nowTime,
                category: 'Metas',
                description:
                  safeNew === 0
                    ? `Zerar meta - Meta ${target.name}`
                    : `Retirada da meta - Meta ${target.name}`,
              }
            : {
                id: txId,
                type: 'reserva',
                goalId,
                amount: diff,
                date: today,
                time: nowTime,
                category: 'Metas',
                description: `Reserva - Meta ${target.name}`,
              };

        return {
          ...user,
          goals: nextGoals,
          transactions: [adjustTx, ...user.transactions],
        };
      }, { entityType: 'goal', entityId: goalId, action: 'upsert' });
      notify('Valor da meta atualizado e registrado em Movimentações.');
    },
    [notify, updateActiveUser]
  );

  // Performance / Workouts + Unified Recorde = Treino
  const addWorkout = useCallback(
    (workout: Omit<Workout, 'id' | 'xpEarned'>) => {
      const id = `wk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const xpEarned = 100;

      updateActiveUser((user) => {
        const calories =
          workout.calories !== undefined
            ? workout.calories
            : calculateWorkoutCalories(
                workout.type,
                workout.durationMinutes,
                workout.intensity,
                user.profile.weightKg
              );
        const nextWorkouts = [
          { ...workout, id, xpEarned, calories },
          ...user.workouts,
        ];
        const granted = grantXpAtomic(
          { ...user, workouts: nextWorkouts },
          `workout:${id}`,
          `Treino: ${workout.type} (${workout.durationMinutes} min · ${calories} kcal)`,
          'Força',
          xpEarned,
          workout.date
        );
        const ensuredBoss =
          granted.weeklyBoss ??
          createWeeklyBoss(workout.date, 0, granted.rpgBossStage ?? 0);
        const canHitBoss =
          ensuredBoss.mainClass === 'Todas' ||
          granted.profile.characterClass === ensuredBoss.mainClass;
        const nextBoss = canHitBoss
          ? applyCampaignAttackDamage(
              ensuredBoss,
              BOSS_DAMAGE.WORKOUT_OR_RECORD,
              `workout:${id}`,
              workout.date,
              `Treino: ${workout.type}`
            ).updatedBoss
          : ensuredBoss;
        return {
          ...granted,
          weeklyBoss: nextBoss,
        };
      }, { entityType: 'workout', entityId: id, action: 'upsert' });
      notify(`+${xpEarned} XP · Treino de ${workout.type} registrado!`);
    },
    [notify, updateActiveUser]
  );

  const logWorkoutWithRecord = useCallback(
    (input: {
      category: WorkoutRecordCategory;
      activityName: string;
      metricValue: number;
      metricUnit: RecordUnit;
      comparisonMode: RecordComparisonMode;
      date: string;
      durationMinutes?: number;
      distanceKm?: number;
      isNewRecord: boolean;
      notes?: string;
    }) => {
      const workoutId = `wk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const prId = `pr-${Date.now()}-${Math.random().toString(36).slice(2, 4)}`;
      const xpEarned = 100;
      const cleanActivity = input.activityName.trim() || input.category;
      const formattedVal = formatRecordMetricValue(input.metricValue, input.metricUnit);
      const workoutType = mapCategoryToWorkoutType(input.category, cleanActivity);
      const intensity = getDefaultIntensityForCategory(input.category);
      const durationMinutes =
        input.durationMinutes && input.durationMinutes > 0
          ? Math.round(input.durationMinutes)
          : input.metricUnit === 'min'
          ? Math.max(5, Math.round(input.metricValue))
          : input.category === 'Luta' && input.metricUnit === 'rounds'
          ? Math.max(10, Math.round(input.metricValue * 5))
          : 45;

      let recordUpdated = false;
      let recordNotBeaten = false;
      let existingBestLabel = '';

      updateActiveUser((user) => {
        const calories = calculateWorkoutCalories(
          workoutType,
          durationMinutes,
          intensity,
          user.profile.weightKg
        );

        const targetKey = normalizeActivityKey(input.category, cleanActivity);
        const existingIndex = user.personalRecords.findIndex(
          (pr) =>
            normalizeActivityKey(inferRecordCategory(pr), pr.exercise) === targetKey ||
            pr.exercise.trim().toLowerCase() === cleanActivity.toLowerCase()
        );
        const existingPr =
          existingIndex >= 0 ? user.personalRecords[existingIndex] : undefined;

        let nextRecords = [...user.personalRecords];
        let linkedRecordId: string | undefined;

        if (input.isNewRecord) {
          const isBetter = isBetterRecordValue(
            input.metricValue,
            input.metricUnit,
            input.comparisonMode,
            existingPr
          );
          if (isBetter) {
            recordUpdated = true;
            linkedRecordId = existingPr ? existingPr.id : prId;
            const newRecordObj: PersonalRecord = {
              id: linkedRecordId,
              exercise: cleanActivity,
              value: formattedVal,
              date: input.date,
              notes: input.notes?.trim() || undefined,
              category: input.category,
              unit: input.metricUnit,
              numericValue: input.metricValue,
              comparisonMode: input.comparisonMode,
              workoutId,
            };
            if (existingIndex >= 0) {
              nextRecords = nextRecords.map((r, i) =>
                i === existingIndex ? newRecordObj : r
              );
            } else {
              nextRecords = [newRecordObj, ...nextRecords];
            }
          } else {
            recordNotBeaten = true;
            existingBestLabel = existingPr?.value ?? '';
          }
        } else {
          if (existingPr) {
            recordNotBeaten = true;
            existingBestLabel = existingPr.value;
          }
        }

        const autoNotes = [
          `${cleanActivity}: ${formattedVal}`,
          input.distanceKm ? `${input.distanceKm} km` : '',
          input.notes?.trim() || '',
        ]
          .filter(Boolean)
          .join(' · ');

        const newWorkout: Workout = {
          id: workoutId,
          type: workoutType,
          date: input.date,
          durationMinutes,
          intensity,
          notes: autoNotes,
          xpEarned,
          calories,
          recordCategory: input.category,
          activityName: cleanActivity,
          metricValue: input.metricValue,
          metricUnit: input.metricUnit,
          distanceKm: input.distanceKm,
          isRecordWorkout: recordUpdated,
          recordId: linkedRecordId,
        };

        const granted = grantXpAtomic(
          {
            ...user,
            workouts: [newWorkout, ...user.workouts],
            personalRecords: nextRecords,
          },
          `workout:${workoutId}`,
          `Treino: ${cleanActivity} (${formattedVal})`,
          'Força',
          xpEarned,
          input.date
        );

        const ensuredBoss =
          granted.weeklyBoss ??
          createWeeklyBoss(input.date, 0, granted.rpgBossStage ?? 0);
        const canHitBoss =
          ensuredBoss.mainClass === 'Todas' ||
          granted.profile.characterClass === ensuredBoss.mainClass;
        const nextBoss = canHitBoss
          ? applyCampaignAttackDamage(
              ensuredBoss,
              BOSS_DAMAGE.WORKOUT_OR_RECORD,
              `workout:${workoutId}`,
              input.date,
              `Treino: ${cleanActivity}`
            ).updatedBoss
          : ensuredBoss;
        return {
          ...granted,
          weeklyBoss: nextBoss,
        };
      }, { entityType: 'workout', entityId: workoutId, action: 'upsert' });

      if (recordUpdated) {
        notify(`🏆 NOVO RECORDE DE ${cleanActivity.toUpperCase()}: ${formattedVal}!`);
      } else if (recordNotBeaten) {
        notify('Treino registrado! Contou para o seu Streak e evolução.');
      } else {
        notify(`✅ Treino registrado! +${xpEarned} XP · Streak mantido`);
      }

      return {
        workoutId,
        recordUpdated,
        recordNotBeaten,
        formattedVal,
        activityName: cleanActivity,
        existingBestLabel,
      };
    },
    [notify, updateActiveUser]
  );

  const updateWorkout = useCallback(
    (
      workoutId: string,
      patch: Partial<
        Pick<
          Workout,
          | 'type'
          | 'date'
          | 'durationMinutes'
          | 'intensity'
          | 'notes'
          | 'activityName'
          | 'metricValue'
          | 'metricUnit'
          | 'recordCategory'
        >
      >
    ) => {
      updateActiveUser((user) => {
        const nextWorkouts = user.workouts.map((w) => {
          if (w.id !== workoutId) return w;
          const nextType = patch.type ?? w.type;
          const nextDur = patch.durationMinutes ?? w.durationMinutes;
          const nextInt = patch.intensity ?? w.intensity;
          const nextCalories = calculateWorkoutCalories(
            nextType,
            nextDur,
            nextInt,
            user.profile.weightKg
          );
          return {
            ...w,
            ...patch,
            calories: nextCalories,
          };
        });
        return {
          ...user,
          workouts: nextWorkouts,
        };
      }, { entityType: 'workout', entityId: workoutId, action: 'upsert' });
      notify('Treino atualizado.');
    },
    [notify, updateActiveUser]
  );

  const deleteWorkout = useCallback(
    (workoutId: string, alsoDeleteRecord = false) => {
      updateActiveUser((user) => {
        const target = user.workouts.find((w) => w.id === workoutId);
        let nextRecords = user.personalRecords;
        if (alsoDeleteRecord && target) {
          nextRecords = user.personalRecords.filter(
            (pr) => pr.workoutId !== workoutId && pr.id !== target.recordId
          );
        }
        const revoked = revokeXpAtomic(
          {
            ...user,
            workouts: user.workouts.filter((w) => w.id !== workoutId),
            personalRecords: nextRecords,
          },
          `workout:${workoutId}`
        );
        return revoked.weeklyBoss
          ? {
              ...revoked,
              weeklyBoss: revokeBossDamageEvent(
                revoked.weeklyBoss,
                `workout:${workoutId}`
              ),
            }
          : revoked;
      }, { entityType: 'workout', entityId: workoutId, action: 'delete' });
      notify(alsoDeleteRecord ? 'Treino e recorde removidos.' : 'Treino removido.');
    },
    [notify, updateActiveUser]
  );

  const addPersonalRecord = useCallback(
    (pr: Omit<PersonalRecord, 'id'>) => {
      const id = `pr-${Date.now()}`;
      updateActiveUser((user) => ({
        ...user,
        personalRecords: [
          { ...pr, id },
          ...user.personalRecords,
        ],
      }), { entityType: 'record', entityId: id, action: 'upsert' });
      notify('Recorde pessoal registrado.');
    },
    [notify, updateActiveUser]
  );

  const logQuickWorkout = useCallback(
    (input: {
      category: WorkoutRecordCategory;
      durationMinutes: number;
      intensity: WorkoutIntensity;
      distanceKm?: number;
      roundsCount?: number;
      date?: string;
      notes?: string;
    }) => {
      const today = input.date || getTodayISO();
      const wkId = `wk-q-${Date.now()}`;
      const xp = 50;
      const coins = 20;
      const bossDmg = 30;
      const type = mapCategoryToWorkoutType(input.category, input.category);
      const title = `${input.category} - ${input.durationMinutes} min - ${input.intensity}`;

      playBossAttackHit();
      setBossHit({
        id: `hit-${Date.now()}`,
        amount: bossDmg,
        isCrit: false,
        label: `-${bossDmg} HP`,
        timestamp: Date.now(),
      });

      updateActiveUser((user) => {
        const kcal = calculateWorkoutCalories(
          type,
          input.durationMinutes,
          input.intensity,
          user.profile.weightKg
        );
        const newWk: Workout = {
          id: wkId,
          type,
          date: today,
          durationMinutes: input.durationMinutes,
          intensity: input.intensity,
          notes: input.notes?.trim() || title,
          xpEarned: xp,
          calories: kcal,
          mode: 'rapido',
          coinsEarned: coins,
          bossDamage: bossDmg,
          distanceKm: input.distanceKm,
          roundsCount: input.roundsCount,
        };
        const granted = grantXpAtomic(
          {
            ...user,
            coins: (user.coins ?? 0) + coins,
            workouts: [newWk, ...user.workouts],
          },
          `workout:${wkId}`,
          `Treino Rápido: ${title}`,
          'Força',
          xp,
          today
        );
        const ensuredBoss =
          granted.weeklyBoss ??
          createWeeklyBoss(today, 0, granted.rpgBossStage ?? 0);
        const canHitBoss =
          ensuredBoss.mainClass === 'Todas' ||
          granted.profile.characterClass === ensuredBoss.mainClass;
        const nextBoss = canHitBoss
          ? applyCampaignAttackDamage(
              ensuredBoss,
              bossDmg,
              `workout:${wkId}`,
              today,
              `Treino Rápido: ${input.category}`
            ).updatedBoss
          : ensuredBoss;
        return {
          ...granted,
          weeklyBoss: nextBoss,
        };
      }, { entityType: 'workout', entityId: wkId, action: 'upsert' });

      notify(`⚡ Treino Rápido registrado! +${xp} XP, +${coins} moedas`);
    },
    [updateActiveUser, notify]
  );

  const logDetailedWorkout = useCallback(
    (input: {
      category: WorkoutRecordCategory;
      activityName?: string;
      durationMinutes: number;
      intensity?: WorkoutIntensity;
      exercises?: { name: string; weightKg: number; sets: number; reps: number }[];
      distanceKm?: number;
      paceLabel?: string;
      roundsCount?: number;
      fightType?: string;
      roundDurationMin?: number;
      countForRecords?: boolean;
      date?: string;
      notes?: string;
    }) => {
      const today = input.date || getTodayISO();
      const wkId = `wk-d-${Date.now()}`;
      const exCount = input.exercises?.length ?? 0;
      const isMusculacao = input.category === 'Musculação';
      const xp = isMusculacao ? 100 + Math.max(0, exCount - 1) * 20 : 120;
      const coins = 50;
      const bossDmg = isMusculacao ? 80 + Math.max(0, exCount - 1) * 20 : 80;
      const cleanActivity =
        input.activityName?.trim() ||
        (isMusculacao ? `${exCount} exercícios` : input.category);
      const type = mapCategoryToWorkoutType(input.category, cleanActivity);
      const intensity = input.intensity || 'Alta';

      playBossAttackHit();
      setBossHit({
        id: `hit-${Date.now()}`,
        amount: bossDmg,
        isCrit: false,
        label: `-${bossDmg} HP`,
        timestamp: Date.now(),
      });

      let newPrTriggered: RecordUnlockPopupData | null = null;
      let extraXp = 0;

      updateActiveUser((user) => {
        let nextRecords = [...user.personalRecords];
        const exercisesWithPr: WorkoutExerciseEntry[] = (input.exercises ?? []).map((ex) => {
          const targetKey = normalizeActivityKey(input.category, ex.name);
          const existingPr = nextRecords.find(
            (pr) =>
              normalizeActivityKey(inferRecordCategory(pr), pr.exercise) === targetKey ||
              pr.exercise.trim().toLowerCase() === ex.name.trim().toLowerCase()
          );
          const isBetter =
            input.countForRecords !== false &&
            isBetterRecordValue(ex.weightKg, 'kg', 'max', existingPr);
          if (isBetter) {
            extraXp += 50;
            const prId = existingPr
              ? existingPr.id
              : `pr-${Date.now()}-${Math.random().toString(36).slice(2, 4)}`;
            const newPr: PersonalRecord = {
              id: prId,
              exercise: ex.name,
              value: `${ex.weightKg} kg`,
              date: today,
              category: input.category,
              unit: 'kg',
              numericValue: ex.weightKg,
              comparisonMode: 'max',
              workoutId: wkId,
            };
            if (existingPr) {
              nextRecords = nextRecords.map((r) => (r.id === existingPr.id ? newPr : r));
            } else {
              nextRecords = [newPr, ...nextRecords];
            }
            newPrTriggered = {
              id: prId,
              activityName: ex.name,
              valueLabel: `${ex.weightKg} kg`,
              xpBonus: 50,
              beatenCount: 1,
            };
          }
          return { ...ex, isNewRecord: isBetter };
        });

        const totalXp = xp + extraXp;
        const kcal = calculateWorkoutCalories(
          type,
          input.durationMinutes,
          intensity,
          user.profile.weightKg
        );

        const newWorkout: Workout = {
          id: wkId,
          type,
          date: today,
          durationMinutes: input.durationMinutes,
          intensity,
          notes: input.notes?.trim() || `${cleanActivity} · ${input.durationMinutes} min`,
          xpEarned: totalXp,
          calories: kcal,
          mode: 'detalhado',
          exercises: exercisesWithPr,
          coinsEarned: coins,
          bossDamage: bossDmg,
          distanceKm: input.distanceKm,
          paceLabel: input.paceLabel,
          roundsCount: input.roundsCount,
          fightType: input.fightType,
          roundDurationMin: input.roundDurationMin,
        };

        const granted = grantXpAtomic(
          {
            ...user,
            coins: (user.coins ?? 0) + coins,
            workouts: [newWorkout, ...user.workouts],
            personalRecords: nextRecords,
          },
          `workout:${wkId}`,
          `Treino Detalhado: ${cleanActivity}`,
          'Força',
          totalXp,
          today
        );

        const ensuredBoss =
          granted.weeklyBoss ??
          createWeeklyBoss(today, 0, granted.rpgBossStage ?? 0);
        const canHitBoss =
          ensuredBoss.mainClass === 'Todas' ||
          granted.profile.characterClass === ensuredBoss.mainClass;
        const nextBoss = canHitBoss
          ? applyCampaignAttackDamage(
              ensuredBoss,
              bossDmg,
              `workout:${wkId}`,
              today,
              `Treino Detalhado: ${cleanActivity}`
            ).updatedBoss
          : ensuredBoss;
        return {
          ...granted,
          weeklyBoss: nextBoss,
        };
      }, { entityType: 'workout', entityId: wkId, action: 'upsert' });

      if (newPrTriggered) {
        setRecordUnlockPopup(newPrTriggered);
      }
      notify(
        `📝 Treino Detalhado registrado! +${xp + extraXp} XP, +${coins} moedas, Boss -${bossDmg} HP${
          extraXp > 0 ? ' · 🏆 Novo PR!' : ''
        }`
      );
    },
    [updateActiveUser, notify]
  );

  const updatePersonalRecord = useCallback(
    (
      prId: string,
      patch: Partial<
        Pick<
          PersonalRecord,
          'exercise' | 'value' | 'date' | 'notes' | 'category' | 'unit' | 'numericValue' | 'comparisonMode'
        >
      >
    ) => {
      updateActiveUser((user) => ({
        ...user,
        personalRecords: user.personalRecords.map((pr) =>
          pr.id === prId ? { ...pr, ...patch } : pr
        ),
      }), { entityType: 'record', entityId: prId, action: 'upsert' });
      notify('Recorde atualizado.');
    },
    [notify, updateActiveUser]
  );

  const deletePersonalRecord = useCallback(
    (prId: string) => {
      updateActiveUser((user) => ({
        ...user,
        personalRecords: user.personalRecords.filter((p) => p.id !== prId),
      }), { entityType: 'record', entityId: prId, action: 'delete' });
      notify('Recorde removido.');
    },
    [notify, updateActiveUser]
  );

  const dismissBossOutcome = useCallback(() => {
    setStore((prev) => {
      const current = prev.users[prev.activeUserId];
      if (!current || !current.pendingBossOutcome) return prev;
      const wasVictory = current.pendingBossOutcome.type === 'victory';
      const attrs = computeAttributes(current, current.profile.characterClass);
      const clsLvl = getClassLevelInfo(
        current.classXp?.[current.profile.characterClass] ?? 0
      ).level;
      const maxPlayerHp = getPlayerMaxHp(clsLvl, attrs.Saúde);
      return {
        ...prev,
        users: {
          ...prev.users,
          [prev.activeUserId]: {
            ...current,
            pendingBossOutcome: null,
            // Next campaign begins automatically on Monday 00:00 (not mid-week)
            rpgPlayerHp: wasVictory ? maxPlayerHp : current.rpgPlayerHp,
          },
        },
      };
    });
  }, []);

  const toggleJoinChallenge = useCallback(
    (challengeId: string) => {
      updateActiveUser((user) => ({
        ...user,
        challenges: user.challenges.map((c) =>
          c.id === challengeId ? { ...c, joined: !c.joined } : c
        ),
      }), { entityType: 'challenge', entityId: challengeId, action: 'upsert' });
    },
    [updateActiveUser]
  );

  const addCustomChallenge = useCallback(
    (title: string, description: string, targetCount: number, unit: string, category: AttributeKey) => {
      const id = `ch-${Date.now()}`;
      updateActiveUser((user) => ({
        ...user,
        challenges: [
          {
            id,
            title,
            description,
            targetCount,
            currentProgress: 0,
            unit,
            xpBonus: 100,
            joined: true,
            completed: false,
            category,
          },
          ...user.challenges,
        ],
      }), { entityType: 'challenge', entityId: id, action: 'upsert' });
      notify('Desafio criado!');
    },
    [notify, updateActiveUser]
  );

  // Profile & Accounts & Backup
  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      const nextClass = patch.characterClass
        ? normalizeCharacterClass(patch.characterClass)
        : undefined;
      let didSwitchClass = false;

      updateActiveUser((user) => {
        const currentClass = user.profile.characterClass;
        const wantsClassChange = Boolean(nextClass) && nextClass !== currentClass;
        didSwitchClass = wantsClassChange;

        // Snapshot current class progress BEFORE switching tasks
        const snapshotProgress = buildUpdatedClassProgress(user, currentClass);

        const nextTasks =
          wantsClassChange && nextClass
            ? replaceClassPresetTasks(
                user.tasks,
                nextClass,
                snapshotProgress[nextClass]?.missionCompletedDates ?? {}
              )
            : user.tasks;

        const targetClass = wantsClassChange && nextClass ? nextClass : currentClass;
        const nextGuildClasses = wantsClassChange
          ? Array.from(
              new Set([...(user.guildClasses ?? []), currentClass, targetClass])
            )
          : getGuildClassesForUser(user);

        const nextUser: ApiceUserData = {
          ...user,
          tasks: nextTasks,
          classProgress: snapshotProgress,
          guildClasses: nextGuildClasses,
          profile: {
            ...user.profile,
            ...patch,
            characterClass: targetClass,
          },
        };

        return {
          ...nextUser,
          classProgress: buildUpdatedClassProgress(nextUser, targetClass),
        };
      }, { entityType: 'profile', entityId: 'profile', action: 'upsert' });

      if (didSwitchClass && nextClass) {
        try {
          localStorage.setItem(CLASS_STORAGE_KEY, nextClass);
        } catch {
          // Safe fallback
        }
        notify(`Classe ${nextClass} ativada! Troca livre sem perder atributos.`);
      } else if (!nextClass) {
        notify('Perfil atualizado.');
      }
    },
    [notify, updateActiveUser]
  );

  const createAccount = useCallback(
    (name: string, characterClass: CharacterClass) => {
      const fresh = createBlankUser(
        name.trim() || 'Novo Usuário',
        normalizeCharacterClass(characterClass)
      );
      setStore((prev) => ({
        ...prev,
        activeUserId: fresh.profile.id,
        users: {
          ...prev.users,
          [fresh.profile.id]: fresh,
        },
      }));
      notify(`Perfil "${fresh.profile.name}" criado e ativado.`);
    },
    [notify]
  );

  const switchAccount = useCallback(
    (userId: string) => {
      setStore((prev) => {
        if (!prev.users[userId]) return prev;
        return { ...prev, activeUserId: userId };
      });
      notify('Conta alternada.');
    },
    [notify]
  );

  const loadDemoData = useCallback(() => {
    updateActiveUser((user) => buildDemoOverlayData(user));
    notify('Dados demonstrativos carregados para exploração.');
  }, [notify, updateActiveUser]);

  const clearDemoData = useCallback(() => {
    updateActiveUser((user) => {
      const clean = createBlankUser(user.profile.name, user.profile.characterClass);
      return {
        ...clean,
        profile: { ...user.profile },
        categories: user.categories.length ? user.categories : [...DEFAULT_CATEGORIES],
      };
    });
    notify('Conta limpa para seus dados reais.');
  }, [notify, updateActiveUser]);

  const exportBackupJson = useCallback((): string => {
    return JSON.stringify(store, null, 2);
  }, [store]);

  const importBackupJson = useCallback(
    (jsonText: string): boolean => {
      try {
        const parsed = JSON.parse(jsonText) as ApiceStorageRoot;
        if (parsed && parsed.users && parsed.activeUserId && parsed.users[parsed.activeUserId]) {
          const migratedUsers: Record<string, ApiceUserData> = {};
          for (const [uid, u] of Object.entries(parsed.users)) {
            migratedUsers[uid] = migrateUserIfNeeded(u);
          }
          setStore({ ...parsed, users: migratedUsers });
          notify('Backup restaurado com sucesso!');
          return true;
        }
        notify('Arquivo de backup inválido.');
        return false;
      } catch {
        notify('Erro ao processar o arquivo de backup.');
        return false;
      }
    },
    [notify]
  );

  const checkInToday = useCallback(() => {
    const today = getTodayISO();
    updateActiveUser((user) => {
      const alreadyDone = (user.consistencyLog[today] ?? 0) > 0;
      if (alreadyDone) {
        notify('Você já registrou presença hoje!');
        return user;
      }
      return grantXpAtomic(
        user,
        `checkin:${today}`,
        'Presença diária (Estou aqui hoje)',
        'Disciplina',
        20,
        today
      );
    }, { entityType: 'profile', entityId: 'checkin', action: 'upsert' });
  }, [notify, updateActiveUser]);

  const buyShopItem = useCallback(
    (item: ShopItem) => {
      let success = false;
      updateActiveUser((user) => {
        const currentCoins = user.coins ?? 0;
        if (currentCoins < item.price) {
          notify(`Moedas insuficientes! Você precisa de ${item.price} moedas.`);
          return user;
        }

        success = true;

        if (item.category === 'potion') {
          const prevInv = user.rpgInventory ?? {
            bandagens: 0,
            bebidasEsportivas: 0,
            marmitasFitness: 0,
            segundosFolegos: 0,
          };
          const nextInv = { ...prevInv };
          if (item.id === 'bandagem') nextInv.bandagens = (nextInv.bandagens ?? 0) + 1;
          if (item.id === 'bebida-esportiva') {
            nextInv.bebidasEsportivas = (nextInv.bebidasEsportivas ?? 0) + 1;
          }
          if (item.id === 'marmita-fitness') {
            nextInv.marmitasFitness = (nextInv.marmitasFitness ?? 0) + 1;
          }
          if (item.id === 'segundo-folego') {
            nextInv.segundosFolegos = (nextInv.segundosFolegos ?? 0) + 1;
          }
          return {
            ...user,
            coins: currentCoins - item.price,
            rpgInventory: nextInv,
          };
        }

        const nextUnlocked = [...(user.unlockedCosmetics ?? [])];
        const nextEquipped = { ...(user.equippedCosmetics ?? {}) };

        if (!nextUnlocked.includes(item.id)) {
          nextUnlocked.push(item.id);
        }
        if (item.category === 'frame') nextEquipped.frame = item.value;
        if (item.category === 'title') nextEquipped.title = item.value;
        if (item.category === 'badge') nextEquipped.badge = item.value;
        if (item.category === 'theme') nextEquipped.theme = item.value;
        if (item.category === 'crown') nextEquipped.hasCrown = true;

        return {
          ...user,
          coins: currentCoins - item.price,
          unlockedCosmetics: nextUnlocked,
          equippedCosmetics: nextEquipped,
        };
      }, { entityType: 'profile', entityId: 'shop', action: 'upsert' });

      if (success) {
        notify(`🎉 Comprou ${item.name}! 🪙`);
      }
      return success;
    },
    [notify, updateActiveUser]
  );

  const buyGlove = useCallback(
    (glove: AtletaGloveItem) => {
      let msg = '';
      let success = false;
      updateActiveUser((user) => {
        if (user.profile.characterClass !== 'Atleta') {
          msg = 'Exclusivo da classe Atleta!';
          return user;
        }
        const atletaLevel = getClassLevelInfo(user.classXp?.Atleta ?? 0).level;
        if (atletaLevel < glove.unlockLevel) {
          msg = `Desbloqueia no Nível ${glove.unlockLevel} da classe Atleta!`;
          return user;
        }
        const owned = Array.isArray(user.ownedGloves) ? user.ownedGloves : [];
        if (owned.includes(glove.id)) {
          success = true;
          msg = `🥊 ${glove.name} equipada!`;
          return {
            ...user,
            equippedGloveId: glove.id,
          };
        }
        const currentCoins = user.coins ?? 0;
        if (currentCoins < glove.price) {
          msg = `Ouro insuficiente! Você precisa de ${glove.price.toLocaleString('pt-BR')} moedas.`;
          return user;
        }
        success = true;
        msg = `🥊 Comprou e equipou ${glove.name}!`;
        return {
          ...user,
          coins: currentCoins - glove.price,
          ownedGloves: [...owned, glove.id],
          equippedGloveId: glove.id,
        };
      }, { entityType: 'profile', entityId: `glove:${glove.id}`, action: 'upsert' });

      if (msg) notify(msg);
      return success;
    },
    [notify, updateActiveUser]
  );

  const equipGlove = useCallback(
    (gloveId: string | null) => {
      let msg = '';
      updateActiveUser((user) => {
        if (gloveId === null) {
          msg = 'Luva desequipada (0% bônus).';
          return {
            ...user,
            equippedGloveId: null,
          };
        }
        if (user.profile.characterClass !== 'Atleta') {
          msg = 'Exclusivo da classe Atleta!';
          return user;
        }
        const glove = getAtletaGloveById(gloveId);
        if (!glove) return user;
        const atletaLevel = getClassLevelInfo(user.classXp?.Atleta ?? 0).level;
        if (atletaLevel < glove.unlockLevel) {
          msg = `Desbloqueia no Nível ${glove.unlockLevel} da classe Atleta!`;
          return user;
        }
        const owned = Array.isArray(user.ownedGloves) ? user.ownedGloves : [];
        if (!owned.includes(gloveId)) {
          msg = 'Você ainda não comprou essa luva.';
          return user;
        }
        msg = `🥊 ${glove.name} equipada!`;
        return {
          ...user,
          equippedGloveId: gloveId,
        };
      }, { entityType: 'profile', entityId: `glove:equip`, action: 'upsert' });

      if (msg) notify(msg);
    },
    [notify, updateActiveUser]
  );

  const useRpgPotion = useCallback(
    (itemId: RpgBattleItemId) => {
      let msg = '';
      updateActiveUser((user) => {
        const inv = {
          bandagens: user.rpgInventory?.bandagens ?? 0,
          bebidasEsportivas: user.rpgInventory?.bebidasEsportivas ?? 0,
          marmitasFitness: user.rpgInventory?.marmitasFitness ?? 0,
          segundosFolegos: user.rpgInventory?.segundosFolegos ?? 0,
        };
        const attrs = computeAttributes(user, user.profile.characterClass);
        const clsLvl = getClassLevelInfo(
          user.classXp?.[user.profile.characterClass] ?? 0
        ).level;
        const maxHp = getPlayerMaxHp(clsLvl, attrs.Saúde);
        const curHp =
          typeof user.rpgPlayerHp === 'number'
            ? Math.min(maxHp, Math.max(0, user.rpgPlayerHp))
            : maxHp;
        const boss = user.weeklyBoss;

        if (itemId === 'bandagem') {
          if (inv.bandagens <= 0) {
            msg = 'Você não tem Bandagem.';
            return user;
          }
          if (curHp <= 0) {
            msg = 'HP zerado! Só Segundo Fôlego pode te reviver.';
            return user;
          }
          if (curHp >= maxHp) {
            msg = 'Seu HP já está cheio!';
            return user;
          }
          const nextHp = Math.min(maxHp, curHp + 30);
          msg = `🩹 Bandagem usada! +${nextHp - curHp} HP (${nextHp}/${maxHp})`;
          return {
            ...user,
            rpgPlayerHp: nextHp,
            rpgInventory: { ...inv, bandagens: inv.bandagens - 1 },
          };
        }

        if (itemId === 'bebida-esportiva') {
          if (inv.bebidasEsportivas <= 0) {
            msg = 'Você não tem Bebida Esportiva.';
            return user;
          }
          if (curHp <= 0) {
            msg = 'HP zerado! Só Segundo Fôlego pode te reviver.';
            return user;
          }
          if (curHp >= maxHp) {
            msg = 'Seu HP já está cheio!';
            return user;
          }
          const nextHp = Math.min(maxHp, curHp + 50);
          msg = `🥤 Bebida Esportiva usada! +${nextHp - curHp} HP (${nextHp}/${maxHp})`;
          return {
            ...user,
            rpgPlayerHp: nextHp,
            rpgInventory: {
              ...inv,
              bebidasEsportivas: inv.bebidasEsportivas - 1,
            },
          };
        }

        if (itemId === 'marmita-fitness') {
          if (inv.marmitasFitness <= 0) {
            msg = 'Você não tem Marmita Fitness.';
            return user;
          }
          if (boss?.marmitaUsedInBattle) {
            msg = '🍱 Só pode usar 1 Marmita Fitness por batalha!';
            return user;
          }
          if (curHp <= 0) {
            msg = 'HP zerado! Só Segundo Fôlego pode te reviver.';
            return user;
          }
          if (curHp >= maxHp) {
            msg = 'Seu HP já está cheio!';
            return user;
          }
          msg = `🍱 Marmita Fitness usada! HP 100% (${maxHp}/${maxHp})`;
          return {
            ...user,
            rpgPlayerHp: maxHp,
            rpgInventory: {
              ...inv,
              marmitasFitness: inv.marmitasFitness - 1,
            },
            weeklyBoss: boss
              ? { ...boss, marmitaUsedInBattle: true }
              : boss,
          };
        }

        // segundo-folego
        if (inv.segundosFolegos <= 0) {
          msg = 'Você não tem Segundo Fôlego.';
          return user;
        }
        if (boss?.segundoFolegoUsedInBattle) {
          msg = '🔥 Só pode usar 1 Segundo Fôlego por batalha!';
          return user;
        }
        if (curHp > 0) {
          msg = '🔥 Segundo Fôlego ativa automaticamente quando seu HP chegar a 0!';
          return user;
        }
        msg = `🔥 Segundo Fôlego ativado! HP 100% (${maxHp}/${maxHp})!`;
        return {
          ...user,
          rpgPlayerHp: maxHp,
          rpgInventory: {
            ...inv,
            segundosFolegos: inv.segundosFolegos - 1,
          },
          weeklyBoss: boss
            ? { ...boss, segundoFolegoUsedInBattle: true }
            : boss,
        };
      }, { entityType: 'profile', entityId: `potion:${itemId}`, action: 'upsert' });

      if (msg) notify(msg);
    },
    [notify, updateActiveUser]
  );

  const equipCosmetic = useCallback(
    (kind: 'frame' | 'title' | 'badge' | 'theme' | 'crown', value?: string) => {
      updateActiveUser((user) => {
        const nextEquipped = { ...(user.equippedCosmetics ?? {}) };
        if (kind === 'crown') {
          nextEquipped.hasCrown = value !== undefined ? Boolean(value) : !nextEquipped.hasCrown;
        } else {
          nextEquipped[kind] = value;
        }
        return {
          ...user,
          equippedCosmetics: nextEquipped,
        };
      }, { entityType: 'profile', entityId: 'cosmetics', action: 'upsert' });
      notify(value ? 'Item equipado com sucesso!' : 'Item desequipado.');
    },
    [notify, updateActiveUser]
  );

  const setDietGoal = useCallback(
    (goal: DietGoalType) => {
      const plan = DIET_PLANS[goal];
      updateActiveUser((user) => {
        const prevDiet = user.diet ?? createDefaultDietData();
        return {
          ...user,
          diet: {
            ...prevDiet,
            goal,
            targetWeightDeltaKg: plan.defaultTargetDeltaKg,
          },
        };
      }, { entityType: 'diet', entityId: 'goal', action: 'upsert' });
      notify(`Plano "${plan.title}" ativado na Dieta!`);
    },
    [notify, updateActiveUser]
  );

  const updateDietSettings = useCallback(
    (patch: {
      goal?: DietGoalType;
      waterGoalMl?: number;
      targetWeightDeltaKg?: number;
    }) => {
      updateActiveUser((user) => {
        const prevDiet = user.diet ?? createDefaultDietData();
        const nextGoal = patch.goal ?? prevDiet.goal;
        const planDefaultDelta = nextGoal ? DIET_PLANS[nextGoal].defaultTargetDeltaKg : undefined;
        const nextDelta =
          patch.targetWeightDeltaKg !== undefined
            ? patch.targetWeightDeltaKg
            : patch.goal && patch.goal !== prevDiet.goal
            ? planDefaultDelta
            : prevDiet.targetWeightDeltaKg;

        return {
          ...user,
          diet: {
            ...prevDiet,
            goal: nextGoal,
            waterGoalMl:
              patch.waterGoalMl !== undefined
                ? Math.max(500, Math.min(8000, Math.round(patch.waterGoalMl)))
                : prevDiet.waterGoalMl,
            targetWeightDeltaKg: nextDelta,
          },
        };
      }, { entityType: 'diet', entityId: 'settings', action: 'upsert' });
      notify('Configurações da dieta atualizadas.');
    },
    [notify, updateActiveUser]
  );

  const addWaterIntake = useCallback(
    (amountMl: number) => {
      const today = getTodayISO();
      let feedback = '';
      updateActiveUser((user) => {
        const prevDiet = user.diet ?? createDefaultDietData();
        const goalMl = prevDiet.waterGoalMl || 3000;
        const currentMl = prevDiet.waterLog[today] ?? 0;
        const nextMl = Math.max(0, currentMl + amountMl);
        const nextDiet = {
          ...prevDiet,
          waterLog: {
            ...prevDiet.waterLog,
            [today]: nextMl,
          },
        };

        const waterKey = `diet-water:${today}`;
        const alreadyCredited = user.xpHistory.some((ev) => ev.sourceKey === waterKey);

        let nextUser: ApiceUserData = {
          ...user,
          diet: nextDiet,
        };

        if (nextMl >= goalMl && !alreadyCredited) {
          nextUser = grantXpAtomic(
            nextUser,
            waterKey,
            `Dieta: Meta de água batida (${(goalMl / 1000).toFixed(1).replace('.0', '')}L)`,
            'Saúde',
            100,
            today
          );
          feedback = '💧 Meta de água batida! +100 XP';
        } else if (nextMl < goalMl && alreadyCredited) {
          nextUser = revokeXpAtomic(nextUser, waterKey);
          feedback = 'Registro de água ajustado.';
        } else if (amountMl > 0) {
          const remaining = Math.max(0, goalMl - nextMl);
          feedback =
            remaining > 0
              ? `+${amountMl}ml registrados · Faltam ${remaining}ml pra bater a meta`
              : `+${amountMl}ml registrados`;
        }

        return nextUser;
      }, { entityType: 'diet', entityId: `water:${today}`, action: 'upsert' });
      if (feedback) notify(feedback);
    },
    [notify, updateActiveUser]
  );

  const logDietMeal = useCallback(
    (input: {
      id?: string;
      date?: string;
      mealType: MealType;
      description: string;
      photoDataUrl?: string;
      hasPhoto?: boolean;
      isHealthy: boolean;
      followedPlan: boolean;
    }) => {
      const date = input.date || getTodayISO();
      const time = getCurrentTimeHHMM();
      const id = input.id || `meal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      let feedback = '';

      updateActiveUser((user) => {
        const prevDiet = user.diet ?? createDefaultDietData();
        const mealSlotKey = `diet-meal:${input.mealType}:${date}`;
        const alreadyCreditedSlot = user.xpHistory.some((ev) => ev.sourceKey === mealSlotKey);
        const qualifiesForReward = input.isHealthy && input.followedPlan;

        const xpEarned = qualifiesForReward && !alreadyCreditedSlot ? 150 : 0;
        const coinsEarned = qualifiesForReward && !alreadyCreditedSlot ? 50 : 0;

        const newMeal: DietMealEntry = {
          id,
          date,
          time,
          mealType: input.mealType,
          description: input.description.trim() || 'Refeição registrada',
          hasPhoto: input.hasPhoto ?? Boolean(input.photoDataUrl),
          isHealthy: input.isHealthy,
          followedPlan: input.followedPlan,
          xpEarned,
          coinsEarned,
        };

        const nextMeals = [newMeal, ...prevDiet.meals];
        let nextClaimed = [...(prevDiet.claimedDietRewards ?? [])];
        let nextCoins = (user.coins ?? 0) + coinsEarned;

        let nextUser: ApiceUserData = {
          ...user,
          coins: nextCoins,
          diet: {
            ...prevDiet,
            meals: nextMeals,
            claimedDietRewards: nextClaimed,
          },
        };

        if (xpEarned > 0) {
          nextUser = grantXpAtomic(
            nextUser,
            mealSlotKey,
            `Refeição saudável: ${newMeal.description}`,
            'Saúde',
            xpEarned,
            date
          );
          feedback = `+${xpEarned} XP e +${coinsEarned} moedas! Refeição registrada.`;
        } else if (qualifiesForReward && alreadyCreditedSlot) {
          feedback = 'Refeição registrada no histórico (recompensa deste horário já coletada hoje).';
        } else {
          feedback = 'Refeição registrada no histórico (0 XP).';
        }

        // Check mission: Registrar todas as refeições (4 slots on date) = 100 XP
        const mealsOnDate = nextMeals.filter((m) => m.date === date);
        const loggedSlots = new Set(mealsOnDate.map((m) => m.mealType));
        if (loggedSlots.size >= 4) {
          const allMealsKey = `diet-all-meals:${date}`;
          if (!nextUser.xpHistory.some((ev) => ev.sourceKey === allMealsKey)) {
            nextUser = grantXpAtomic(
              nextUser,
              allMealsKey,
              'Dieta: Todas as refeições registradas',
              'Saúde',
              100,
              date
            );
            feedback += ' · Missão Todas as refeições (+100 XP)!';
          }
        }

        // Check mission: Seguir o plano em 3 refeições = 150 XP
        const followedSlots = new Set(
          mealsOnDate.filter((m) => m.followedPlan).map((m) => m.mealType)
        );
        if (followedSlots.size >= 3) {
          const plan3Key = `diet-plan-3:${date}`;
          if (!nextUser.xpHistory.some((ev) => ev.sourceKey === plan3Key)) {
            nextUser = grantXpAtomic(
              nextUser,
              plan3Key,
              'Dieta: Seguiu o plano em 3 refeições',
              'Disciplina',
              150,
              date
            );
            feedback += ' · Missão Seguir o plano 3x (+150 XP)!';
          }
        }

        // Check achievement: 30 dias registrando refeição = +500 moedas
        const uniqueDays = new Set(nextMeals.map((m) => m.date)).size;
        if (uniqueDays >= 30 && !nextClaimed.includes('meals_30d')) {
          nextClaimed.push('meals_30d');
          nextUser = {
            ...nextUser,
            coins: (nextUser.coins ?? 0) + 500,
            diet: {
              ...(nextUser.diet ?? prevDiet),
              meals: nextMeals,
              claimedDietRewards: nextClaimed,
            },
          };
          feedback += ' · Conquista: 30 dias registrando refeição (+500 moedas)!';
        }

        return nextUser;
      }, { entityType: 'diet', entityId: id, action: 'upsert' });

      if (feedback) notify(feedback);
    },
    [notify, updateActiveUser]
  );

  const deleteDietMeal = useCallback(
    (mealId: string) => {
      void deletePhotoBlob(mealId);
      updateActiveUser((user) => {
        const prevDiet = user.diet ?? createDefaultDietData();
        const target = prevDiet.meals.find((m) => m.id === mealId);
        if (!target) return user;

        const nextMeals = prevDiet.meals.filter((m) => m.id !== mealId);
        let nextUser: ApiceUserData = {
          ...user,
          coins: Math.max(0, (user.coins ?? 0) - (target.coinsEarned ?? 0)),
          diet: {
            ...prevDiet,
            meals: nextMeals,
          },
        };

        if (target.xpEarned > 0) {
          nextUser = revokeXpAtomic(
            nextUser,
            `diet-meal:${target.mealType}:${target.date}`
          );
        }

        const mealsOnDate = nextMeals.filter((m) => m.date === target.date);
        if (new Set(mealsOnDate.map((m) => m.mealType)).size < 4) {
          nextUser = revokeXpAtomic(nextUser, `diet-all-meals:${target.date}`);
        }
        if (
          new Set(mealsOnDate.filter((m) => m.followedPlan).map((m) => m.mealType))
            .size < 3
        ) {
          nextUser = revokeXpAtomic(nextUser, `diet-plan-3:${target.date}`);
        }

        return nextUser;
      }, { entityType: 'diet', entityId: mealId, action: 'delete' });
      notify('Registro de refeição removido.');
    },
    [notify, updateActiveUser]
  );

  const toggleNoSugarMission = useCallback(
    (date: string = getTodayISO()) => {
      let feedback = '';
      updateActiveUser((user) => {
        const prevDiet = user.diet ?? createDefaultDietData();
        const isDone = prevDiet.noSugarDates.includes(date);
        const key = `diet-nosugar:${date}`;
        const nextDates = isDone
          ? prevDiet.noSugarDates.filter((d) => d !== date)
          : [...prevDiet.noSugarDates, date];

        const baseUser: ApiceUserData = {
          ...user,
          diet: {
            ...prevDiet,
            noSugarDates: nextDates,
          },
        };

        if (isDone) {
          feedback = 'Missão "Sem açúcar / refrigerante" desmarcada (150 XP estornados).';
          return revokeXpAtomic(baseUser, key);
        }
        feedback = '+150 XP · Sem açúcar / refrigerante hoje!';
        return grantXpAtomic(
          baseUser,
          key,
          'Dieta: Sem açúcar / refrigerante hoje',
          'Disciplina',
          150,
          date
        );
      }, { entityType: 'diet', entityId: `nosugar:${date}`, action: 'upsert' });
      if (feedback) notify(feedback);
    },
    [notify, updateActiveUser]
  );

  const logDietWeight = useCallback(
    (weightKg: number, date: string = getTodayISO()) => {
      if (!Number.isFinite(weightKg) || weightKg < 20 || weightKg > 400) return;
      const rounded = Math.round(weightKg * 10) / 10;
      let feedback = `Peso registrado: ${rounded.toFixed(1).replace('.', ',')} kg`;

      updateActiveUser((user) => {
        const prevDiet = user.diet ?? createDefaultDietData();
        const existingIdx = prevDiet.weightLogs.findIndex((w) => w.date === date);
        let nextLogs: DietWeightEntry[];
        if (existingIdx >= 0) {
          nextLogs = prevDiet.weightLogs.map((w, idx) =>
            idx === existingIdx ? { ...w, weightKg: rounded } : w
          );
        } else {
          nextLogs = [
            ...prevDiet.weightLogs,
            {
              id: `wt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              date,
              weightKg: rounded,
            },
          ];
        }
        nextLogs.sort((a, b) => a.date.localeCompare(b.date));

        const initialWeight = nextLogs[0].weightKg;
        const currentWeight = nextLogs[nextLogs.length - 1].weightKg;
        const lostKg = initialWeight - currentWeight;
        const gainedKg = currentWeight - initialWeight;

        const nextClaimed = [...(prevDiet.claimedDietRewards ?? [])];
        let bonusCoins = 0;
        const nextUnlocked = [...(user.unlockedCosmetics ?? [])];
        const unlockedTitles: string[] = [];

        if (lostKg >= 2 && !nextClaimed.includes('loss_2kg')) {
          nextClaimed.push('loss_2kg');
          bonusCoins += 500;
          unlockedTitles.push('Perdeu 2kg (+500 moedas)');
        }
        if (lostKg >= 5 && !nextClaimed.includes('loss_5kg')) {
          nextClaimed.push('loss_5kg');
          bonusCoins += 1000;
          if (!nextUnlocked.includes('title-focado')) {
            nextUnlocked.push('title-focado');
          }
          unlockedTitles.push('Perdeu 5kg (+1.000 moedas + Título "Focado")');
        }
        if (gainedKg >= 3 && !nextClaimed.includes('gain_3kg')) {
          nextClaimed.push('gain_3kg');
          bonusCoins += 1000;
          unlockedTitles.push('Ganhou 3kg de massa (+1.000 moedas)');
        }

        if (unlockedTitles.length > 0) {
          feedback += ` · 🏆 Conquista: ${unlockedTitles.join(' | ')}`;
        }

        return {
          ...user,
          coins: (user.coins ?? 0) + bonusCoins,
          unlockedCosmetics: nextUnlocked,
          profile: {
            ...user.profile,
            weightKg: currentWeight,
          },
          diet: {
            ...prevDiet,
            weightLogs: nextLogs,
            claimedDietRewards: nextClaimed,
          },
        };
      }, { entityType: 'diet', entityId: `weight:${date}`, action: 'upsert' });

      notify(feedback);
    },
    [notify, updateActiveUser]
  );

  const incrementAchievementProgress = useCallback(
    (characterClass: CharacterClass, achievementId: number, delta: number) => {
      const clsKey = characterClass.toLowerCase();
      const key = `${clsKey}-${achievementId}`;
      updateActiveUser(
        (user) => {
          const current = Math.max(0, user.achievementProgress?.[key] ?? 0);
          const nextVal = Math.max(0, current + delta);
          return {
            ...user,
            achievementProgress: {
              ...(user.achievementProgress ?? {}),
              [key]: nextVal,
            },
          };
        },
        { entityType: 'profile', entityId: `ach:${key}`, action: 'upsert' }
      );
    },
    [updateActiveUser]
  );

  const dismissLevelUpCelebration = useCallback(() => {
    setLevelUpQueue((prev) => prev.slice(1));
  }, []);

  const dismissClassLevelUpCelebration = useCallback(() => {
    setClassLevelUpQueue((prev) => prev.slice(1));
  }, []);

  const equipTitle = useCallback(
    (titleId: string) => {
      const def = TITLE_CATALOG.find((t) => t.id === titleId);
      if (!def) return;
      updateActiveUser((user) => {
        const unlocked = getUserUnlockedTitleIds(user);
        if (!unlocked.includes(titleId)) return user;
        return {
          ...user,
          unlockedTitleIds: unlocked,
          equippedTitleId: titleId,
          equippedCosmetics: {
            ...(user.equippedCosmetics ?? {}),
            title: def.name,
          },
        };
      }, { entityType: 'profile', entityId: 'title', action: 'upsert' });
      notify(`👑 Título "${def.name}" equipado!`);
    },
    [notify, updateActiveUser]
  );

  const dismissTitleUnlockPopup = useCallback(() => {
    setStore((prev) => {
      const current = prev.users[prev.activeUserId];
      if (!current || !current.pendingTitleUnlock) return prev;
      return {
        ...prev,
        users: {
          ...prev.users,
          [prev.activeUserId]: {
            ...current,
            pendingTitleUnlock: null,
          },
        },
      };
    });
  }, []);

  const dismissBossCounterattack = useCallback(() => {
    setStore((prev) => {
      const current = prev.users[prev.activeUserId];
      if (!current || !current.pendingBossCounterattack) return prev;
      return {
        ...prev,
        users: {
          ...prev.users,
          [prev.activeUserId]: {
            ...current,
            pendingBossCounterattack: null,
          },
        },
      };
    });
  }, []);

  const dismissLastRpgAttack = useCallback(() => {
    setStore((prev) => {
      const current = prev.users[prev.activeUserId];
      if (!current || (!current.lastRpgAttack && !current.lastBossEscapeMessage)) {
        return prev;
      }
      return {
        ...prev,
        users: {
          ...prev.users,
          [prev.activeUserId]: {
            ...current,
            lastRpgAttack: null,
            lastBossEscapeMessage: null,
          },
        },
      };
    });
  }, []);

  const buySkinItem = useCallback(
    (item: SkinItem): boolean => {
      let success = false;
      updateActiveUser((user) => {
        const req = item.checkRequirement(user);
        if (!req.ok) {
          notify(req.reason || 'Requisito não atingido.');
          return user;
        }
        const coins = user.coins ?? 0;
        if (coins < item.price) {
          notify(`Faltam ${item.price - coins} Moedas.`);
          return user;
        }
        success = true;
        const nextUnlocked = Array.from(
          new Set([...(user.unlockedCosmetics ?? []), item.id])
        );
        const nextEq = { ...(user.equippedCosmetics ?? {}) };
        if (item.slot === 'frame') nextEq.skinFrameId = item.id;
        if (item.slot === 'aura') nextEq.auraId = item.id;
        if (item.slot === 'avatar') nextEq.avatarThemeId = item.id;

        return {
          ...user,
          coins: coins - item.price,
          unlockedCosmetics: nextUnlocked,
          equippedCosmetics: nextEq,
        };
      }, { entityType: 'profile', entityId: `skin:${item.id}`, action: 'upsert' });

      if (success) {
        notify(`✅ Você comprou ${item.name}! Equipada agora.`);
      }
      return success;
    },
    [notify, updateActiveUser]
  );

  const equipSkinItem = useCallback(
    (item: SkinItem) => {
      updateActiveUser((user) => {
        const nextEq = { ...(user.equippedCosmetics ?? {}) };
        if (item.slot === 'frame') nextEq.skinFrameId = item.id;
        if (item.slot === 'aura') nextEq.auraId = item.id;
        if (item.slot === 'avatar') nextEq.avatarThemeId = item.id;
        return {
          ...user,
          equippedCosmetics: nextEq,
        };
      }, { entityType: 'profile', entityId: `skin:${item.id}`, action: 'upsert' });
      notify(`👕 ${item.name} equipada!`);
    },
    [notify, updateActiveUser]
  );

  return {
    store,
    activeUser,
    toast,
    checkInToday,
    incrementAchievementProgress,
    unlockCelebration: unlockQueue[0] ?? null,
    dismissUnlockCelebration,
    levelUpCelebration: levelUpQueue[0] ?? null,
    dismissLevelUpCelebration,
    classLevelUpCelebration: classLevelUpQueue[0] ?? null,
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
    notify,
    toggleTaskCompletion,
    saveTask,
    deleteTask,
    addCustomRoutine,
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
    depositToGoal: guardarNaMeta,
    guardarNaMeta,
    removerDaMeta,
    editarValorMeta,
    addWorkout,
    logWorkoutWithRecord,
    updateWorkout,
    deleteWorkout,
    addPersonalRecord,
    updatePersonalRecord,
    deletePersonalRecord,
    dismissBossOutcome,
    dismissLastRpgAttack,
    executeRpgAttack,
    retryCurrentRpgWave,
    resolveOpeningEnemyTurn,
    toggleJoinChallenge,
    addCustomChallenge,
    createAccount,
    switchAccount,
    loadDemoData,
    clearDemoData,
    exportBackupJson,
    importBackupJson,
    bossHit,
    critFlashAt,
    recordUnlockPopup,
    dismissRecordUnlockPopup,
    logQuickWorkout,
    logDetailedWorkout,
  };
}
