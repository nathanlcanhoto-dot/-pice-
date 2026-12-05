import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Lock, ShieldAlert } from 'lucide-react';
import {
  ApiceUserData,
  AtletaSkillId,
  BossHitAnimationData,
  CharacterClass,
  NavTab,
  RpgAttackBreakdown,
  RpgBattleItemId,
  RpgCampaignEnemyView,
  RpgEnemyTurnHit,
  RpgTargetId,
  UserProfile,
} from '../../types/apice';
import {
  ATLETA_SKILLS,
  CAMPAIGN_TOTAL_ENEMIES,
  MAX_RPG_PP,
  createWeeklyBoss,
  evaluateWeeklyBoss,
  getAtletaSkillById,
  getClassStandardAttackName,
  getGuildClassesForUser,
  getPlayerMaxHp,
  getVisibleQueueEnemies,
  hasCompleteGuildClasses,
} from '../../utils/bossEngine';
import { computeAttributes, getClassLevelInfo } from '../../utils/rpg';
import { playBossAttackHit } from '../../utils/feedbackEffects';
import {
  BattlefieldPixelScene,
  ClassAttackEffectOverlay,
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
    date?: string,
    skillId?: AtletaSkillId
  ) => boolean;
  onRetryBattle?: () => void;
  onResolveOpeningEnemyTurn?: (date?: string) => RpgEnemyTurnHit[];
  onUsePotion?: (itemId: RpgBattleItemId) => void;
  onOpenShop?: () => void;
  onNavigate: (tab: NavTab) => void;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onDismissLastAttack?: () => void;
  onOpenCharacterModal?: () => void;
}

type RoundTransitionPhase = 'idle' | 'run-out' | 'wipe' | 'run-in';

interface PreTurnSnapshot {
  playerHp: number;
  enemies: RpgCampaignEnemyView[];
  bossRemainingHp: number;
  isFinalBoss: boolean;
  waveIndex: number;
}

function slotToTargetId(slotIdx: number): RpgTargetId {
  if (slotIdx === 1) return 'minion2';
  if (slotIdx === 2) return 'minion3';
  return 'minion1';
}

const HERO_ATTACK_MS = 780;
const IMPACT_DELAY_MS = 230;
const ENEMY_STEP_MS = 580;
const ENEMY_IMPACT_DELAY_MS = 210;
const ENEMY_RETURN_MS = 500;

