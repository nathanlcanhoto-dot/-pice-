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
                Você derrotou <strong>{outcome.bossName}</strong> em{' '}
                {outcome.defeatedInDays ?? 1}{' '}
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
                <span>Fim da Semana</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                💀 O BOSS ESCAPOU!
              </h2>
              <p className="text-sm font-semibold text-rose-200 font-mono-num">
                Você tirou {outcome.damagePct ?? 0}%, faltaram {outcome.remainingHp ?? 0} HP
              </p>
            </div>

            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 p-4 space-y-1">
              <div className="font-mono-num text-lg font-extrabold text-rose-300">
                {outcome.xpDelta} XP
              </div>
              <p className="text-xs text-rose-200/90">
                Na próxima semana o Boss volta com +100 HP de fúria.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[46px] rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-bold text-white transition-colors"
            >
              Voltar mais forte
            </button>
          </>
        )}
      </motion.div>
    </div>
  );
};
