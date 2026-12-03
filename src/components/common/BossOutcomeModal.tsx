import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Crown, Skull, Sparkles, X } from 'lucide-react';
import { BossOutcomeModalData } from '../../types/apice';
import { fireGoldConfetti, playAchievementChime } from '../../utils/feedbackEffects';

interface BossOutcomeModalProps {
  outcome: BossOutcomeModalData | null;
  onClose: () => void;
}

export const BossOutcomeModal: React.FC<BossOutcomeModalProps> = ({
  outcome,
  onClose,
}) => {
  useEffect(() => {
    if (!outcome) return;
    if (outcome.type === 'victory') {
      playAchievementChime();
      fireGoldConfetti();
    }
  }, [outcome]);

  if (!outcome) return null;

  const isVictory = outcome.type === 'victory';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isVictory ? 'Boss Derrotado' : 'O Boss Escapou'}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className={`relative w-full max-w-md rounded-3xl border p-6 text-center space-y-5 shadow-2xl ${
          isVictory
            ? 'border-amber-400/70 bg-gradient-to-br from-[#230B36] via-[#1B1238] to-[#0D1E38]'
            : 'border-rose-500/70 bg-gradient-to-br from-[#2B0917] via-[#1F0B24] to-[#0D1E38]'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute top-4 right-4 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-[#9BB5DC] hover:bg-white/10 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mx-auto w-16 h-16 rounded-2xl border border-white/15 bg-black/30 flex items-center justify-center text-4xl">
          <span role="img" aria-label={outcome.bossName}>
            {outcome.bossEmoji}
          </span>
        </div>

        {isVictory ? (
          <>
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                <Sparkles className="w-4 h-4" />
                <span>Vitória Semanal</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                🎉 BOSS DERROTADO!
              </h2>
              <p className="text-xs text-purple-200">
                Você completou os 50 inimigos e derrotou{' '}
                <strong>{outcome.bossName}</strong> em {outcome.defeatedInDays ?? 1}{' '}
                {(outcome.defeatedInDays ?? 1) === 1 ? 'dia' : 'dias'}!
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-3">
                <div className="font-mono-num text-sm font-extrabold text-emerald-300">
                  +{outcome.xpDelta} XP
                </div>
                <div className="text-[10px] text-emerald-200/80 mt-0.5">Experiência</div>
              </div>
              <div className="rounded-xl border border-amber-400/40 bg-amber-500/15 px-2.5 py-3">
                <div className="font-mono-num text-sm font-extrabold text-amber-300">
                  +{outcome.coinsDelta} Moedas
                </div>
                <div className="text-[10px] text-amber-200/80 mt-0.5">Tesouro</div>
              </div>
              <div className="rounded-xl border border-purple-400/45 bg-purple-500/20 px-2.5 py-3">
                <div className="text-xs font-extrabold text-purple-200 inline-flex items-center justify-center gap-1">
                  <Crown className="w-3.5 h-3.5 text-amber-300" />
                  <span>+Título</span>
                </div>
                <div className="text-[11px] font-bold text-white mt-0.5">
                  {outcome.titleUnlocked || 'Caçador'}
                </div>
              </div>
            </div>

            {outcome.nextBossLabel && (
              <div className="rounded-xl border border-[#438DFF]/50 bg-[#0D1E38]/90 px-3.5 py-2.5 text-xs font-bold text-[#82B6FF]">
                📅 Próxima campanha:{' '}
                <span className="text-white">{outcome.nextBossLabel}</span>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[46px] rounded-xl bg-[#438DFF] hover:bg-[#5A9CFF] text-sm font-bold text-white transition-colors"
            >
              Continuar
            </button>
          </>
        ) : (
          <>
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-300">
                <Skull className="w-4 h-4" />
                <span>Fim do Prazo · Domingo 23:59</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                💀 O BOSS ESCAPOU!
              </h2>
              <p className="text-sm font-bold text-rose-200">
                {outcome.escapeBanner ||
                  'Você não matou o Boss a tempo! Ele escapou. -100 HP / -200 moedas'}
              </p>
              <p className="text-xs text-rose-200/80 font-mono-num">
                Campanha encerrada em {outcome.defeatedEnemiesCount ?? 0}/50 inimigos
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-2 py-2.5">
                <div className="font-mono-num text-sm font-extrabold text-rose-300">
                  -{outcome.hpLost ?? 100} HP
                </div>
                <div className="text-[10px] text-rose-200/80 mt-0.5">Vida</div>
              </div>
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/15 px-2 py-2.5">
                <div className="font-mono-num text-sm font-extrabold text-amber-300">
                  -{outcome.coinsLost ?? 200}
                </div>
                <div className="text-[10px] text-amber-200/80 mt-0.5">Moedas</div>
              </div>
              <div className="rounded-xl border border-slate-400/35 bg-black/30 px-2 py-2.5">
                <div className="font-mono-num text-sm font-extrabold text-slate-200">
                  0 dias
                </div>
                <div className="text-[10px] text-slate-300/80 mt-0.5">Streak</div>
              </div>
            </div>

            {outcome.nextBossLabel && (
              <div className="rounded-xl border border-[#438DFF]/50 bg-[#0D1E38]/90 px-3.5 py-2.5 text-xs font-bold text-[#82B6FF]">
                ⚔️ Novo Boss já começou hoje:{' '}
                <span className="text-white">{outcome.nextBossLabel}</span>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[46px] rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-bold text-white transition-colors"
            >
              Enfrentar Novo Boss →
            </button>
          </>
        )}
      </motion.div>
    </div>
  );
};
