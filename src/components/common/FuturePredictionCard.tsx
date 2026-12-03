import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Flame, Sparkles, TrendingDown, TrendingUp } from 'lucide-react';
import { ApiceUserData } from '../../types/apice';
import {
  computeStreak,
  getLevelInfo,
  getRelativeDateISO,
  getTodayISO,
  getXpInWindow,
} from '../../utils/rpg';
import { shiftDateISO } from '../../utils/bossEngine';
import { UserAvatarSkin } from './UserAvatarSkin';

interface FuturePredictionCardProps {
  user: ApiceUserData;
  onTrainNow: () => void;
}

export const FuturePredictionCard: React.FC<FuturePredictionCardProps> = ({
  user,
  onTrainNow,
}) => {
  const [showTips, setShowTips] = useState(false);

  const prediction = useMemo(() => {
    const today = getTodayISO();
    const yesterday = shiftDateISO(today, -1);
    const currentLevelInfo = getLevelInfo(user.totalXp);
    const currentLevel = currentLevelInfo.level;
    const currentStreak = computeStreak(
      user.consistencyLog,
      today,
      user.streakResetDate
    );

    const workoutsToday = user.workouts.filter((w) => w.date === today).length;
    const trainedToday = workoutsToday > 0;

    const workoutDates = new Set(user.workouts.map((w) => w.date));
    const hasPriorActivity =
      user.workouts.length > 0 || user.xpHistory.length > 0;
    const activeTodayOrYesterday =
      workoutDates.has(today) ||
      workoutDates.has(yesterday) ||
      (user.consistencyLog[today] ?? 0) > 0 ||
      (user.consistencyLog[yesterday] ?? 0) > 0;

    const missedLast2Days = hasPriorActivity && !activeTodayOrYesterday;

    const xpLast7 = getXpInWindow(user.xpHistory, 7);
    const avgDailyXp = xpLast7 / 7;

    // 14-day active-day average so we can show what pace was BEFORE missing 2 days
    const cutoff14 = getRelativeDateISO(-13);
    const xpEvents14 = user.xpHistory.filter((ev) => ev.date >= cutoff14);
    const xpLast14 = xpEvents14.reduce((s, ev) => s + ev.xp, 0);
    const activeDays14 = Math.max(
      1,
      new Set(xpEvents14.map((ev) => ev.date)).size
    );
    const prevAvgDailyXp = Math.max(avgDailyXp, xpLast14 / activeDays14);

    // Baseline if user has activity today vs clean account
    const effectiveDailyXp = missedLast2Days
      ? Math.max(0, avgDailyXp)
      : avgDailyXp > 0
      ? avgDailyXp
      : trainedToday
      ? 120
      : 0;

    const projectedXp30 = Math.max(
      user.totalXp,
      user.totalXp + Math.round(effectiveDailyXp * 30)
    );
    const projectedLevel30 = Math.max(
      currentLevel,
      getLevelInfo(projectedXp30).level
    );

    const prevProjectedXp30 = Math.max(
      projectedXp30,
      user.totalXp + Math.round(Math.max(prevAvgDailyXp, 110) * 30)
    );
    const prevProjectedLevel30 = Math.max(
      projectedLevel30,
      getLevelInfo(prevProjectedXp30).level
    );
    const lostProjectedXp = Math.max(0, prevProjectedXp30 - projectedXp30);

    const cutoff7 = getRelativeDateISO(-6);
    const workoutsLast7 = user.workouts.filter((w) => w.date >= cutoff7).length;
    const projectedWorkouts30 = Math.max(
      user.workouts.length,
      user.workouts.length + Math.round((workoutsLast7 / 7) * 30)
    );

    const projectedStreak30 = missedLast2Days
      ? currentStreak
      : effectiveDailyXp > 0 || workoutsLast7 > 0 || currentStreak > 0
      ? currentStreak + 30
      : currentStreak;

    const currentBosses = (user.defeatedBossIds ?? []).length;
    const projectedBosses30 =
      currentBosses + (effectiveDailyXp > 0 || workoutsLast7 > 0 ? 4 : 0);

    const levelsGained = Math.max(0, projectedLevel30 - currentLevel);

    return {
      currentLevel,
      projectedLevel30,
      prevProjectedLevel30,
      currentXp: user.totalXp,
      projectedXp30,
      lostProjectedXp,
      currentStreak,
      projectedStreak30,
      currentWorkouts: user.workouts.length,
      projectedWorkouts30,
      currentBosses,
      projectedBosses30,
      missedLast2Days,
      trainedToday,
      levelsGained,
    };
  }, [user]);

  const futureGoldenUser: ApiceUserData = useMemo(
    () => ({
      ...user,
      equippedCosmetics: {
        ...(user.equippedCosmetics ?? {}),
        skinFrameId: 'skin-frame-dourada',
        hasCrown: true,
      },
    }),
    [user]
  );

  const futureTitleLabel =
    prediction.projectedLevel30 >= 50 ? 'Lendário' : 'Ápice Futuro';

  return (
    <motion.section
      key={`pred-${prediction.missedLast2Days ? 'drop' : 'up'}-${prediction.projectedLevel30}-${prediction.trainedToday ? '1' : '0'}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      aria-label="Previsão do Futuro"
      className={`rounded-2xl border p-5 space-y-4 transition-all ${
        prediction.missedLast2Days
          ? 'border-rose-500/70 bg-gradient-to-br from-[#2B0C18] via-[#1C0D24] to-[#081426] shadow-[0_0_28px_rgba(244,63,94,0.28)]'
          : 'border-[#438DFF]/55 bg-gradient-to-br from-[#0A1D3D] via-[#0D254D] to-[#08152C] shadow-[0_0_28px_rgba(67,141,255,0.22)]'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-lg" aria-hidden="true">
            🔮
          </span>
          <h2 className="font-display text-base sm:text-lg font-extrabold text-[#EAF1FF]">
            🔮 Sua Previsão - Daqui a 30 dias
          </h2>
        </div>

        {prediction.missedLast2Days ? (
          <motion.span
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            className="inline-flex items-center gap-1 rounded-full border border-rose-400/70 bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-200"
          >
            <TrendingDown className="w-3.5 h-3.5" />
            ⚠️ Sua previsão caiu!
          </motion.span>
        ) : (
          prediction.trainedToday &&
          prediction.levelsGained > 0 && (
            <motion.span
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: [1, 1.08, 1], opacity: 1 }}
              transition={{ duration: 0.55 }}
              className="inline-flex items-center gap-1 rounded-full border border-emerald-400/70 bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.35)]"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              +{prediction.levelsGained}{' '}
              {prediction.levelsGained === 1 ? 'Nível' : 'Níveis'}!
            </motion.span>
          )
        )}
      </div>

      {/* Main Body */}
      {prediction.missedLast2Days ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-rose-500/45 bg-[#120611]/75 p-4 space-y-2 text-xs sm:text-sm font-mono-num">
            <div className="font-extrabold text-rose-300 text-sm">
              ⚠️ Sua previsão caiu! (2 dias sem treinar)
            </div>
            <div className="font-bold text-white">
              📉 NV. {prediction.currentLevel} → NV.{' '}
              {prediction.projectedLevel30}{' '}
              <span className="text-rose-300 font-normal">
                (antes era {prediction.prevProjectedLevel30})
              </span>
            </div>
            <div className="font-bold text-rose-200">
              ⚡ {prediction.currentXp.toLocaleString('pt-BR')} →{' '}
              {prediction.projectedXp30.toLocaleString('pt-BR')} XP{' '}
              <span className="text-rose-300 font-normal">
                (perdeu {prediction.lostProjectedXp.toLocaleString('pt-BR')} XP
                por falhar 2 dias)
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onTrainNow}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-orange-500 hover:brightness-110 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_0_18px_rgba(244,63,94,0.4)] transition-all"
          >
            <Flame className="w-4 h-4" />
            <span>🔥 Recuperar minha previsão - Treinar Agora</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Stats projection */}
          <div className="md:col-span-7 space-y-2">
            <div className="text-xs font-bold text-[#82B6FF]">
              Se você continuar assim:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono-num">
              <div className="rounded-xl border border-[#1D3E73] bg-[#081426]/80 px-3 py-2 font-bold text-[#EAF1FF]">
                📈 NV. {prediction.currentLevel} → NV.{' '}
                <span className="text-emerald-300">
                  {prediction.projectedLevel30}
                </span>
              </div>
              <div className="rounded-xl border border-[#1D3E73] bg-[#081426]/80 px-3 py-2 font-bold text-[#EAF1FF]">
                ⚡ {prediction.currentXp.toLocaleString('pt-BR')} XP →{' '}
                <span className="text-[#82B6FF]">
                  {prediction.projectedXp30.toLocaleString('pt-BR')} XP
                </span>
              </div>
              <div className="rounded-xl border border-[#1D3E73] bg-[#081426]/80 px-3 py-2 font-semibold text-[#D3E2FA]">
                🔥 Streak: {prediction.currentStreak} →{' '}
                <span className="text-amber-300 font-bold">
                  {prediction.projectedStreak30} dias
                </span>
              </div>
              <div className="rounded-xl border border-[#1D3E73] bg-[#081426]/80 px-3 py-2 font-semibold text-[#D3E2FA]">
                💪 Treinos: {prediction.currentWorkouts} →{' '}
                <span className="text-[#82B6FF] font-bold">
                  {prediction.projectedWorkouts30}
                </span>
              </div>
              <div className="sm:col-span-2 rounded-xl border border-[#1D3E73] bg-[#081426]/80 px-3 py-2 font-semibold text-[#D3E2FA]">
                👹 Bosses: {prediction.currentBosses} →{' '}
                <span className="text-purple-300 font-bold">
                  {prediction.projectedBosses30}
                </span>
              </div>
            </div>
          </div>

          {/* Visual Avatar Evolution Preview */}
          <div className="md:col-span-5 rounded-xl border border-[#438DFF]/40 bg-[#081426]/80 p-3.5 flex items-center justify-center gap-3">
            <div className="flex flex-col items-center gap-1">
              <UserAvatarSkin user={user} size="md" />
              <span className="text-[10px] font-mono-num text-[#8CA8D4] font-bold">
                NV. {prediction.currentLevel}
              </span>
            </div>

            <div className="flex flex-col items-center text-[#82B6FF]">
              <ArrowRight className="w-5 h-5 animate-pulse" />
              <span className="text-[9px] font-bold uppercase tracking-wider">
                30d
              </span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <UserAvatarSkin user={futureGoldenUser} size="md" />
              <span className="rounded-md border border-amber-400/75 bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-200 whitespace-nowrap">
                ⭐ {futureTitleLabel} · NV. {prediction.projectedLevel30}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => setShowTips((v) => !v)}
          className="flex-1 min-h-[38px] rounded-xl border border-[#1D3E73] bg-[#081426]/85 hover:border-[#438DFF] px-3 py-2 text-xs font-bold text-[#82B6FF] transition-colors inline-flex items-center justify-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{showTips ? 'Ocultar dicas' : 'Ver como melhorar'}</span>
        </button>

        {!prediction.missedLast2Days && (
          <button
            type="button"
            onClick={onTrainNow}
            className="flex-1 min-h-[38px] rounded-xl bg-[#438DFF] hover:bg-[#5A9CFF] px-3 py-2 text-xs font-extrabold text-white transition-colors inline-flex items-center justify-center gap-1.5"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Treinar Agora</span>
          </button>
        )}
      </div>

      {showTips && (
        <div className="rounded-xl border border-[#438DFF]/40 bg-[#081426]/90 px-3.5 py-2.5 text-xs text-[#D3E2FA] font-semibold">
          1. Treine hoje +50 XP | 2. Missão #40 +200 HP | 3. Detalhe treino +140 XP
        </div>
      )}
    </motion.section>
  );
};
