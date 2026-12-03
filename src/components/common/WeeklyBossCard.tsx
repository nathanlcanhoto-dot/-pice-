import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Flame, ShieldAlert, Skull, Swords, Trophy, Volume2, VolumeX } from 'lucide-react';
import { ApiceUserData, BossHitAnimationData, WeeklyBossState } from '../../types/apice';
import {
  evaluateWeeklyBoss,
  getTimeRemainingToSundayLabel,
} from '../../utils/bossEngine';
import {
  getEquippedTitleInfo,
  getTitleBadgeClasses,
} from '../../data/titlesAndSkins';
import { UserAvatarSkin } from './UserAvatarSkin';
import { useAppSettings } from '../../utils/appSettings';
import { playBossClickGrowl } from '../../utils/feedbackEffects';

interface WeeklyBossCardProps {
  boss: WeeklyBossState;
  todayISO: string;
  user?: ApiceUserData;
  bossHit?: BossHitAnimationData | null;
  onOpenTitles?: () => void;
}

export const WeeklyBossCard: React.FC<WeeklyBossCardProps> = ({
  boss,
  todayISO,
  user,
  bossHit = null,
  onOpenTitles,
}) => {
  const { settings, updateSettings } = useAppSettings();
  const [countdown, setCountdown] = useState(() =>
    getTimeRemainingToSundayLabel(boss.weekEndISO)
  );
  const [activeHit, setActiveHit] = useState<BossHitAnimationData | null>(null);
  const [clickGrowlStamp, setClickGrowlStamp] = useState(0);
  const lastSeenEventRef = useRef<string | null>(
    boss.events[0]?.sourceKey ?? null
  );
  const lastSeenHitIdRef = useRef<string | null>(null);

  useEffect(() => {
    setCountdown(getTimeRemainingToSundayLabel(boss.weekEndISO));
    const id = window.setInterval(() => {
      setCountdown(getTimeRemainingToSundayLabel(boss.weekEndISO));
    }, 60000);
    return () => window.clearInterval(id);
  }, [boss.weekEndISO]);

  // Trigger hit animation from explicit bossHit prop
  useEffect(() => {
    if (!bossHit) return;
    if (lastSeenHitIdRef.current === bossHit.id) return;
    lastSeenHitIdRef.current = bossHit.id;
    setActiveHit(bossHit);
    const t = window.setTimeout(() => {
      setActiveHit((curr) => (curr?.id === bossHit.id ? null : curr));
    }, 950);
    return () => window.clearTimeout(t);
  }, [bossHit]);

  // Also detect newly appended boss event locally (e.g., if hit happened on HomeView)
  useEffect(() => {
    const latest = boss.events[0];
    if (!latest) return;
    if (lastSeenEventRef.current === latest.sourceKey) return;
    lastSeenEventRef.current = latest.sourceKey;
    if (bossHit && lastSeenHitIdRef.current === bossHit.id) return;

    const syntheticHit: BossHitAnimationData = {
      id: latest.sourceKey,
      amount: latest.amount,
      isCrit: latest.amount >= 200,
      label: latest.label,
      timestamp: Date.now(),
    };
    setActiveHit(syntheticHit);
    const t = window.setTimeout(() => {
      setActiveHit((curr) => (curr?.id === syntheticHit.id ? null : curr));
    }, 950);
    return () => window.clearTimeout(t);
  }, [boss.events, bossHit]);

  const evalData = evaluateWeeklyBoss(boss, todayISO);
  const remainingPct =
    evalData.maxHp > 0
      ? Math.max(0, Math.min(100, (evalData.remainingHp / evalData.maxHp) * 100))
      : 0;

  const equippedTitle = user ? getEquippedTitleInfo(user) : null;
  const titleClasses = equippedTitle
    ? getTitleBadgeClasses(equippedTitle.color)
    : null;

  const rageBarClass =
    evalData.rageLevel === 'furioso'
      ? 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.65)]'
      : evalData.rageLevel === 'bravo'
      ? 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.55)]'
      : 'bg-emerald-500';

  const animEnabled = settings.bossAnimationsEnabled;
  const isFurious = evalData.ragePct >= 100 && boss.status === 'active';
  const isHitting = Boolean(activeHit);

  const handleToggleSound = () => {
    const next = !settings.soundsEnabled;
    updateSettings({ soundsEnabled: next });
    // Requirement: when turning sound OFF, do NOT play click sound to confirm.
  };

  const handleBossClick = () => {
    if (boss.status === 'defeated') return;
    playBossClickGrowl();
    setClickGrowlStamp(Date.now());
  };

  if (boss.status === 'defeated') {
    const daysUsed = Math.max(
      1,
      boss.defeatedInDays ?? evalData.attackedDaysCount
    );
    return (
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="rounded-3xl border border-amber-400/55 bg-gradient-to-br from-[#230B36] via-[#2D103D] to-[#170924] p-5 sm:p-6 space-y-3.5 shadow-[0_10px_32px_rgba(126,34,206,0.3)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-purple-200">
            <Swords className="w-4 h-4 text-rose-400" />
            <span>⚔️ BOSS DA SEMANA</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSound}
              className="inline-flex items-center gap-1 rounded-full border border-purple-400/40 bg-[#14071E]/85 px-2.5 py-1 text-[11px] font-bold text-purple-100 hover:border-purple-300"
            >
              {settings.soundsEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-emerald-300" />
                  <span>🔊 Som: Ligado</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                  <span>🔇 Som: Desligado</span>
                </>
              )}
            </button>
            <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-0.5 text-[11px] font-bold text-emerald-300">
              100% derrotado
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3.5 flex-wrap">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative w-16 h-16 rounded-2xl border border-slate-500/50 bg-[#14071E]/80 flex items-center justify-center text-4xl shrink-0 grayscale opacity-75">
              <span role="img" aria-label={boss.bossName}>
                {boss.bossEmoji}
              </span>
              <span className="absolute -top-2 -right-2 text-lg">👑</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Trophy className="w-5 h-5 text-amber-300 shrink-0" />
                <span className="font-display text-lg sm:text-xl font-extrabold text-amber-200">
                  👑 BOSS DERROTADO! Em {daysUsed}{' '}
                  {daysUsed === 1 ? 'dia' : 'dias'}! Próximo Boss segunda
                </span>
              </div>
              <p className="text-xs text-purple-200/85 mt-0.5 font-mono-num">
                {boss.bossName.toUpperCase()} — 0 / {evalData.maxHp} HP · +500 XP · +150 Moedas
              </p>
            </div>
          </div>

          {user && (
            <div className="flex items-center gap-2.5 bg-[#14071E]/75 border border-purple-400/35 rounded-xl px-3 py-2">
              <UserAvatarSkin user={user} size="sm" />
              {equippedTitle && titleClasses && (
                <button
                  type="button"
                  onClick={onOpenTitles}
                  className={`rounded border px-2 py-0.5 text-[10px] font-bold ${titleClasses.pill}`}
                >
                  {equippedTitle.icon} &ldquo;{equippedTitle.name}&rdquo;
                </button>
              )}
            </div>
          )}
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={
        isHitting && animEnabled
          ? {
              opacity: 1,
              y: 0,
              x: activeHit?.isCrit
                ? [0, -7, 7, -5, 5, 0]
                : [0, -4, 4, -2, 2, 0],
            }
          : { opacity: 1, y: 0, x: 0 }
      }
      transition={{ duration: 0.3 }}
      className={`relative overflow-hidden rounded-3xl border p-5 sm:p-6 space-y-4 transition-colors ${
        isHitting
          ? 'border-amber-300 bg-gradient-to-br from-[#3D0D28] via-[#3A0C24] to-[#1D071E] shadow-[0_0_40px_rgba(244,63,94,0.45)]'
          : isFurious
          ? 'border-red-500/80 bg-gradient-to-br from-[#350918] via-[#2D0B26] to-[#14071E] shadow-[0_12px_36px_rgba(239,68,68,0.35)]'
          : 'border-rose-500/65 bg-gradient-to-br from-[#260B3B] via-[#2E0C2B] to-[#14071E] shadow-[0_12px_36px_rgba(190,18,60,0.28)]'
      }`}
    >
      {/* Linha 1: Cabeçalho + Botão Som sincronizado + Countdown */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-200">
          <Swords className="w-4 h-4 text-rose-400" />
          <span>⚔️ BOSS DA SEMANA</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleSound}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
              settings.soundsEnabled
                ? 'border-purple-400/50 bg-[#14071E]/85 text-purple-100 hover:border-purple-300'
                : 'border-slate-500/50 bg-slate-800/80 text-slate-300 hover:border-slate-400'
            }`}
          >
            {settings.soundsEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-300" />
                <span>🔊 Som: Ligado</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                <span>🔇 Som: Desligado</span>
              </>
            )}
          </button>

          <span className="text-xs font-semibold text-purple-200 font-mono-num">
            Termina domingo 23:59 - Faltam {countdown}
          </span>
        </div>
      </div>

      {/* Linha 2: Boss Gigante Animado vs Jogador */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          {/* Interactive Animated Boss Avatar */}
          <div className="relative shrink-0">
            {/* Pulsing shadow below Boss */}
            {animEnabled && (
              <motion.div
                aria-hidden="true"
                animate={{
                  scale: [0.88, 1.08, 0.88],
                  opacity: [0.45, 0.75, 0.45],
                }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className={`absolute -bottom-2 left-1/2 -translate-x-1/2 w-14 h-3 rounded-full blur-sm pointer-events-none ${
                  isFurious ? 'bg-red-500/70' : 'bg-rose-500/50'
                }`}
              />
            )}

            {/* Sparks / Smoke when 100% Furious */}
            {isFurious && animEnabled && (
              <>
                <motion.span
                  aria-hidden="true"
                  animate={{ y: [-2, -16], opacity: [0.9, 0], x: [-4, -10] }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                  className="absolute -top-1 left-1 text-xs pointer-events-none"
                >
                  🔥
                </motion.span>
                <motion.span
                  aria-hidden="true"
                  animate={{ y: [-2, -18], opacity: [0.9, 0], x: [4, 10] }}
                  transition={{ duration: 1.1, repeat: Infinity, delay: 0.35 }}
                  className="absolute -top-1 right-1 text-xs pointer-events-none"
                >
                  💨
                </motion.span>
              </>
            )}

            <motion.button
              type="button"
              onClick={handleBossClick}
              title="Clique no Boss"
              animate={
                isHitting && animEnabled
                  ? {
                      x: [0, -8, 8, -6, 6, 0],
                      scale: [1, 0.9, 1.1, 1],
                      filter: [
                        'brightness(1)',
                        'brightness(2.2) saturate(2)',
                        'brightness(1)',
                      ],
                    }
                  : clickGrowlStamp > 0 && animEnabled
                  ? { scale: [1, 1.12, 0.96, 1], rotate: [0, -4, 4, 0] }
                  : isFurious && animEnabled
                  ? {
                      x: [-2, 2, -2, 2, 0],
                      scale: [1.0, 1.06, 1.0],
                    }
                  : animEnabled
                  ? {
                      y: [0, -6, 0],
                      scale: [1.0, 1.05, 1.0],
                    }
                  : { y: 0, scale: 1 }
              }
              transition={
                isHitting
                  ? { duration: 0.3 }
                  : clickGrowlStamp > 0 && Date.now() - clickGrowlStamp < 400
                  ? { duration: 0.3 }
                  : isFurious
                  ? { duration: 0.45, repeat: Infinity }
                  : { duration: 2, repeat: Infinity, ease: 'easeInOut' }
              }
              className={`relative w-18 h-18 sm:w-20 sm:h-20 rounded-2xl border-2 flex items-center justify-center text-4xl sm:text-5xl cursor-pointer transition-colors ${
                isHitting
                  ? 'border-white bg-rose-500/60 shadow-[0_0_28px_rgba(255,255,255,0.75)]'
                  : isFurious
                  ? 'border-red-400 bg-[#2B0813] shadow-[0_0_26px_rgba(239,68,68,0.65)]'
                  : 'border-rose-400/60 bg-[#14071E]/90 shadow-[0_0_22px_rgba(244,63,94,0.35)]'
              }`}
            >
              <span role="img" aria-label={boss.bossName}>
                {boss.bossEmoji}
              </span>

              {/* Glowing red eyes badge at 100% Rage */}
              {isFurious && (
                <span
                  aria-hidden="true"
                  className="absolute top-2 inset-x-0 flex justify-center gap-2.5 pointer-events-none"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 shadow-[0_0_8px_#ef4444]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 shadow-[0_0_8px_#ef4444]" />
                </span>
              )}

              {/* Blood slash overlay on hit */}
              {isHitting && animEnabled && (
                <motion.div
                  initial={{ opacity: 0.95, scale: 0.7 }}
                  animate={{ opacity: 0, scale: 1.35 }}
                  transition={{ duration: 0.45 }}
                  className="absolute inset-0 rounded-2xl border-2 border-red-400 bg-red-500/35 pointer-events-none flex items-center justify-center"
                >
                  <span className="text-xl">💥</span>
                </motion.div>
              )}
            </motion.button>

            {/* Floating Damage Number (-50 HP red, or -200 HP giant yellow on crit #40) */}
            <AnimatePresence>
              {activeHit && (
                <motion.div
                  key={activeHit.id}
                  initial={{ opacity: 0, y: 4, scale: 0.75 }}
                  animate={{
                    opacity: [0, 1, 1, 0],
                    y: activeHit.isCrit ? -46 : -34,
                    scale: activeHit.isCrit ? 1.25 : 1.05,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.85, ease: 'easeOut' }}
                  className={`pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 z-30 font-mono-num font-black whitespace-nowrap drop-shadow-[0_3px_10px_rgba(0,0,0,0.85)] ${
                    activeHit.isCrit
                      ? 'text-xl sm:text-2xl text-amber-300'
                      : 'text-base sm:text-lg text-rose-400'
                  }`}
                >
                  -{activeHit.amount} HP{activeHit.isCrit ? ' CRÍTICO!' : ''}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#EAF1FF]">
                {boss.bossName.toUpperCase()}
              </h2>
              {evalData.isMonthlyChef && (
                <span className="rounded-md border border-rose-400/50 bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-200">
                  Chefão do mês
                </span>
              )}
              {boss.hpPenalty > 0 && (
                <span className="rounded-md border border-purple-400/40 bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-200">
                  +{boss.hpPenalty} HP fúria
                </span>
              )}
            </div>

            <div className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-orange-400/40 bg-orange-500/15 px-2.5 py-0.5 text-xs font-bold text-orange-200 font-mono-num">
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              <span>
                🔥 Sequência de ataque: {evalData.attackStreakDays}{' '}
                {evalData.attackStreakDays === 1 ? 'dia' : 'dias'}
              </span>
            </div>
          </div>
        </div>

        {user && (
          <div className="flex items-center gap-2.5 rounded-xl border border-purple-400/35 bg-[#12061A]/80 px-3 py-2">
            <UserAvatarSkin user={user} size="sm" />
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">
                {user.profile.name}
              </div>
              {equippedTitle && titleClasses && (
                <button
                  type="button"
                  onClick={onOpenTitles}
                  className={`mt-0.5 inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-bold ${titleClasses.pill}`}
                >
                  <span>{equippedTitle.icon}</span>
                  <span>&ldquo;{equippedTitle.name}&rdquo;</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Linha 3: PREGUIÇA - 3000 / 3000 HP + % derrotado */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white font-mono-num">
          {boss.bossName.toUpperCase()} - {evalData.remainingHp} / {evalData.maxHp} HP
        </div>
        <div className="text-xs sm:text-sm font-extrabold text-rose-300 font-mono-num">
          {evalData.defeatedPct}% derrotado
        </div>
      </div>

      {/* Linha 4: Barra de HP vermelha gigante */}
      <div className="relative h-7 w-full rounded-full bg-[#12061A] border border-rose-500/50 overflow-hidden shadow-inner">
        <motion.div
          initial={false}
          animate={{ width: `${remainingPct}%` }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full bg-gradient-to-r from-red-700 via-rose-500 to-red-400 shadow-[0_0_20px_rgba(244,63,94,0.7)]"
        />
        <div className="absolute inset-0 flex items-center justify-center text-xs font-mono-num font-extrabold text-white drop-shadow">
          {evalData.remainingHp} / {evalData.maxHp} HP
        </div>
      </div>

      {/* Raiva do Boss (0% calmo verde -> 50% bravo amarelo -> 100% furioso vermelho) */}
      <div className="rounded-xl border border-purple-400/30 bg-[#12061A]/75 px-3.5 py-2.5 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold">
          <span className="text-purple-200">🔥 Raiva do Boss</span>
          <span
            className={`font-mono-num ${
              evalData.rageLevel === 'furioso'
                ? 'text-red-400'
                : evalData.rageLevel === 'bravo'
                ? 'text-amber-300'
                : 'text-emerald-300'
            }`}
          >
            {evalData.rageLabel}
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-[#1E0B2C] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${rageBarClass}`}
            style={{ width: `${Math.max(8, evalData.ragePct)}%` }}
          />
        </div>
      </div>

      {/* Aviso de Fúria & Fuga (respeita toggle Notificações de Boss Furioso) */}
      {evalData.isNearEscape ? (
        <div className="rounded-xl border border-red-500/70 bg-red-600/20 px-3.5 py-2.5 flex items-center gap-2 text-xs font-bold text-red-200">
          <Skull className="w-4 h-4 text-red-300 shrink-0" />
          <span>
            💀 O Boss está quase escapando! Se você não atacar hoje, ele escapa no domingo!
          </span>
        </div>
      ) : settings.bossAngryNotifsEnabled ? (
        <div className="rounded-xl border border-amber-400/55 bg-amber-500/15 px-3.5 py-2.5 flex items-center gap-2 text-xs font-bold text-amber-200">
          <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0" />
          <span>
            ⚠️ O Boss está furioso! Ele vai te atacar se você ficar 2 dias sem atacar!
          </span>
        </div>
      ) : null}

      {evalData.hitDailyCapToday && (
        <div className="rounded-xl border border-amber-400/50 bg-amber-500/15 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200">
          <span className="inline-flex items-center gap-2 font-semibold">
            <Flame className="w-4 h-4 text-amber-300 shrink-0" />
            Dano extra guardado para o próximo dia!
          </span>
          <span className="font-mono-num font-bold text-amber-100">
            Dano guardado: {evalData.storedDamageToday} HP
          </span>
        </div>
      )}

      {/* Legenda compacta de ataques */}
      <div className="pt-2 border-t border-rose-500/25 flex flex-wrap items-center justify-between gap-2 text-[11px] text-purple-200/80 font-mono-num">
        <span>Missão: -50 HP</span>
        <span>Treino Rápido: -30 HP</span>
        <span>Detalhado: -80+ HP</span>
        <span>Recorde: -80 HP</span>
        <span className="text-amber-300 font-semibold">#40: -200 HP (crítico)</span>
      </div>
    </motion.section>
  );
};
