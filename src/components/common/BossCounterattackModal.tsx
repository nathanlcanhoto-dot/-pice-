import React from 'react';
import { motion } from 'motion/react';
import { Shield, Skull, Swords, X } from 'lucide-react';
import { BossCounterattackEvent } from '../../types/apice';

interface BossCounterattackModalProps {
  event: BossCounterattackEvent | null;
  onClose: () => void;
}

export const BossCounterattackModal: React.FC<BossCounterattackModalProps> = ({
  event,
  onClose,
}) => {
  if (!event) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Contra-ataque do Boss"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="relative w-full max-w-md rounded-3xl border border-rose-500/75 bg-gradient-to-br from-[#2B0917] via-[#220B2A] to-[#0D1E38] p-6 text-center space-y-4 shadow-[0_0_45px_rgba(225,29,72,0.4)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-rose-200/80 hover:bg-white/10 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mx-auto w-16 h-16 rounded-2xl border border-rose-400/50 bg-[#14071E] flex items-center justify-center text-4xl shadow-[0_0_20px_rgba(244,63,94,0.35)]">
          <span role="img" aria-label={event.bossName}>
            {event.bossEmoji}
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-300">
          {event.isNearEscape ? (
            <Skull className="w-4 h-4" />
          ) : (
            <Swords className="w-4 h-4" />
          )}
          <span>
            {event.missedDays} {event.missedDays === 1 ? 'dia' : 'dias'} sem atacar
          </span>
        </div>

        <p className="font-display text-base sm:text-lg font-extrabold text-white leading-snug">
          {event.message}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-mono-num">
          {(event.playerHpLost ?? 0) > 0 && (
            <div className="rounded-xl border border-rose-500/60 bg-rose-500/20 py-2.5 px-3 font-extrabold text-rose-100 sm:col-span-2">
              ❤️ -{event.playerHpLost} HP do Jogador
              {event.formulaDetail && (
                <div className="text-[11px] font-semibold text-rose-200/85 mt-1">
                  {event.formulaDetail}
                </div>
              )}
            </div>
          )}
          {event.xpLost > 0 && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 py-2.5 px-3 font-extrabold text-rose-200">
              -{event.xpLost} XP
            </div>
          )}
          {event.coinsLost > 0 && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/15 py-2.5 px-3 font-extrabold text-amber-200">
              -{event.coinsLost} Moedas
            </div>
          )}
          {event.bossHealedHp > 0 && (
            <div className="rounded-xl border border-purple-400/45 bg-purple-500/20 py-2.5 px-3 font-extrabold text-purple-200 sm:col-span-2">
              Boss recuperou +{event.bossHealedHp} HP
            </div>
          )}
        </div>

        {event.protectedBySupremeHunter && (
          <div className="rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3.5 py-2.5 flex items-center justify-center gap-2 text-xs font-bold text-emerald-200">
            <Shield className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>🛡️ Seu título Caçador Supremo te protegeu! Dano reduzido.</span>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[46px] rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-extrabold text-white transition-colors"
        >
          Contra-atacar hoje!
        </button>
      </motion.div>
    </div>
  );
};
