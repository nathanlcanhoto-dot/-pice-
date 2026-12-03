import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ShieldAlert, Sword, X } from 'lucide-react';
import {
  ApiceUserData,
  AttributeKey,
  BossHitAnimationData,
  CharacterClass,
  NavTab,
  RpgAttackBreakdown,
  RpgCampaignEnemyView,
  RpgEnemyTurnHit,
  RpgTargetId,
  UserProfile,
} from '../../types/apice';
import {
  CAMPAIGN_TOTAL_ENEMIES,
  createWeeklyBoss,
  evaluateWeeklyBoss,
  getClassStandardAttackName,
  getGuildClassesForUser,
  getPlayerMaxHp,
  getVisibleQueueEnemies,
  hasCompleteGuildClasses,
} from '../../utils/bossEngine';
import { computeAttributes, getClassLevelInfo } from '../../utils/rpg';
import { getEquippedSkins } from '../../data/titlesAndSkins';
import { useAppSettings } from '../../utils/appSettings';
import { playBossClickGrowl } from '../../utils/feedbackEffects';
import {
  BattlefieldPixelScene,
  ClassAttackEffectOverlay,
  getBiomeForRound,
  PixelBossSprite,
  PixelHeroSprite,
  PixelMinionSprite,
} from './RpgPixelSprites';

interface RpgBattleCardProps {
  user: ApiceUserData;
  todayISO: string;
  bossHit?: BossHitAnimationData | null;
  onExecuteAttack: (
    taskId: string,
    target: RpgTargetId,
    date?: string
  ) => boolean;
  onResolveOpeningEnemyTurn?: (date?: string) => RpgEnemyTurnHit[];
  onUsePotion?: (potionId: 'potion-hp' | 'potion-atk' | 'potion-revive') => void;
  onOpenShop?: () => void;
  onNavigate: (tab: NavTab) => void;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onDismissLastAttack?: () => void;
}

type RoundTransitionPhase = 'idle' | 'run-out' | 'wipe' | 'run-in';

function slotToTargetId(slotIdx: number): RpgTargetId {
  if (slotIdx === 1) return 'minion2';
  if (slotIdx === 2) return 'minion3';
  return 'minion1';
}

