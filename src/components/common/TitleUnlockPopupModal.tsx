import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Crown, Sparkles, X } from 'lucide-react';
import { UnlockedTitlePopupData } from '../../types/apice';
import { getTitleBadgeClasses, TitleColor } from '../../data/titlesAndSkins';
import { fireGoldConfetti, playAchievementChime } from '../../utils/feedbackEffects';

interface TitleUnlockPopupModalProps {
  titleUnlock: UnlockedTitlePopupData | null;
  onEquipNow: (titleId: string) => void;
  onDismiss: () => void;
}

export const TitleUnlockPopupModal: React.FC<TitleUnlockPopupModalProps> = ({
  titleUnlock,
  onEquipNow,
  onDismiss,
}) => {
  useEffect(() => {
    if (!titleUnlock) return;
    playAchievementChime();
    fireGoldConfetti();
  }, [titleUnlock]);

  if (!titleUnlock) return null;

  const badgeStyles = getTitleBadgeClasses(
    (titleUnlock.color as TitleColor) || 'gold'
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Novo Título Desbloqueado"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="relative w-full max-w-md rounded-3xl border border-amber-400/75 bg-gradient-to-br from-[#1B1907] via-[#0D1E38] to-[#081426] p-6 text-center space-y-5 shadow-[0_0_45px_rgba(251,191,36,0.3)]"
      >
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fechar"
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[#9BB5DC] hover:bg-white/10 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mx-auto w-14 h-14 rounded-2xl border border-amber-400/50 bg-amber-500/15 flex items-center justify-center">
          <Crown className="w-7 h-7 text-amber-300" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Sparkles className="w-4 h-4" />
            <span>Conquista de Título</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
            🏆 NOVO TÍTULO DESBLOQUEADO: {titleUnlock.name}!
          </h2>
          <div className="pt-1 flex justify-center">
            <span
              className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-1.5 text-sm font-extrabold ${badgeStyles.pill}`}
            >
              👑 &ldquo;{titleUnlock.name}&rdquo;
            </span>
          </div>
          <p className="text-xs text-[#9BB5DC] pt-1">{titleUnlock.description}</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              onEquipNow(titleUnlock.id);
              onDismiss();
            }}
            className="flex-1 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-extrabold transition-colors"
          >
            Equipar agora
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="flex-1 min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] hover:bg-[#12315B] text-sm font-semibold text-[#EAF1FF] transition-colors"
          >
            Continuar
          </button>
        </div>
      </motion.div>
    </div>
  );
};