export const RpgBattleCard: React.FC<RpgBattleCardProps> = ({
  user,
  todayISO,
  bossHit = null,
  onExecuteAttack,
  onRetryBattle,
  onUsePotion,
  onOpenCharacterModal,
}) => {
  const activeClass = user.profile.characterClass;
  const attrs = useMemo(() => computeAttributes(user, activeClass), [user, activeClass]);
  const activeClassLevel = getClassLevelInfo(user.classXp?.[activeClass] ?? 0).level;

  const boss =
    user.weeklyBoss ??
    createWeeklyBoss(
      todayISO,
      0,
      user.rpgBossStage ?? 0,
      activeClassLevel,
      attrs.Produtividade
    );

  // Cenário e ataques pertencem à classe exigida pela fase atual
  const stageRequiredClass: CharacterClass =
    boss.mainClass && boss.mainClass !== 'Todas' ? boss.mainClass : activeClass;
  const stageSkillName = getClassStandardAttackName(stageRequiredClass);
  const stageClassLevel = getClassLevelInfo(
    user.classXp?.[stageRequiredClass] ?? 0
  ).level;

  const currentPp =
    user.rpgPpDate === todayISO
      ? Math.max(0, Math.min(MAX_RPG_PP, user.rpgPp ?? 0))
      : 0;
  const ppBarPct = Math.round((currentPp / MAX_RPG_PP) * 100);

  const maxPlayerHp = getPlayerMaxHp(activeClassLevel, attrs.Saúde);
  const actualPlayerHp = Math.min(
    maxPlayerHp,
    Math.max(0, user.rpgPlayerHp ?? maxPlayerHp)
  );

  const evalData = evaluateWeeklyBoss(boss, todayISO);

  const defeatedCount = Math.max(
    0,
    Math.min(CAMPAIGN_TOTAL_ENEMIES, boss.campaignDefeatedCount ?? 0)
  );
  const isFinalBossPhase = defeatedCount >= CAMPAIGN_TOTAL_ENEMIES;
  const currentWaveIndex = boss.campaignWaveIndex ?? Math.floor(defeatedCount / 3);
  const visibleWave = useMemo(
    () => getVisibleQueueEnemies(boss, activeClassLevel),
    [boss, activeClassLevel]
  );

  const guildClasses = getGuildClassesForUser(user);
  const hasFullGuild = hasCompleteGuildClasses(user);
  const inv = {
    bandagens: user.rpgInventory?.bandagens ?? 0,
    bebidasEsportivas: user.rpgInventory?.bebidasEsportivas ?? 0,
    marmitasFitness: user.rpgInventory?.marmitasFitness ?? 0,
    segundosFolegos: user.rpgInventory?.segundosFolegos ?? 0,
  };

  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [battleHintMessage, setBattleHintMessage] = useState<string | null>(null);
  const [animatingHit, setAnimatingHit] = useState<{
    id: string;
    isImmune: boolean;
    target: RpgTargetId;
    skillName: string;
    skillId?: AtletaSkillId | null;
    amount: number;
    isCrit: boolean;
    hasLanded: boolean;
    isCounterattack: boolean;
  } | null>(null);
  const [impactedTarget, setImpactedTarget] = useState<RpgTargetId | null>(null);
  const [isResolvingTurn, setIsResolvingTurn] = useState(false);
  const [attackingEnemyTarget, setAttackingEnemyTarget] =
    useState<RpgTargetId | null>(null);
  const [enemyAttackerNotice, setEnemyAttackerNotice] = useState<{
    name: string;
    isFirstStrike: boolean;
  } | null>(null);
  const [heroHitDisplay, setHeroHitDisplay] = useState<{
    id: string;
    attackerName: string;
    damage: number;
  } | null>(null);
  const [reviveBannerMessage, setReviveBannerMessage] = useState<string | null>(null);
  const [displayedHpOverride, setDisplayedHpOverride] = useState<number | null>(null);
  const [displayedBossHpOverride, setDisplayedBossHpOverride] = useState<number | null>(
    null
  );

  const lastSeenHitIdRef = useRef<string | null>(null);
  const turnTimersRef = useRef<number[]>([]);
  const preTurnSnapshotRef = useRef<PreTurnSnapshot | null>(null);
  const isResolvingTurnRef = useRef(false);
  const pendingWaveAdvanceRef = useRef<{
    enemies: RpgCampaignEnemyView[];
    isFinalBoss: boolean;
  } | null>(null);

  const [transitionPhase, setTransitionPhase] =
    useState<RoundTransitionPhase>('idle');
  const [displayedFinalBoss, setDisplayedFinalBoss] = useState(isFinalBossPhase);
  const [displayedWaveSnapshot, setDisplayedWaveSnapshot] =
    useState<RpgCampaignEnemyView[]>(visibleWave);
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

  const displayedPlayerHp =
    displayedHpOverride !== null ? displayedHpOverride : actualPlayerHp;
  const playerHpPct = Math.max(
    0,
    Math.min(100, Math.round((displayedPlayerHp / maxPlayerHp) * 100))
  );

  const displayedBossRemainingHp =
    displayedBossHpOverride !== null ? displayedBossHpOverride : evalData.remainingHp;
  const bossHpPct =
    evalData.maxHp > 0
      ? Math.max(0, Math.min(100, (displayedBossRemainingHp / evalData.maxHp) * 100))
      : 0;

  const clearTurnTimers = () => {
    for (const id of turnTimersRef.current) {
      window.clearTimeout(id);
    }
    turnTimersRef.current = [];
  };

  const clearTransitionTimers = () => {
    for (const id of transitionTimersRef.current) {
      window.clearTimeout(id);
    }
    transitionTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTurnTimers();
      clearTransitionTimers();
    };
  }, []);

  // Mantém a onda visível sincronizada somente quando NÃO há turno animando ou transição
  useEffect(() => {
    if (!isResolvingTurn && transitionPhase === 'idle') {
      setDisplayedWaveSnapshot(visibleWave);
      setDisplayedFinalBoss(isFinalBossPhase);
    }
  }, [visibleWave, isFinalBossPhase, isResolvingTurn, transitionPhase]);

  const startWaveTransition = (
    nextWave: RpgCampaignEnemyView[],
    nextIsFinalBoss: boolean
  ) => {
    clearTransitionTimers();
    setSelectedSlot(null);
    setTransitionPhase('run-out');

    const tWipe = window.setTimeout(() => {
      setTransitionPhase('wipe');
      setDisplayedWaveSnapshot(nextWave);
      setDisplayedFinalBoss(nextIsFinalBoss);
      setDisplayedBossHpOverride(null);
    }, 230);

    const tRunIn = window.setTimeout(() => {
      setTransitionPhase('run-in');
      setDisplayedHpOverride(null);
    }, 430);

    const tEnd = window.setTimeout(() => {
      setTransitionPhase('idle');
      isResolvingTurnRef.current = false;
      setIsResolvingTurn(false);
    }, 710);

    transitionTimersRef.current = [tWipe, tRunIn, tEnd];
  };

  const activeWaveList =
    isResolvingTurn || transitionPhase !== 'idle'
      ? displayedWaveSnapshot
      : visibleWave;
  const activeIsFinalBoss =
    isResolvingTurn || transitionPhase !== 'idle'
      ? displayedFinalBoss
      : isFinalBossPhase;

  const effectiveSelectedSlot = useMemo(() => {
    if (activeWaveList.length === 0) return 0;
    if (
      selectedSlot !== null &&
      activeWaveList[selectedSlot] &&
      activeWaveList[selectedSlot].hp > 0
    ) {
      return selectedSlot;
    }
    const firstAlive = activeWaveList.findIndex((e) => e.hp > 0);
    return firstAlive >= 0 ? firstAlive : 0;
  }, [selectedSlot, activeWaveList]);

  useEffect(() => {
    if (!bossHit || lastSeenHitIdRef.current === bossHit.id) return;
    if (Date.now() - bossHit.timestamp > 2500) {
      lastSeenHitIdRef.current = bossHit.id;
      preTurnSnapshotRef.current = null;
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
      bossHit.classSkillName ?? attackData?.classSkillName ?? stageSkillName;
    const hitSkillId = bossHit.skillId ?? attackData?.skillId ?? null;

    clearTurnTimers();
    setImpactedTarget(null);
    setReviveBannerMessage(null);
    setEnemyAttackerNotice(null);
    setHeroHitDisplay(null);
    setAttackingEnemyTarget(null);

    if (isImmune) {
      preTurnSnapshotRef.current = null;
      isResolvingTurnRef.current = false;
      setIsResolvingTurn(false);
      setAnimatingHit({
        id: bossHit.id,
        isImmune: true,
        target: hitTarget,
        skillName,
        skillId: hitSkillId,
        amount: 0,
        isCrit: false,
        hasLanded: true,
        isCounterattack: false,
      });
      const tClear = window.setTimeout(() => {
        setAnimatingHit((curr) => (curr?.id === bossHit.id ? null : curr));
      }, 650);
      turnTimersRef.current.push(tClear);
      return;
    }

    const snap = preTurnSnapshotRef.current;
    preTurnSnapshotRef.current = null;

    const firstHits = attackData?.enemyFirstHits ?? [];
    const afterHits = attackData?.enemyTurnHits ?? [];
    const almaHeal = attackData?.almaHealAmount ?? 0;
    const revived = Boolean(attackData?.revivedBySegundoFolego);
    const revivedDuringFirst = Boolean(attackData?.revivedDuringEnemyFirst);

    const totalEnemyDmg =
      firstHits.reduce((s, h) => s + h.damage, 0) +
      afterHits.reduce((s, h) => s + h.damage, 0);

    const hpBeforeTurn = snap
      ? snap.playerHp
      : revived
      ? maxPlayerHp
      : Math.min(
          maxPlayerHp,
          Math.max(0, actualPlayerHp - almaHeal + totalEnemyDmg)
        );

    const enemiesBeforeTurn = snap
      ? snap.enemies
      : visibleWave.map((e, idx) =>
          slotToTargetId(idx) === hitTarget && bossHit.amount > 0
            ? { ...e, hp: Math.min(e.maxHp, e.hp + bossHit.amount) }
            : e
        );
    const bossHpBeforeTurn = snap
      ? snap.bossRemainingHp
      : hitTarget === 'boss'
      ? Math.min(evalData.maxHp, evalData.remainingHp + bossHit.amount)
      : evalData.remainingHp;

    isResolvingTurnRef.current = true;
    setIsResolvingTurn(true);
    setDisplayedHpOverride(hpBeforeTurn);
    setDisplayedWaveSnapshot(enemiesBeforeTurn);
    setDisplayedBossHpOverride(bossHpBeforeTurn);
    if (snap) {
      setDisplayedFinalBoss(snap.isFinalBoss);
    }

    const finishTurnOrTransition = () => {
      setHeroHitDisplay(null);
      setAttackingEnemyTarget(null);
      setEnemyAttackerNotice(null);
      setReviveBannerMessage(null);
      setImpactedTarget(null);
      setAnimatingHit(null);

      const pendingAdvance = pendingWaveAdvanceRef.current;
      if (pendingAdvance) {
        pendingWaveAdvanceRef.current = null;
        startWaveTransition(pendingAdvance.enemies, pendingAdvance.isFinalBoss);
        return;
      }

      setDisplayedHpOverride(null);
      setDisplayedBossHpOverride(null);
      isResolvingTurnRef.current = false;
      setIsResolvingTurn(false);
    };

    const scheduleEnemySequence = (
      hits: RpgEnemyTurnHit[],
      startDelayMs: number,
      startingHp: number,
      seqKey: string,
      isFirstStrike: boolean,
      triggerReviveAtEnd: boolean,
      finalizeAtEnd: boolean
    ): number => {
      let runningHp = startingHp;

      hits.forEach((hit, idx) => {
        const hitStart = startDelayMs + idx * ENEMY_STEP_MS;

        // 1) Primeiro o inimigo avança na animação (SEM aplicar dano ainda)
        const tLunge = window.setTimeout(() => {
          setHeroHitDisplay(null);
          setAttackingEnemyTarget(hit.targetId);
          setEnemyAttackerNotice({ name: hit.targetName, isFirstStrike });
        }, hitStart);

        // 2) No momento exato do impacto no Nathan, aplica o dano + tremor + flash
        const tHeroImpact = window.setTimeout(() => {
          runningHp = Math.max(0, runningHp - hit.damage);
          setDisplayedHpOverride(runningHp);
          setEnemyAttackerNotice(null);
          setHeroHitDisplay({
            id: `${seqKey}-e-${idx}`,
            attackerName: hit.targetName,
            damage: hit.damage,
          });
          playBossAttackHit();
        }, hitStart + ENEMY_IMPACT_DELAY_MS);

        // 3) Inimigo volta para a base
        const tReleaseEnemy = window.setTimeout(() => {
          setAttackingEnemyTarget((curr) => (curr === hit.targetId ? null : curr));
        }, hitStart + ENEMY_RETURN_MS);

        const tClearHeroHit = window.setTimeout(() => {
          setHeroHitDisplay((curr) =>
            curr?.id === `${seqKey}-e-${idx}` ? null : curr
          );
        }, hitStart + ENEMY_STEP_MS - 30);

        turnTimersRef.current.push(tLunge, tHeroImpact, tReleaseEnemy, tClearHeroHit);
      });

      let seqEnd = startDelayMs + hits.length * ENEMY_STEP_MS;

      if (triggerReviveAtEnd) {
        const tRevive = window.setTimeout(() => {
          setHeroHitDisplay(null);
          setAttackingEnemyTarget(null);
          setEnemyAttackerNotice(null);
          setDisplayedHpOverride(maxPlayerHp);
          setReviveBannerMessage('🔥 Segundo Fôlego! Voltou com 100% HP!');
        }, seqEnd + 40);
        turnTimersRef.current.push(tRevive);
        seqEnd += 520;
      }

      if (finalizeAtEnd) {
        const tEndSeq = window.setTimeout(finishTurnOrTransition, seqEnd + 40);
        turnTimersRef.current.push(tEndSeq);
      }

      return seqEnd;
    };

    const scheduleHeroSwing = (
      startOffsetMs: number,
      isCounterattack: boolean,
      hasAfterHits: boolean
    ) => {
      // 1) Primeiro o Nathan avança e executa o movimento (SEM aplicar dano no alvo ainda)
      const tHeroStart = window.setTimeout(() => {
        setReviveBannerMessage(null);
        setEnemyAttackerNotice(null);
        setHeroHitDisplay(null);
        setAttackingEnemyTarget(null);
        setAnimatingHit({
          id: bossHit.id,
          isImmune: false,
          target: hitTarget,
          skillName,
          skillId: hitSkillId,
          amount: bossHit.amount,
          isCrit: Boolean(bossHit.isCrit),
          hasLanded: false,
          isCounterattack,
        });
      }, startOffsetMs);

      // 2) No momento exato em que o golpe conecta no inimigo, aplica o dano + tremor + flash + som
      const tEnemyImpact = window.setTimeout(() => {
        setAnimatingHit((curr) =>
          curr && curr.id === bossHit.id ? { ...curr, hasLanded: true } : curr
        );
        setImpactedTarget(hitTarget);
        playBossAttackHit();

        if (hitTarget === 'boss') {
          setDisplayedBossHpOverride((prev) =>
            prev !== null ? Math.max(0, prev - bossHit.amount) : evalData.remainingHp
          );
        } else {
          setDisplayedWaveSnapshot((prev) =>
            prev.map((e, idx) =>
              slotToTargetId(idx) === hitTarget
                ? { ...e, hp: Math.max(0, e.hp - bossHit.amount) }
                : e
            )
          );
        }
      }, startOffsetMs + IMPACT_DELAY_MS);

      // 3) Nathan termina de voltar para a base
      const tClearImpact = window.setTimeout(() => {
        setImpactedTarget((curr) => (curr === hitTarget ? null : curr));
      }, startOffsetMs + HERO_ATTACK_MS);

      const tClearHeroSwing = window.setTimeout(() => {
        setAnimatingHit((curr) => (curr?.id === bossHit.id ? null : curr));
      }, startOffsetMs + HERO_ATTACK_MS);

      turnTimersRef.current.push(
        tHeroStart,
        tEnemyImpact,
        tClearImpact,
        tClearHeroSwing
      );

      if (!hasAfterHits) {
        const tFinish = window.setTimeout(
          finishTurnOrTransition,
          startOffsetMs + HERO_ATTACK_MS + 40
        );
        turnTimersRef.current.push(tFinish);
      }
    };

    // Caso 1: Inimigos são mais rápidos -> Inimigos atacam PRIMEIRO, depois o jogador ataca
    if (firstHits.length > 0) {
      const playerSwingsAfter = bossHit.amount > 0;
      const enemiesEndMs = scheduleEnemySequence(
        firstHits,
        30,
        hpBeforeTurn,
        bossHit.id,
        true,
        revivedDuringFirst,
        !playerSwingsAfter
      );

      if (playerSwingsAfter) {
        scheduleHeroSwing(enemiesEndMs + 70, true, false);
      }
      return;
    }

    // Caso 2: Jogador é mais rápido -> Jogador ataca PRIMEIRO, depois minions sobreviventes atacam
    scheduleHeroSwing(0, false, afterHits.length > 0);

    if (afterHits.length > 0) {
      scheduleEnemySequence(
        afterHits,
        HERO_ATTACK_MS + 60,
        hpBeforeTurn,
        bossHit.id,
        false,
        revived && !revivedDuringFirst,
        true
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bossHit]);

  useEffect(() => {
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

    if (!advancedWave) {
      if (!isResolvingTurnRef.current) {
        pendingWaveAdvanceRef.current = null;
      }
      return;
    }

    // Se o turno ainda está animando, aguarda terminar a animação do golpe final antes de trocar a onda
    if (isResolvingTurnRef.current) {
      pendingWaveAdvanceRef.current = {
        enemies: visibleWave,
        isFinalBoss: isFinalBossPhase,
      };
      return;
    }

    startWaveTransition(visibleWave, isFinalBossPhase);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boss.bossId, currentWaveIndex, isFinalBossPhase]);

  const isAttacking = Boolean(animatingHit && !animatingHit.isImmune);
  const isHeroHit = Boolean(heroHitDisplay);
  const isTransitioning = transitionPhase !== 'idle';
  const latestAttack: RpgAttackBreakdown | null = user.lastRpgAttack ?? null;

  // 1 clique = 1 turno completo (primeiro animação de quem é mais rápido, depois aplica dano)
  const triggerImmediateAttack = (skillId?: AtletaSkillId) => {
    if (isResolvingTurn || isTransitioning) return;

    if (actualPlayerHp <= 0) {
      setBattleHintMessage('HP zerado! Use Segundo Fôlego ou reinicie.');
      return;
    }
    if (boss.status === 'defeated') {
      setBattleHintMessage('Boss derrotado!');
      return;
    }

    const ppCost =
      stageRequiredClass === 'Atleta' ? getAtletaSkillById(skillId).ppCost : 1;
    if (currentPp < ppCost) {
      setBattleHintMessage(`PP insuficiente (precisa de ${ppCost} PP).`);
      return;
    }

    setBattleHintMessage(null);
    const activeTarget: RpgTargetId = isFinalBossPhase
      ? 'boss'
      : slotToTargetId(effectiveSelectedSlot);

    preTurnSnapshotRef.current = {
      playerHp: actualPlayerHp,
      enemies: activeWaveList.map((e) => ({ ...e })),
      bossRemainingHp: evalData.remainingHp,
      isFinalBoss: isFinalBossPhase,
      waveIndex: currentWaveIndex,
    };

    const executed = onExecuteAttack('', activeTarget, todayISO, skillId);
    if (!executed) {
      preTurnSnapshotRef.current = null;
    }
  };

  const animatingSkillId = animatingHit?.skillId ?? null;

  const heroTurnKey = isAttacking
    ? `atk-${animatingHit?.id}`
    : isHeroHit
    ? `hit-${heroHitDisplay?.id}`
    : transitionPhase !== 'idle'
    ? `tr-${transitionPhase}`
    : 'idle';

  const heroMotionAnimate = (() => {
    if (transitionPhase === 'run-out') {
      return { x: '220%', y: 0, opacity: 0.9 };
    }
    if (transitionPhase === 'wipe') {
      return { x: '-160%', y: 0, opacity: 0 };
    }
    if (transitionPhase === 'run-in') {
      return { x: ['-150%', '0%'], y: 0, opacity: 1 };
    }
    if (isHeroHit) {
      return {
        x: ['0%', '-18%', '14%', '-12%', '8%', '-4%', '0%'],
        y: [0, 3, -3, 2, -2, 0, 0],
        opacity: [1, 0.35, 1, 0.35, 1, 1, 1],
      };
    }
    if (isAttacking) {
      if (animatingSkillId === 'sprint') {
        return {
          x: ['0%', '205%', '205%', '0%'],
          y: [0, 4, 2, 0],
          opacity: 1,
        };
      }
      if (animatingSkillId === 'joelhada_voadora') {
        return {
          x: ['0%', '100%', '145%', '0%'],
          y: [0, -34, 2, 0],
          opacity: 1,
        };
      }
      if (animatingSkillId === 'martelo_duplo') {
        return {
          x: ['0%', '95%', '140%', '0%'],
          y: [0, -24, 6, 0],
          opacity: 1,
        };
      }
      return {
        x: ['0%', '145%', '145%', '0%'],
        y: [0, -3, -3, 0],
        opacity: 1,
      };
    }
    return { x: '0%', y: 0, opacity: 1 };
  })();

  const heroMotionTransition = (() => {
    if (transitionPhase === 'run-out') return { duration: 0.22 };
    if (transitionPhase === 'wipe') return { duration: 0.05 };
    if (transitionPhase === 'run-in') return { duration: 0.26 };
    if (isHeroHit) return { duration: 0.34, ease: 'easeOut' as const };
    if (isAttacking) {
      return {
        duration: HERO_ATTACK_MS / 1000,
        times: [0, 0.28, 0.62, 1],
        ease: 'easeInOut' as const,
      };
    }
    return { duration: 0.1 };
  })();

  const enemyContainerAnimate = (() => {
    if (transitionPhase === 'run-out' || transitionPhase === 'wipe') {
      return { x: 28, opacity: 0 };
    }
    if (transitionPhase === 'run-in') {
      return { x: [36, 0], opacity: [0, 1] };
    }
    return { x: 0, opacity: 1 };
  })();

  const renderMinionSlot = (enemy: RpgCampaignEnemyView, slotIdx: number) => {
    const isAlive = enemy.hp > 0;
    const isSelected = isAlive && effectiveSelectedSlot === slotIdx;
    const targetId = slotToTargetId(slotIdx);
    const hpPct =
      enemy.maxHp > 0
        ? Math.max(0, Math.min(100, Math.round((enemy.hp / enemy.maxHp) * 100)))
        : 0;
    const isImpacted =
      impactedTarget === targetId && Boolean(animatingHit && !animatingHit.isImmune);
    const showFloatingDmgHere =
      animatingHit?.target === targetId &&
      Boolean(animatingHit?.hasLanded) &&
      !animatingHit?.isImmune &&
      (animatingHit?.amount ?? 0) > 0;
    const isThisEnemyAttacking = isAlive && attackingEnemyTarget === targetId;

    const enemyMotionKey = isThisEnemyAttacking
      ? `atk-${targetId}-${heroHitDisplay?.id ?? 'lunge'}`
      : isImpacted
      ? `dmg-${targetId}-${animatingHit?.id}`
      : `idle-${targetId}`;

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
        className={`relative flex flex-col items-center px-1.5 py-0.5 rounded-lg transition-colors focus:outline-none ${
          !isAlive
            ? 'grayscale brightness-75 cursor-default'
            : isThisEnemyAttacking
            ? 'ring-2 ring-red-500 bg-red-500/15'
            : isSelected
            ? 'ring-2 ring-amber-400 bg-amber-400/10 cursor-pointer'
            : 'hover:bg-white/5 cursor-pointer'
        }`}
        title={
          isAlive
            ? `${enemy.name} (${enemy.hp}/${enemy.maxHp} HP)`
            : `${enemy.name} derrotado`
        }
      >
        {/* Dano flutuante aparece somente após o golpe acertar */}
        <AnimatePresence>
          {showFloatingDmgHere && (
            <motion.div
              key={`dmg-${animatingHit?.id}-${targetId}`}
              initial={{ y: 4, opacity: 0 }}
              animate={{ y: -16, opacity: [0, 1, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.56, ease: 'easeOut' }}
              className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 z-40 whitespace-nowrap"
            >
              <span
                className={`text-xs font-black tracking-tight ${
                  animatingHit?.isCrit ? 'text-yellow-300' : 'text-red-400'
                }`}
              >
                -{animatingHit?.amount}
                {animatingHit?.isCrit ? '!' : ''}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Nome + Barra HP Flat */}
        <div className="flex flex-col items-center mb-0.5 w-[70px] sm:w-[82px]">
          <span
            className={`text-[9px] font-bold leading-tight text-center whitespace-normal break-words w-full ${
              isSelected ? 'text-amber-300' : 'text-white'
            }`}
          >
            {enemy.name}
          </span>
          <div className="w-full flex items-center gap-1 mt-0.5">
            <div className="h-[4px] flex-1 rounded-full bg-[#0D131F] overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${hpPct}%` }}
              />
            </div>
            <span className="text-[9px] font-mono-num text-slate-200 leading-none shrink-0">
              {enemy.hp}
            </span>
          </div>
        </div>

        <motion.div
          key={enemyMotionKey}
          initial={false}
          animate={
            isThisEnemyAttacking
              ? {
                  x: ['0%', '-155%', '-155%', '0%'],
                  y: [0, -8, -4, 0],
                  rotate: [0, -6, -4, 0],
                  opacity: 1,
                }
              : isImpacted
              ? {
                  x: ['0%', '18%', '-15%', '12%', '-9%', '5%', '0%'],
                  y: [0, -5, 3, -3, 2, 0, 0],
                  rotate: [0, 8, -7, 5, -3, 0, 0],
                  opacity: [1, 0.25, 1, 0.25, 1, 1, 1],
                }
              : { x: '0%', y: 0, rotate: 0, opacity: 1 }
          }
          transition={
            isThisEnemyAttacking
              ? { duration: 0.5, times: [0, 0.36, 0.66, 1], ease: 'easeInOut' }
              : isImpacted
              ? { duration: 0.48, ease: 'easeOut' }
              : { duration: 0.1 }
          }
        >
          <PixelMinionSprite
            typeIndex={enemy.typeIndex}
            label={enemy.name}
            isHit={isImpacted}
            defeated={!isAlive}
          />
        </motion.div>
      </button>
    );
  };

  // LOG DE BATALHA EM 1 LINHA COM PP JUNTO (SEM BOTÃO, SEM LINK, SEM SETA)
  const battleLogDisplay = (() => {
    const ppLabel = `PP ${currentPp}/${MAX_RPG_PP}`;

    if (reviveBannerMessage) {
      return {
        text: `${ppLabel} • ${reviveBannerMessage}`,
        color: 'text-amber-300',
      };
    }
    if (enemyAttackerNotice) {
      return {
        text: `${ppLabel} • ${enemyAttackerNotice.name} ${
          enemyAttackerNotice.isFirstStrike ? 'é mais rápido e ataca!' : 'contra-ataca!'
        }`,
        color: 'text-orange-300',
      };
    }
    if (heroHitDisplay) {
      return {
        text: `${ppLabel} • ${heroHitDisplay.attackerName} causou ${heroHitDisplay.damage} de dano!`,
        color: 'text-red-300',
      };
    }
    if (isAttacking && animatingHit) {
      if (!animatingHit.hasLanded) {
        return {
          text: `${ppLabel} • ${user.profile.name} ${
            animatingHit.isCounterattack ? 'contra-ataca com' : 'usa'
          } ${animatingHit.skillName}!`,
          color: 'text-sky-300',
        };
      }
      return {
        text: `${ppLabel} • ${animatingHit.skillName} causou ${animatingHit.amount} de dano${
          animatingHit.isCrit ? ' (Crítico)' : ''
        }!`,
        color: 'text-amber-300',
      };
    }
    if (battleHintMessage) {
      return {
        text: `${ppLabel} • ${battleHintMessage}`,
        color: 'text-amber-300',
      };
    }
    if (actualPlayerHp <= 0) {
      return {
        text: `${ppLabel} • HP zerado! ${
          !boss.segundoFolegoUsedInBattle && inv.segundosFolegos > 0
            ? 'Use Segundo Fôlego abaixo.'
            : 'Reinicie a onda para continuar.'
        }`,
        color: 'text-red-400',
      };
    }
    if (user.lastBossEscapeMessage) {
      return {
        text: `${ppLabel} • ${user.lastBossEscapeMessage}`,
        color: 'text-red-400',
      };
    }
    if (latestAttack?.immune) {
      return {
        text: `${ppLabel} • Imune! Troque para ${boss.mainClass}.`,
        color: 'text-red-400',
      };
    }
    if (boss.status === 'defeated') {
      return {
        text: `${ppLabel} • Boss derrotado!`,
        color: 'text-emerald-300',
      };
    }
    if (latestAttack && !latestAttack.immune && latestAttack.damage > 0) {
      return {
        text: `${ppLabel} • ${latestAttack.classSkillName ?? stageSkillName} causou ${
          latestAttack.damage
        } de dano!`,
        color: 'text-emerald-300',
      };
    }
    return {
      text: ppLabel,
      color: 'text-slate-200',
    };
  })();

  const marmitaUsed = Boolean(boss.marmitaUsedInBattle);
  const segundoFolegoUsed = Boolean(boss.segundoFolegoUsedInBattle);
  const canUseManualSegundoFolego =
    actualPlayerHp <= 0 && inv.segundosFolegos > 0 && !segundoFolegoUsed;
  const needsWaveRetry = actualPlayerHp <= 0 && !canUseManualSegundoFolego;

  const hasAnyBattleItems =
    inv.bandagens > 0 ||
    inv.bebidasEsportivas > 0 ||
    inv.marmitasFitness > 0 ||
    inv.segundosFolegos > 0 ||
    actualPlayerHp <= 0;

  return (
    <section className="rounded-2xl border border-[#1E2B42] bg-[#0B1424] p-2.5 sm:p-3 space-y-2">
      {/* ARENA 2D FLAT LEVE (CENÁRIO POR CLASSE) */}
      <BattlefieldPixelScene
        characterClass={stageRequiredClass}
        className="w-full h-[170px] sm:h-[190px]"
      >
        {isAttacking && animatingHit && (
          <ClassAttackEffectOverlay
            attackId={animatingHit.id}
            characterClass={stageRequiredClass}
            targetId={animatingHit.target}
            skillName={animatingHit.skillName}
            skillId={animatingSkillId}
          />
        )}

        {transitionPhase === 'wipe' && (
          <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-[#090D16]/90">
            <span className="text-xs font-bold tracking-wider uppercase text-amber-300">
              {isFinalBossPhase ? 'Boss Final!' : 'Próxima Onda!'}
            </span>
          </div>
        )}

        <div className="h-full w-full px-3 py-2 flex items-center justify-between gap-2">
          {/* LADO ESQUERDO: NATHAN EM BASE BOXE */}
          <button
            type="button"
            onClick={onOpenCharacterModal}
            className="relative z-20 flex flex-col items-center shrink-0 cursor-pointer focus:outline-none group"
            title="Clique para ver Atributos do Personagem"
          >
            {/* Dano flutuante quando Nathan apanha */}
            <AnimatePresence>
              {heroHitDisplay && heroHitDisplay.damage > 0 && (
                <motion.div
                  key={`hero-dmg-${heroHitDisplay.id}`}
                  initial={{ y: 4, opacity: 0 }}
                  animate={{ y: -14, opacity: [0, 1, 1, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.48, ease: 'easeOut' }}
                  className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 z-40 whitespace-nowrap"
                >
                  <span className="text-xs font-black text-red-400">
                    -{heroHitDisplay.damage}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-col items-center mb-0.5 w-[76px] sm:w-[88px]">
              <span className="text-[10px] font-bold text-white truncate max-w-full group-hover:text-sky-300">
                {user.profile.name}
              </span>
              <div className="w-full flex items-center gap-1 mt-0.5">
                <div className="h-[4px] flex-1 rounded-full bg-[#0D131F] overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      displayedPlayerHp <= 0 ? 'bg-red-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${playerHpPct}%` }}
                  />
                </div>
                <span className="text-[9px] font-mono-num text-slate-200 leading-none shrink-0">
                  {displayedPlayerHp}
                </span>
              </div>
            </div>

            <motion.div
              key={heroTurnKey}
              initial={false}
              animate={heroMotionAnimate}
              transition={heroMotionTransition}
            >
              <PixelHeroSprite
                avatarUrl={user.profile.avatarUrl}
                userName={user.profile.name}
                characterClass={activeClass}
                equippedGloveId={user.equippedGloveId}
                isAttacking={isAttacking}
                isHit={isHeroHit}
                activeSkillId={animatingSkillId}
                facing="right"
              />
            </motion.div>
          </button>

          <div className="flex-1 min-w-[8px]" aria-hidden="true" />

          {/* LADO DIREITO: INIMIGOS DETALHADOS OU BOSS */}
          <motion.div
            animate={enemyContainerAnimate}
            transition={{ duration: 0.24 }}
            className="flex items-center justify-end shrink-0"
          >
            {boss.status === 'defeated' ? (
              <div className="flex flex-col items-center gap-1 text-center">
                <span className="text-[10px] font-bold text-amber-300">
                  BOSS DERROTADO
                </span>
                <PixelBossSprite
                  bossId={boss.bossId}
                  bossName={boss.bossName}
                  isHit={false}
                  defeated
                  facing="left"
                  sizeClass="w-14 h-14 sm:w-16 sm:h-16"
                />
              </div>
            ) : activeIsFinalBoss ? (
              <div className="relative flex flex-col items-center">
                <AnimatePresence>
                  {animatingHit?.target === 'boss' &&
                    animatingHit.hasLanded &&
                    !animatingHit.isImmune &&
                    (animatingHit?.amount ?? 0) > 0 && (
                      <motion.div
                        key={`dmg-${animatingHit.id}-boss`}
                        initial={{ y: 4, opacity: 0 }}
                        animate={{ y: -16, opacity: [0, 1, 1, 0] }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.56, ease: 'easeOut' }}
                        className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 z-40 whitespace-nowrap"
                      >
                        <span
                          className={`text-xs font-black ${
                            animatingHit.isCrit ? 'text-yellow-300' : 'text-red-400'
                          }`}
                        >
                          -{animatingHit.amount}
                          {animatingHit.isCrit ? '!' : ''}
                        </span>
                      </motion.div>
                    )}
                </AnimatePresence>

                <div className="flex flex-col items-center mb-1 w-[96px] sm:w-[114px]">
                  <span className="text-[10px] font-bold text-red-300 text-center leading-tight">
                    {boss.bossName}
                  </span>
                  <div className="w-full flex items-center gap-1 mt-0.5">
                    <div className="h-[4px] flex-1 rounded-full bg-[#0D131F] overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${bossHpPct}%` }}
                      />
                    </div>
                    <span className="text-[9px] font-mono-num text-slate-200 leading-none shrink-0">
                      {displayedBossRemainingHp}
                    </span>
                  </div>
                </div>

                <motion.div
                  key={
                    attackingEnemyTarget === 'boss'
                      ? `boss-atk-${heroHitDisplay?.id ?? 'lunge'}`
                      : impactedTarget === 'boss'
                      ? `boss-dmg-${animatingHit?.id}`
                      : 'boss-idle'
                  }
                  initial={false}
                  animate={
                    attackingEnemyTarget === 'boss'
                      ? {
                          x: ['0%', '-135%', '-135%', '0%'],
                          y: [0, -8, -4, 0],
                          opacity: 1,
                        }
                      : impactedTarget === 'boss' && !animatingHit?.isImmune
                      ? {
                          x: ['0%', '16%', '-14%', '11%', '-8%', '4%', '0%'],
                          y: [0, -5, 3, -3, 2, 0, 0],
                          opacity: [1, 0.25, 1, 0.25, 1, 1, 1],
                        }
                      : { x: '0%', y: 0, opacity: 1 }
                  }
                  transition={
                    attackingEnemyTarget === 'boss'
                      ? { duration: 0.5, times: [0, 0.36, 0.66, 1], ease: 'easeInOut' }
                      : impactedTarget === 'boss'
                      ? { duration: 0.48, ease: 'easeOut' }
                      : { duration: 0.1 }
                  }
                >
                  <PixelBossSprite
                    bossId={boss.bossId}
                    bossName={boss.bossName}
                    isHit={Boolean(
                      impactedTarget === 'boss' && !animatingHit?.isImmune
                    )}
                    defeated={false}
                    facing="left"
                  />
                </motion.div>
              </div>
            ) : (
              <div className="flex items-center gap-1 sm:gap-2">
                {activeWaveList[0] && (
                  <div className="flex items-center">
                    {renderMinionSlot(activeWaveList[0], 0)}
                  </div>
                )}
                {(activeWaveList[1] || activeWaveList[2]) && (
                  <div className="flex flex-col items-center justify-center gap-1">
                    {activeWaveList[1] && renderMinionSlot(activeWaveList[1], 1)}
                    {activeWaveList[2] && renderMinionSlot(activeWaveList[2], 2)}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
      </BattlefieldPixelScene>

      {/* ESCUDO FINAL SE APLICÁVEL */}
      {evalData.isFinalChaos && (
        <div className="rounded-lg bg-[#111A2B] border border-amber-500/30 px-2.5 py-1 flex items-center justify-between text-[11px] text-amber-200">
          <span className="inline-flex items-center gap-1 font-semibold">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            {hasFullGuild ? 'Escudo quebrado (100%)' : 'Escudo 50%: use as 4 classes'}
          </span>
          <span className="font-mono-num">{guildClasses.length}/4</span>
        </div>
      )}

      {/* BARRA ÚNICA DE PP (10/10) + LOG DE BATALHA CENTRALIZADO EM 1 LINHA (SEM CLIQUE/LINK/SETA) */}
      <div className="rounded-lg bg-[#080F1C] border border-[#18253C] px-2.5 py-1.5 space-y-1.5 select-none">
        <div className="h-[4px] w-full rounded-full bg-[#131C2E] overflow-hidden">
          <div
            className="h-full bg-red-500 transition-all duration-300"
            style={{ width: `${ppBarPct}%` }}
          />
        </div>
        <div
          className={`text-[11px] sm:text-xs font-medium leading-tight text-center whitespace-normal break-words ${battleLogDisplay.color}`}
        >
          {battleLogDisplay.text}
        </div>
      </div>

      {/* ITENS DE BATALHA DA LOJA (BANDAGEM, BEBIDA ESPORTIVA, MARMITA FITNESS, SEGUNDO FÔLEGO) */}
      {hasAnyBattleItems && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {inv.bandagens > 0 && onUsePotion && actualPlayerHp > 0 && actualPlayerHp < maxPlayerHp && (
            <button
              type="button"
              onClick={() => onUsePotion('bandagem')}
              disabled={isResolvingTurn}
              className="px-2 py-0.5 rounded bg-emerald-600/20 border border-emerald-500/40 text-emerald-200 font-semibold hover:bg-emerald-600/35 disabled:opacity-50"
            >
              🩹 Bandagem +30 ({inv.bandagens})
            </button>
          )}
          {inv.bebidasEsportivas > 0 && onUsePotion && actualPlayerHp > 0 && actualPlayerHp < maxPlayerHp && (
            <button
              type="button"
              onClick={() => onUsePotion('bebida-esportiva')}
              disabled={isResolvingTurn}
              className="px-2 py-0.5 rounded bg-sky-600/20 border border-sky-500/40 text-sky-200 font-semibold hover:bg-sky-600/35 disabled:opacity-50"
            >
              🥤 Bebida +50 ({inv.bebidasEsportivas})
            </button>
          )}
          {inv.marmitasFitness > 0 && onUsePotion && actualPlayerHp > 0 && actualPlayerHp < maxPlayerHp && (
            <button
              type="button"
              onClick={() => onUsePotion('marmita-fitness')}
              disabled={isResolvingTurn || marmitaUsed}
              className={`px-2 py-0.5 rounded border font-semibold ${
                marmitaUsed
                  ? 'bg-slate-800/40 border-slate-700 text-slate-500 cursor-not-allowed'
                  : 'bg-amber-600/20 border-amber-500/40 text-amber-200 hover:bg-amber-600/35'
              } disabled:opacity-50`}
            >
              🍱 Marmita 100% ({inv.marmitasFitness}){marmitaUsed ? ' · usada' : ''}
            </button>
          )}
          {inv.segundosFolegos > 0 && actualPlayerHp > 0 && !segundoFolegoUsed && (
            <span className="px-2 py-0.5 rounded bg-orange-500/15 border border-orange-500/35 text-orange-200 font-semibold">
              🔥 Segundo Fôlego pronto ({inv.segundosFolegos})
            </span>
          )}
          {canUseManualSegundoFolego && onUsePotion && (
            <button
              type="button"
              onClick={() => onUsePotion('segundo-folego')}
              className="px-2.5 py-0.5 rounded bg-orange-600/25 border border-orange-500/50 text-orange-100 font-semibold hover:bg-orange-600/40"
            >
              🔥 Usar Segundo Fôlego ({inv.segundosFolegos})
            </button>
          )}
          {needsWaveRetry && onRetryBattle && (
            <button
              type="button"
              onClick={onRetryBattle}
              className="px-2.5 py-0.5 rounded bg-red-600/25 border border-red-500/50 text-red-100 font-semibold hover:bg-red-600/40"
            >
              🔄 Reiniciar Onda (100% HP)
            </button>
          )}
        </div>
      )}

      {/* BOTÕES DE ATAQUE 2x2 COMPACTOS (1 CLIQUE = 1 ATAQUE, CUSTO PP, BLOQUEADO EM PRETO) */}
      {stageRequiredClass === 'Atleta' ? (
        <div className="grid grid-cols-2 gap-1.5">
          {ATLETA_SKILLS.map((skill) => {
            const isUnlocked = stageClassLevel >= skill.unlockLevel;
            if (!isUnlocked) {
              return (
                <button
                  key={skill.id}
                  type="button"
                  disabled
                  aria-label="Ataque bloqueado"
                  className="h-10 rounded-xl bg-[#050609] border border-[#151821] flex items-center justify-center gap-1.5 cursor-not-allowed select-none"
                >
                  <span
                    aria-hidden="true"
                    className="text-sm leading-none brightness-0 opacity-25 select-none"
                  >
                    {skill.icon}
                  </span>
                  <Lock className="w-3.5 h-3.5 text-slate-600" />
                </button>
              );
            }

            const hasEnoughPp = currentPp >= skill.ppCost;
            const isDisabled = isResolvingTurn || isTransitioning || !hasEnoughPp;

            return (
              <button
                key={skill.id}
                type="button"
                disabled={isDisabled}
                onClick={() => triggerImmediateAttack(skill.id)}
                className={`h-10 px-2.5 rounded-xl border flex items-center justify-between gap-1.5 text-xs sm:text-[13px] transition-colors ${
                  hasEnoughPp
                    ? 'bg-[#151A26] hover:bg-[#1C2333] active:scale-[0.98] border-red-500/80 text-white cursor-pointer disabled:opacity-60'
                    : 'bg-[#161920] border-[#252A36] text-slate-500 cursor-not-allowed'
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0 font-semibold">
                  <span aria-hidden="true" className="text-sm leading-none shrink-0">
                    {skill.icon}
                  </span>
                  <span className="truncate">{skill.name}</span>
                </span>
                <span
                  className={`text-[10px] font-bold shrink-0 ${
                    hasEnoughPp ? 'text-red-300' : 'text-slate-600'
                  }`}
                >
                  {skill.ppCost} PP
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <button
          type="button"
          disabled={isResolvingTurn || isTransitioning || currentPp < 1}
          onClick={() => triggerImmediateAttack()}
          className={`w-full h-10 px-3 rounded-xl border flex items-center justify-between text-xs sm:text-[13px] transition-colors ${
            currentPp >= 1
              ? 'bg-[#151A26] hover:bg-[#1C2333] active:scale-[0.98] border-sky-500/80 text-white cursor-pointer'
              : 'bg-[#161920] border-[#252A36] text-slate-500 cursor-not-allowed'
          }`}
        >
          <span className="font-semibold truncate">{stageSkillName}</span>
          <span
            className={`text-[10px] font-bold shrink-0 ${
              currentPp >= 1 ? 'text-sky-300' : 'text-slate-600'
            }`}
          >
            1 PP
          </span>
        </button>
      )}
    </section>
  );
};