function inferActionClass(action: {
  taskId: string;
  category: AttributeKey;
  characterClass?: CharacterClass;
}): CharacterClass {
  if (
    action.characterClass &&
    (['Atleta', 'Empreendedor', 'Estudioso', 'Disciplinado'] as string[]).includes(
      action.characterClass
    )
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

export const RpgBattleCard: React.FC<RpgBattleCardProps> = ({
  user,
  todayISO,
  bossHit = null,
  onExecuteAttack,
  onUsePotion,
  onOpenShop,
  onNavigate,
  onDismissLastAttack,
}) => {
  const { settings } = useAppSettings();

  const attrs = useMemo(() => computeAttributes(user), [user]);
  const activeClass = user.profile.characterClass;
  const activeSkillName = getClassStandardAttackName(activeClass);
  const activeClassLevel = getClassLevelInfo(
    user.classXp?.[activeClass] ?? 0
  ).level;

  const boss =
    user.weeklyBoss ??
    createWeeklyBoss(
      todayISO,
      0,
      user.rpgBossStage ?? 0,
      activeClassLevel,
      attrs.Produtividade
    );

  const maxPlayerHp = getPlayerMaxHp(activeClassLevel, attrs.Saúde);
  const actualPlayerHp = Math.min(
    maxPlayerHp,
    Math.max(0, user.rpgPlayerHp ?? maxPlayerHp)
  );

  const evalData = evaluateWeeklyBoss(boss, todayISO);
  const bossHpPct =
    evalData.maxHp > 0
      ? Math.max(0, Math.min(100, (evalData.remainingHp / evalData.maxHp) * 100))
      : 0;

  const defeatedCount = Math.max(
    0,
    Math.min(CAMPAIGN_TOTAL_ENEMIES, boss.campaignDefeatedCount ?? 0)
  );
  const isFinalBossPhase = defeatedCount >= CAMPAIGN_TOTAL_ENEMIES;
  const currentWaveIndex =
    boss.campaignWaveIndex ?? Math.floor(defeatedCount / 3);
  const visibleWave = useMemo(
    () => getVisibleQueueEnemies(boss, activeClassLevel),
    [boss, activeClassLevel]
  );

  // Actions strictly locked to the mission class
  const actionQueue = useMemo(
    () =>
      (user.rpgActionQueue ?? []).filter(
        (q) => inferActionClass(q) === activeClass
      ),
    [user.rpgActionQueue, activeClass]
  );
  const actionsCount = Math.min(5, actionQueue.length);

  const equippedSkins = getEquippedSkins(user);
  const guildClasses = getGuildClassesForUser(user);
  const hasFullGuild = hasCompleteGuildClasses(user);
  const inv = user.rpgInventory ?? { hpPotions: 0, atkPotions: 0, revives: 0 };

  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [battleHintMessage, setBattleHintMessage] = useState<string | null>(null);
  const [animatingHit, setAnimatingHit] = useState<{
    id: string;
    isImmune: boolean;
    target: RpgTargetId;
    skillName: string;
  } | null>(null);
  const [isResolvingTurn, setIsResolvingTurn] = useState(false);
  const [attackingEnemyTarget, setAttackingEnemyTarget] =
    useState<RpgTargetId | null>(null);
  const [heroHitDisplay, setHeroHitDisplay] = useState<{
    id: string;
    attackerName: string;
  } | null>(null);
  const [displayedHpOverride, setDisplayedHpOverride] = useState<number | null>(
    null
  );

  const [bossClickStamp, setBossClickStamp] = useState(0);
  const lastSeenHitIdRef = useRef<string | null>(null);
  const turnTimersRef = useRef<number[]>([]);

  // Round transition & dynamic biome state (ONLY changes when all 3 minions die after an attack)
  const [displayedWave, setDisplayedWave] = useState<{
    waveIndex: number;
    isFinalBoss: boolean;
  }>({
    waveIndex: currentWaveIndex,
    isFinalBoss: isFinalBossPhase,
  });
  const [transitionPhase, setTransitionPhase] =
    useState<RoundTransitionPhase>('idle');
  const prevWaveRef = useRef<{
    bossId: string;
    waveIndex: number;
    isFinalBoss: boolean;
  }>({
    bossId: boss.bossId,
    waveIndex: currentWaveIndex,
    isFinalBoss: isFinalBossPhase,
  });
  const transitionTimersRef = useRef<number[]>([]);

  const animEnabled = settings.bossAnimationsEnabled;

  const displayedPlayerHp =
    displayedHpOverride !== null ? displayedHpOverride : actualPlayerHp;
  const playerHpPct = Math.max(
    0,
    Math.min(100, Math.round((displayedPlayerHp / maxPlayerHp) * 100))
  );

  const clearTurnTimers = () => {
    for (const id of turnTimersRef.current) {
      window.clearTimeout(id);
    }
    turnTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTurnTimers();
    };
  }, []);

  // Keep selected minion synced to a living minion (defaults to first living minion)
  const effectiveSelectedSlot = useMemo(() => {
    if (visibleWave.length === 0) return 0;
    if (
      selectedSlot !== null &&
      visibleWave[selectedSlot] &&
      visibleWave[selectedSlot].hp > 0
    ) {
      return selectedSlot;
    }
    const firstAlive = visibleWave.findIndex((e) => e.hp > 0);
    return firstAlive >= 0 ? firstAlive : 0;
  }, [selectedSlot, visibleWave]);

  const scheduleEnemySequence = (
    hits: RpgEnemyTurnHit[],
    startDelayMs: number,
    startingHp: number,
    seqKey: string,
    unlockAtEnd: boolean
  ) => {
    let runningHp = startingHp;
    const stepMs = 380;

    hits.forEach((hit, idx) => {
      const hitStart = startDelayMs + idx * stepMs;
      const tHit = window.setTimeout(() => {
        runningHp = Math.max(0, runningHp - hit.damage);
        setAttackingEnemyTarget(hit.targetId);
        setHeroHitDisplay({
          id: `${seqKey}-e-${idx}`,
          attackerName: hit.targetName,
        });
        setDisplayedHpOverride(runningHp);
      }, hitStart);

      const tRelease = window.setTimeout(() => {
        setAttackingEnemyTarget((curr) => (curr === hit.targetId ? null : curr));
      }, hitStart + 260);

      turnTimersRef.current.push(tHit, tRelease);
    });

    const totalEnd = startDelayMs + hits.length * stepMs + 180;
    const tEndSeq = window.setTimeout(() => {
      setHeroHitDisplay(null);
      setAttackingEnemyTarget(null);
      if (unlockAtEnd) {
        setDisplayedHpOverride(null);
        setIsResolvingTurn(false);
      }
    }, totalEnd);
    turnTimersRef.current.push(tEndSeq);
    return totalEnd;
  };

  // ONLY animate when a fresh bossHit is triggered right now by clicking ATACAR
  // (Stale bossHit from before switching tabs is ignored so tab switches never replay turns)
  useEffect(() => {
    if (!bossHit || lastSeenHitIdRef.current === bossHit.id) return;
    if (Date.now() - bossHit.timestamp > 1200) {
      lastSeenHitIdRef.current = bossHit.id;
      return;
    }
    lastSeenHitIdRef.current = bossHit.id;

    const attackData =
      user.lastRpgAttack && user.lastRpgAttack.id === bossHit.id
        ? user.lastRpgAttack
        : user.lastRpgAttack;
    const hitTarget: RpgTargetId =
      attackData?.targetId ??
      (isFinalBossPhase ? 'boss' : slotToTargetId(effectiveSelectedSlot));
    const isImmune = Boolean(bossHit.isImmune);
    const skillName =
      bossHit.classSkillName || attackData?.classSkillName || activeSkillName;

    clearTurnTimers();

    if (isImmune) {
      setAnimatingHit({
        id: bossHit.id,
        isImmune: true,
        target: hitTarget,
        skillName,
      });
      const tClear = window.setTimeout(() => {
        setAnimatingHit((curr) => (curr?.id === bossHit.id ? null : curr));
      }, 850);
      turnTimersRef.current.push(tClear);
      return;
    }

    if (!animEnabled) {
      setAnimatingHit(null);
      setIsResolvingTurn(false);
      setDisplayedHpOverride(null);
      return;
    }

    const firstHits = attackData?.enemyFirstHits ?? [];
    const afterHits = attackData?.enemyTurnHits ?? [];
    const almaHeal = attackData?.almaHealAmount ?? 0;
    const totalEnemyDmg =
      firstHits.reduce((s, h) => s + h.damage, 0) +
      afterHits.reduce((s, h) => s + h.damage, 0);
    const hpBeforeTurn = Math.min(
      maxPlayerHp,
      Math.max(0, actualPlayerHp - almaHeal + totalEnemyDmg)
    );

    setIsResolvingTurn(true);

    if (firstHits.length > 0) {
      // Speed order: Enemies attack FIRST -> then Hero attacks
      setDisplayedHpOverride(hpBeforeTurn);
      const enemiesEndMs = scheduleEnemySequence(
        firstHits,
        60,
        hpBeforeTurn,
        bossHit.id,
        bossHit.amount <= 0
      );

      if (bossHit.amount > 0) {
        const tHeroStart = window.setTimeout(() => {
          setAnimatingHit({
            id: bossHit.id,
            isImmune: false,
            target: hitTarget,
            skillName,
          });
        }, enemiesEndMs + 80);

        const tFinishAll = window.setTimeout(() => {
          setAnimatingHit((curr) => (curr?.id === bossHit.id ? null : curr));
          setDisplayedHpOverride(null);
          setIsResolvingTurn(false);
        }, enemiesEndMs + 720);

        turnTimersRef.current.push(tHeroStart, tFinishAll);
      }
      return;
    }

    // Speed order: Hero attacks FIRST -> then living Enemies counterattack
    setAnimatingHit({
      id: bossHit.id,
      isImmune: false,
      target: hitTarget,
      skillName,
    });

    const tClearHeroSwing = window.setTimeout(() => {
      setAnimatingHit((curr) => (curr?.id === bossHit.id ? null : curr));
    }, 640);
    turnTimersRef.current.push(tClearHeroSwing);

    if (afterHits.length > 0) {
      setDisplayedHpOverride(hpBeforeTurn);
      scheduleEnemySequence(afterHits, 560, hpBeforeTurn, bossHit.id, true);
    } else {
      const tUnlock = window.setTimeout(() => {
        setDisplayedHpOverride(null);
        setIsResolvingTurn(false);
      }, 640);
      turnTimersRef.current.push(tUnlock);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bossHit]);

  // Only trigger scenario transition when the current 3-minion battle wave is cleared
  useEffect(() => {
    const clearTransitionTimers = () => {
      for (const id of transitionTimersRef.current) {
        window.clearTimeout(id);
      }
      transitionTimersRef.current = [];
    };

    const prev = prevWaveRef.current;
    const sameBoss = prev.bossId === boss.bossId;
    const advancedWave =
      sameBoss &&
      (currentWaveIndex > prev.waveIndex ||
        (isFinalBossPhase && !prev.isFinalBoss));

    prevWaveRef.current = {
      bossId: boss.bossId,
      waveIndex: currentWaveIndex,
      isFinalBoss: isFinalBossPhase,
    };

    if (!advancedWave || !animEnabled) {
      clearTransitionTimers();
      setTransitionPhase('idle');
      setDisplayedWave({
        waveIndex: currentWaveIndex,
        isFinalBoss: isFinalBossPhase,
      });
      return;
    }

    clearTransitionTimers();
    setSelectedSlot(null);

    // Wait briefly so the class attack finishes before hero runs into the next scenario
    const tRunOut = window.setTimeout(() => {
      setTransitionPhase('run-out');
    }, 440);

    const tWipe = window.setTimeout(() => {
      setTransitionPhase('wipe');
    }, 780);

    const tSwap = window.setTimeout(() => {
      setDisplayedWave({
        waveIndex: currentWaveIndex,
        isFinalBoss: isFinalBossPhase,
      });
    }, 940);

    const tRunIn = window.setTimeout(() => {
      setTransitionPhase('run-in');
    }, 1100);

    const tEnd = window.setTimeout(() => {
      setTransitionPhase('idle');
    }, 1500);

    transitionTimersRef.current = [tRunOut, tWipe, tSwap, tRunIn, tEnd];
    return clearTransitionTimers;
  }, [animEnabled, boss.bossId, currentWaveIndex, isFinalBossPhase]);

  const currentBiome = getBiomeForRound(
    displayedWave.waveIndex,
    displayedWave.isFinalBoss
  );

  const isAttacking = Boolean(animatingHit && !animatingHit.isImmune);
  const isHeroHit = Boolean(heroHitDisplay);
  const isTransitioning = transitionPhase !== 'idle';
  const isRunning = transitionPhase === 'run-out' || transitionPhase === 'run-in';
  const latestAttack: RpgAttackBreakdown | null = user.lastRpgAttack ?? null;
  const activeSelectedEnemy = visibleWave[effectiveSelectedSlot] ?? null;

  const handlePressAtacar = () => {
    if (isResolvingTurn || isTransitioning) {
      return;
    }
    if (actualPlayerHp <= 0) {
      setBattleHintMessage(
        '💀 HP zerado! Use ou compre um Revive na Loja.'
      );
      return;
    }
    if (boss.status === 'defeated') {
      setBattleHintMessage('Boss derrotado!');
      return;
    }
    if (actionsCount === 0) {
      setBattleHintMessage(
        `Sem ataques de ${activeClass} (0/5)! Complete missões de ${activeClass} na Rotina.`
      );
      return;
    }
    setBattleHintMessage(null);
    const activeTarget: RpgTargetId = isFinalBossPhase
      ? 'boss'
      : slotToTargetId(effectiveSelectedSlot);
    onExecuteAttack(actionQueue[0]?.taskId ?? '', activeTarget, todayISO);
  };

  const heroMotionAnimate = (() => {
    if (transitionPhase === 'run-out') {
      return { x: 260, y: [0, -6, 0, -6, 0], opacity: 0.95 };
    }
    if (transitionPhase === 'wipe') {
      return { x: -180, y: 0, opacity: 0 };
    }
    if (transitionPhase === 'run-in') {
      return { x: [-170, 0], y: [0, -5, 0, -3, 0], opacity: 1 };
    }
    if (isHeroHit && animEnabled) {
      return { x: [0, -6, 5, -4, 0], y: 0, opacity: [1, 0.72, 1] };
    }
    if (isAttacking && animEnabled) {
      const dashDist =
        activeClass === 'Estudioso' || activeClass === 'Empreendedor' ? 32 : 76;
      return { x: [0, dashDist, dashDist * 0.7, 0], y: [0, -6, 0], opacity: 1 };
    }
    if (animEnabled) {
      return { x: 0, y: [0, -3, 0], opacity: 1 };
    }
    return { x: 0, y: 0, opacity: 1 };
  })();

  const heroMotionTransition = (() => {
    if (transitionPhase === 'run-out') {
      return { duration: 0.34, ease: 'easeIn' as const };
    }
    if (transitionPhase === 'wipe') {
      return { duration: 0.05 };
    }
    if (transitionPhase === 'run-in') {
      return { duration: 0.4, ease: 'easeOut' as const };
    }
    if (isHeroHit) {
      return { duration: 0.26, ease: 'easeOut' as const };
    }
    if (isAttacking) {
      return { duration: 0.46, ease: 'easeOut' as const };
    }
    return { duration: 1.9, repeat: Infinity, ease: 'easeInOut' as const };
  })();

  const enemyContainerAnimate = (() => {
    if (transitionPhase === 'run-out' || transitionPhase === 'wipe') {
      return { x: 36, opacity: 0, scale: 0.92 };
    }
    if (transitionPhase === 'run-in') {
      return { x: [48, 0], opacity: [0, 1], scale: 1 };
    }
    return { x: 0, opacity: 1, scale: 1 };
  })();

  const renderMinionSlot = (enemy: RpgCampaignEnemyView, slotIdx: number) => {
    const isAlive = enemy.hp > 0;
    const isSelected = isAlive && effectiveSelectedSlot === slotIdx;
    const targetId = slotToTargetId(slotIdx);
    const hpPct =
      enemy.maxHp > 0
        ? Math.max(0, Math.min(100, Math.round((enemy.hp / enemy.maxHp) * 100)))
        : 0;
    const isHitHere =
      animatingHit?.target === targetId && Boolean(animatingHit);
    const isThisEnemyAttacking =
      isAlive && attackingEnemyTarget === targetId && animEnabled;

    return (
      <button
        key={enemy.index}
        type="button"
        disabled={!isAlive || isResolvingTurn}
        onClick={() => {
          if (!isAlive || isResolvingTurn) return;
          setBattleHintMessage(null);
          setSelectedSlot(slotIdx);
        }}
        className={`relative flex flex-col items-center px-1 py-0.5 rounded-lg transition-all focus:outline-none ${
          !isAlive
            ? 'opacity-35 grayscale cursor-default'
            : isThisEnemyAttacking
            ? 'ring-2 ring-red-400 bg-red-500/20 shadow-[0_0_12px_rgba(248,113,113,0.65)]'
            : isSelected
            ? 'ring-2 ring-[#FFE135] bg-[#FFE135]/15 shadow-[0_0_12px_rgba(250,204,21,0.55)] cursor-pointer'
            : 'opacity-90 hover:opacity-100 hover:bg-white/5 cursor-pointer'
        }`}
        title={
          isAlive
            ? `Selecionar ${enemy.name} (${enemy.hp}/${enemy.maxHp} HP)`
            : `${enemy.name} derrotado`
        }
      >
        {/* Target arrow */}
        {isSelected && !isTransitioning && !isThisEnemyAttacking && (
          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 font-pixel text-[7px] text-[#FFE135] pixel-outline animate-bounce">
            ▼
          </span>
        )}

        {/* Overhead Full Name (NO TRUNCATION) + Smooth HP Bar + Small HP Text */}
        <div className="flex flex-col items-center mb-0.5 w-[78px] sm:w-[92px]">
          <span
            className={`font-pixel-vt text-[9px] sm:text-[10px] leading-[1.05] text-center whitespace-normal break-words w-full pixel-outline ${
              isThisEnemyAttacking
                ? 'text-red-300'
                : isSelected
                ? 'text-[#FFE135]'
                : 'text-white'
            }`}
          >
            {enemy.name}
          </span>
          <div className="w-[62px] sm:w-[70px] flex items-center gap-1 mt-0.5">
            <div className="relative h-[4px] flex-1 rounded-[1px] border border-[#091224] bg-[#101D17] overflow-hidden">
              <motion.div
                initial={false}
                animate={{ width: `${hpPct}%` }}
                transition={{ duration: 0.65, ease: 'easeOut' }}
                className="h-full bg-gradient-to-b from-[#65ED82] to-[#1A7A30]"
              />
            </div>
            <span className="font-pixel-vt text-[9px] leading-none text-white/95 pixel-outline shrink-0">
              {enemy.hp}
            </span>
          </div>
        </div>

        {/* Minion Sprite */}
        <motion.div
          animate={
            isThisEnemyAttacking
              ? { x: [0, -18, 0], y: [0, -4, 0] }
              : isHitHere && !animatingHit?.isImmune && animEnabled
              ? { x: [0, 6, -6, 4, -2, 0] }
              : isSelected && animEnabled
              ? { y: [0, -2, 0] }
              : { y: 0 }
          }
          transition={
            isThisEnemyAttacking
              ? { duration: 0.28 }
              : isHitHere
              ? { duration: 0.34 }
              : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          <PixelMinionSprite
            typeIndex={enemy.typeIndex}
            label={enemy.name}
            isHit={Boolean(isHitHere && !animatingHit?.isImmune)}
            defeated={!isAlive}
          />
        </motion.div>
      </button>
    );
  };

  const hasAnyPotionsOrBuff =
    inv.hpPotions > 0 ||
    inv.atkPotions > 0 ||
    inv.revives > 0 ||
    Boolean(user.rpgAtkBuffActive) ||
    actualPlayerHp <= 0;

  return (
    <section
      className={`relative overflow-hidden rounded-2xl border transition-all p-2.5 sm:p-3.5 space-y-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_10px_28px_rgba(6,16,34,0.6)] ${
        equippedSkins.aura.cardAuraClass ||
        'border-[#438DFF]/55 bg-gradient-to-br from-[#0A1628] via-[#0D1E38] to-[#081426]'
      }`}
    >
      {/* 16:9 HORIZONTAL PIXEL BATTLEFIELD (CLEAN TOP — NO TEXT ON TOP, NO FLOATING DAMAGE) */}
      <BattlefieldPixelScene
        biome={currentBiome}
        className="w-full h-[188px] sm:h-[214px]"
      >
        {/* Class-specific Standard Attack Visual Effect Overlay */}
        {isAttacking && animEnabled && animatingHit && (
          <ClassAttackEffectOverlay
            attackId={animatingHit.id}
            characterClass={activeClass}
            targetId={animatingHit.target}
          />
        )}

        {/* Fast RPG Curtain Wipe Overlay between 3-Minion Waves */}
        <AnimatePresence>
          {transitionPhase === 'wipe' && (
            <motion.div
              key={`wipe-${currentWaveIndex}`}
              initial={{ x: '-105%' }}
              animate={{ x: ['-105%', '0%', '105%'] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.36, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-gradient-to-r from-[#071120] via-[#1E3A8A] to-[#071120] border-x-2 border-[#93C5FD]"
            >
              <span className="font-pixel text-[10px] sm:text-xs text-[#FFE135] pixel-outline-thick tracking-widest uppercase">
                {isFinalBossPhase ? 'BOSS FINAL!' : 'NOVO CENÁRIO!'}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="h-full w-full px-2 py-2 sm:px-4 sm:py-2.5 flex items-center justify-between gap-1.5 min-h-0">
          {/* LEFT SIDE: HERO WITH THIN OVERHEAD HP BAR ALIGNED ABOVE SPRITE */}
          <div className="relative flex flex-col items-center justify-center pl-0.5 sm:pl-3 shrink-0">
            <div className="flex flex-col items-center mb-0.5 w-[74px] sm:w-[88px]">
              <div className="font-pixel text-[7px] sm:text-[8px] text-white pixel-outline tracking-wide truncate max-w-full">
                {user.profile.name.toUpperCase()}
              </div>
              <div className="w-full flex items-center gap-1 mt-0.5">
                <div className="relative h-[5px] flex-1 rounded-[2px] border border-[#091224] bg-[#101D17] overflow-hidden shadow">
                  <motion.div
                    initial={false}
                    animate={{ width: `${playerHpPct}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className={`h-full ${
                      actualPlayerHp <= 0
                        ? 'bg-red-600'
                        : 'bg-gradient-to-b from-[#65ED82] to-[#1A7A30]'
                    }`}
                  />
                </div>
                <span className="font-pixel-vt text-[10px] leading-none text-white pixel-outline shrink-0">
                  {displayedPlayerHp}/{maxPlayerHp}
                </span>
              </div>
            </div>

            <motion.div
              animate={heroMotionAnimate}
              transition={heroMotionTransition}
            >
              <PixelHeroSprite
                avatarUrl={user.profile.avatarUrl}
                userName={user.profile.name}
                characterClass={activeClass}
                isAttacking={isAttacking}
                isRunning={isRunning}
                facing="right"
              />
            </motion.div>
          </div>

          {/* WIDE OPEN CENTER FOR ATTACK ANIMATION */}
          <div className="flex-1 min-w-[10px]" aria-hidden="true" />

          {/* RIGHT SIDE: STAGGERED 3 MINIONS (SELECTABLE) OR FINAL BOSS */}
          <motion.div
            animate={enemyContainerAnimate}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="flex items-center justify-end pr-0.5 sm:pr-2 shrink-0 min-h-0"
          >
            {boss.status === 'defeated' ? (
              <div className="flex flex-col items-center justify-center text-center gap-0.5">
                <div className="font-pixel text-[8px] sm:text-[9px] text-[#FFE135] pixel-outline">
                  BOSS DERROTADO!
                </div>
                <PixelBossSprite
                  bossId={boss.bossId}
                  bossName={boss.bossName}
                  isHit={false}
                  defeated
                  facing="left"
                  sizeClass="w-12 h-12 sm:w-14 sm:h-14"
                />
              </div>
            ) : isFinalBossPhase ? (
              <button
                type="button"
                onClick={() => {
                  playBossClickGrowl();
                  setBossClickStamp(Date.now());
                }}
                className="relative flex flex-col items-center focus:outline-none"
                title={`${boss.bossName} - Boss Final`}
              >
                {/* Boss Overhead Full Name + Smooth HP Bar + Small HP Text */}
                <div className="flex flex-col items-center mb-1 w-[104px] sm:w-[126px]">
                  <div className="font-pixel text-[7px] sm:text-[8px] text-[#FF7D7D] pixel-outline leading-tight text-center whitespace-normal break-words w-full">
                    {boss.bossName.toUpperCase()}
                  </div>
                  <div className="w-[92px] sm:w-[108px] flex items-center gap-1 mt-0.5">
                    <div className="relative h-[5px] flex-1 rounded-[2px] border border-[#091224] bg-[#101D17] overflow-hidden shadow">
                      <motion.div
                        initial={false}
                        animate={{ width: `${bossHpPct}%` }}
                        transition={{ duration: 0.65, ease: 'easeOut' }}
                        className="h-full bg-gradient-to-b from-[#65ED82] to-[#1A7A30]"
                      />
                    </div>
                    <span className="font-pixel-vt text-[10px] leading-none text-white pixel-outline shrink-0">
                      {evalData.remainingHp}/{evalData.maxHp}
                    </span>
                  </div>
                </div>

                <motion.div
                  animate={
                    attackingEnemyTarget === 'boss' && animEnabled
                      ? { x: [0, -24, 0], y: [0, -5, 0] }
                      : animatingHit?.target === 'boss' &&
                        !animatingHit.isImmune &&
                        animEnabled
                      ? { x: [0, 7, -7, 5, -3, 0], scale: [1, 0.94, 1.04, 1] }
                      : bossClickStamp > 0 && animEnabled
                      ? { scale: [1, 1.07, 0.97, 1] }
                      : animEnabled
                      ? { y: [0, -3, 0] }
                      : { y: 0 }
                  }
                  transition={
                    attackingEnemyTarget === 'boss'
                      ? { duration: 0.28 }
                      : animatingHit?.target === 'boss'
                      ? { duration: 0.34 }
                      : bossClickStamp > 0 && Date.now() - bossClickStamp < 420
                      ? { duration: 0.25 }
                      : { duration: 2.1, repeat: Infinity, ease: 'easeInOut' }
                  }
                >
                  <PixelBossSprite
                    bossId={boss.bossId}
                    bossName={boss.bossName}
                    isHit={Boolean(
                      animatingHit?.target === 'boss' && !animatingHit.isImmune
                    )}
                    defeated={false}
                    facing="left"
                    sizeClass="w-12 h-12 sm:w-15 sm:h-15"
                  />
                </motion.div>
              </button>
            ) : (
              /* Staggered V-Formation: Front minion + 2 Back minions */
              <div className="flex items-center gap-1 sm:gap-2.5">
                {visibleWave[0] && (
                  <div className="flex items-center">
                    {renderMinionSlot(visibleWave[0], 0)}
                  </div>
                )}
                {(visibleWave[1] || visibleWave[2]) && (
                  <div className="flex flex-col items-center justify-center gap-1.5 sm:gap-2">
                    {visibleWave[1] && renderMinionSlot(visibleWave[1], 1)}
                    {visibleWave[2] && renderMinionSlot(visibleWave[2], 2)}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
      </BattlefieldPixelScene>

      {/* Semana 7 CAOS FINAL Guild Shield Mini Strip if applicable */}
      {evalData.isFinalChaos && (
        <div className="rpg-maker-window rounded-[3px] px-2.5 py-1 flex items-center justify-between gap-2 text-[10px] text-[#FEF08A]">
          <span className="inline-flex items-center gap-1 font-bold truncate">
            <ShieldAlert className="w-3 h-3 shrink-0" />
            {hasFullGuild ? 'Escudo quebrado (100%)' : 'Escudo 50%: use as 4 classes'}
          </span>
          <span className="font-pixel-vt text-xs shrink-0">{guildClasses.length}/4</span>
        </div>
      )}

      {/* COMPACT 1-LINE BATTLE STATUS BOX (NO DAMAGE POP-UPS) */}
      <div className="rpg-maker-window rounded-[3px] px-2.5 py-1.5 min-h-[34px] flex items-center justify-between gap-2">
        {isAttacking && animatingHit ? (
          <div className="font-pixel-vt text-[15px] leading-tight text-[#FFE135] pixel-outline truncate">
            ▶ ✨ {activeClass} usou {animatingHit.skillName}!
          </div>
        ) : heroHitDisplay ? (
          <div className="font-pixel-vt text-[15px] leading-tight text-[#FF7D7D] pixel-outline truncate">
            ▶ ⚔️ {heroHitDisplay.attackerName} atacou!
          </div>
        ) : battleHintMessage ? (
          <div className="font-pixel-vt text-[15px] leading-tight text-amber-300 pixel-outline truncate">
            ▶ {battleHintMessage}
          </div>
        ) : actualPlayerHp <= 0 ? (
          <div className="flex items-center justify-between w-full gap-2">
            <span className="font-pixel-vt text-[15px] leading-tight text-[#FF6B6B] pixel-outline">
              ▶ 💀 HP zerado! Use ou compre um Revive na Loja.
            </span>
            {onOpenShop && (
              <button
                type="button"
                onClick={onOpenShop}
                className="font-pixel-vt text-[14px] leading-none text-amber-300 underline shrink-0"
              >
                Loja →
              </button>
            )}
          </div>
        ) : user.lastBossEscapeMessage ? (
          <>
            <div className="font-pixel-vt text-[15px] leading-tight text-[#FF6B6B] pixel-outline truncate">
              ▶ {user.lastBossEscapeMessage}
            </div>
            {onDismissLastAttack && (
              <button
                type="button"
                onClick={onDismissLastAttack}
                aria-label="Fechar aviso"
                className="text-white/75 hover:text-white p-0.5 shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </>
        ) : latestAttack?.immune ? (
          <>
            <div className="font-pixel-vt text-[15px] leading-tight min-w-0 truncate">
              <span className="text-[#FF6B6B] pixel-outline">
                ▶ 🛡️ Imune! Troque para {boss.mainClass} (ataque mantido)
              </span>
            </div>
            {onDismissLastAttack && (
              <button
                type="button"
                onClick={onDismissLastAttack}
                aria-label="Fechar aviso de imunidade"
                className="text-white/75 hover:text-white p-0.5 shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </>
        ) : (latestAttack?.almaHealAmount ?? 0) > 0 ? (
          <>
            <div className="font-pixel-vt text-[15px] leading-tight min-w-0 truncate text-emerald-300 pixel-outline">
              ▶ 💚 Alma dos Minions: +6% HP restaurado!
            </div>
            {onDismissLastAttack && (
              <button
                type="button"
                onClick={onDismissLastAttack}
                aria-label="Fechar aviso"
                className="text-white/75 hover:text-white p-0.5 shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </>
        ) : boss.status === 'defeated' ? (
          <div className="font-pixel-vt text-[15px] leading-tight text-emerald-300 pixel-outline">
            ▶ Vitória! Todos os inimigos e o Boss foram derrotados.
          </div>
        ) : actionsCount === 0 ? (
          <div className="flex items-center justify-between w-full gap-2">
            <span className="font-pixel-vt text-[15px] leading-tight text-white pixel-outline truncate">
              ▶ Complete missões de {activeClass} na Rotina para ganhar ataques
            </span>
            <button
              type="button"
              onClick={() => onNavigate('routine')}
              className="font-pixel-vt text-[14px] leading-none text-[#93C5FD] underline shrink-0"
            >
              Rotina →
            </button>
          </div>
        ) : (
          <div className="font-pixel-vt text-[15px] leading-tight text-white pixel-outline truncate">
            ▶ {activeSkillName} · Alvo:{' '}
            {activeSelectedEnemy ? activeSelectedEnemy.name : boss.bossName}
          </div>
        )}
      </div>

      {/* QUICK POTIONS BAR (ONLY SHOWN WHEN PLAYER HAS POTIONS, BUFF ACTIVE, OR 0 HP) */}
      {hasAnyPotionsOrBuff && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {user.rpgAtkBuffActive && (
            <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 font-semibold">
              ⚔️ Dano 2x Ativo
            </span>
          )}
          {inv.hpPotions > 0 && onUsePotion && actualPlayerHp > 0 && actualPlayerHp < maxPlayerHp && (
            <button
              type="button"
              onClick={() => onUsePotion('potion-hp')}
              disabled={isResolvingTurn}
              className="px-2 py-0.5 rounded bg-emerald-600/25 border border-emerald-400/50 text-emerald-200 hover:bg-emerald-600/40 font-semibold"
            >
              🧪 Vida ({inv.hpPotions})
            </button>
          )}
          {inv.atkPotions > 0 && onUsePotion && !user.rpgAtkBuffActive && actualPlayerHp > 0 && (
            <button
              type="button"
              onClick={() => onUsePotion('potion-atk')}
              disabled={isResolvingTurn}
              className="px-2 py-0.5 rounded bg-orange-600/25 border border-orange-400/50 text-orange-200 hover:bg-orange-600/40 font-semibold"
            >
              ⚔️ Poção Atk ({inv.atkPotions})
            </button>
          )}
          {inv.revives > 0 && onUsePotion && actualPlayerHp <= 0 && (
            <button
              type="button"
              onClick={() => onUsePotion('potion-revive')}
              className="px-2 py-0.5 rounded bg-pink-600/30 border border-pink-400/60 text-pink-100 hover:bg-pink-600/45 font-bold"
            >
              💖 Usar Revive ({inv.revives})
            </button>
          )}
        </div>
      )}

      {/* ATACAR BUTTON SHOWING CLASS ATTACK NAME + "Ataques: X/5" */}
      <button
        type="button"
        disabled={isResolvingTurn || isTransitioning}
        onClick={handlePressAtacar}
        className={`w-full min-h-[44px] border-2 border-white bg-gradient-to-r from-[#F97316] via-[#EA580C] to-[#DC2626] hover:from-[#FB923C] hover:to-[#EF4444] active:scale-[0.99] transition-all shadow-[0_0_0_2px_#091330,0_4px_16px_rgba(234,88,12,0.45)] flex items-center justify-center gap-2.5 px-3 ${
          isResolvingTurn ||
          isTransitioning ||
          boss.status === 'defeated' ||
          actionsCount === 0 ||
          actualPlayerHp <= 0
            ? 'opacity-80 cursor-not-allowed'
            : ''
        }`}
      >
        <Sword className="w-4 h-4 text-[#FFE135]" />
        <span className="font-pixel text-[10px] sm:text-xs text-white pixel-outline tracking-wider truncate">
          {isResolvingTurn
            ? `${activeSkillName.toUpperCase()}...`
            : `ATACAR · ${activeSkillName} (${actionsCount}/5)`}
        </span>
      </button>
    </section>
  );
};
