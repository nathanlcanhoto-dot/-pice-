import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, X } from 'lucide-react';
import { LevelMilestoneReward } from '../../data/shopAndRewards';
import { DEFAULT_AVATAR_IMAGE } from '../../data/presets';
import { fireLevelUpConfetti, playAchievementChime } from '../../utils/feedbackEffects';

export interface LevelUpCelebration {
  level: number;
  sublevelTitle: string;
  fullTitle: string;
  coinsEarned: number;
  reward?: LevelMilestoneReward | null;
}

interface LevelUpModalProps {
  celebration: LevelUpCelebration | null;
  avatarUrl?: string;
  userName?: string;
  onDismiss: () => void;
  onOpenShop?: () => void;
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({
  celebration,
  avatarUrl,
  userName,
  onDismiss,
  onOpenShop,
}) => {
  const [isLocked, setIsLocked] = useState(true);

  useEffect(() => {
    if (!celebration) return;
    setIsLocked(true);
    playAchievementChime();
    const stopConfetti = fireLevelUpConfetti();

    const timer = setTimeout(() => {
      setIsLocked(false);
    }, 2000);

    return () => {
      clearTimeout(timer);
      stopConfetti();
    };
  }, [celebration]);

  if (!celebration) return null;

  const isLenda = celebration.level >= 250;
  const isRankGrande = celebration.reward?.type === 'rank_grande';

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.85, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className={`relative w-full max-w-md rounded-3xl border p-6 sm:p-8 text-center shadow-2xl ${
          isLenda
            ? 'bg-gradient-to-b from-[#1E1700] via-[#0D1E38] to-[#081426] border-amber-400/85 shadow-[0_0_55px_rgba(251,191,36,0.4)]'
            : isRankGrande
            ? 'bg-gradient-to-b from-[#142345] to-[#081426] border-amber-400/60 shadow-[0_0_45px_rgba(251,191,36,0.28)]'
            : 'bg-gradient-to-b from-[#0E2244] to-[#081426] border-[#438DFF]/70 shadow-[0_0_45px_rgba(67,141,255,0.35)]'
        }`}
      >
        <button
          type="button"
          disabled={isLocked}
          onClick={onDismiss}
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[#8CA8D4] hover:text-[#EAF1FF] hover:bg-[#12315B]/50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Giant LEVEL UP headline */}
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: [0.6, 1.12, 1], opacity: 1 }}
          transition={{ duration: 0.45 }}
          className="font-display text-3xl sm:text-4xl font-black tracking-wider uppercase bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-200 bg-clip-text text-transparent drop-shadow-[0_2px_18px_rgba(251,191,36,0.45)] mb-4"
        >
          LEVEL UP!
        </motion.div>

        {/* Growing Avatar with Spinning Ring + Constant Blue Glow */}
        <motion.div
          initial={{ scale: 0.65 }}
          animate={{ scale: [0.65, 1.18, 1.06] }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="relative mx-auto w-24 h-24 mb-4 flex items-center justify-center"
        >
          <div
            aria-hidden="true"
            className="absolute -inset-1.5 rounded-full bg-[conic-gradient(from_0deg,#438DFF,#FBBF24,#82B6FF,#438DFF)] animate-avatar-ring opacity-90 blur-[0.5px]"
          />
          <div className="relative w-22 h-22 rounded-full overflow-hidden border-2 border-[#081426] shadow-[0_0_25px_rgba(67,141,255,0.65)] bg-[#081426]">
            <img
              src={avatarUrl || DEFAULT_AVATAR_IMAGE}
              alt={userName || 'Avatar'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </motion.div>

        <div className="text-xs uppercase tracking-widest font-extrabold text-[#82B6FF] mb-1">
          {isLenda ? 'TOPO ABSOLUTO DO ÁPICE' : 'EVOLUÇÃO DE NÍVEL'}
        </div>

        {/* New Level in GOLD */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.3 }}
          className="my-3 py-3 px-4 rounded-2xl bg-[#081426]/95 border border-amber-400/50 shadow-[0_0_24px_rgba(251,191,36,0.2)] flex items-center justify-center gap-3"
        >
          <span className="font-display text-3xl sm:text-4xl font-black font-mono-num bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 bg-clip-text text-transparent">
            NV. {celebration.level}
          </span>
          <span className="text-xs text-[#8CA8D4]">·</span>
          <span className="text-sm font-bold text-amber-200">
            {celebration.sublevelTitle}
          </span>
        </motion.div>

        {/* Coins Reward */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 font-bold text-sm mb-3">
          <span>🪙 +{celebration.coinsEarned} moedas ÁPICE</span>
        </div>

        {/* Milestone Reward Details if any */}
        {celebration.reward && (
          <div className="my-3 text-left rounded-2xl border border-amber-400/35 bg-amber-500/10 p-3.5 space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wide">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                {celebration.reward.type === 'rank_grande'
                  ? 'Recompensa de Rank Grande!'
                  : 'Recompensa de Subnível!'}
              </span>
            </div>
            <div className="text-sm font-extrabold text-[#EAF1FF] flex items-center gap-2">
              <span className="text-lg">{celebration.reward.icon}</span>
              <span>{celebration.reward.title}</span>
            </div>
            <p className="text-xs text-[#D3E2FA] leading-relaxed">
              {celebration.reward.description}
            </p>
          </div>
        )}

        <div className="mt-5 flex flex-col sm:flex-row items-center gap-2.5">
          <button
            type="button"
            disabled={isLocked}
            onClick={onDismiss}
            className="w-full min-h-[46px] rounded-xl bg-[#438DFF] px-5 py-2.5 text-sm font-bold text-[#EAF1FF] hover:bg-[#5A9CFF] disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-lg shadow-[#438DFF]/25"
          >
            {isLocked ? 'Celebrando...' : 'Continuar'}
          </button>
          {onOpenShop && !isLocked && (
            <button
              type="button"
              onClick={() => {
                onDismiss();
                onOpenShop();
              }}
              className="w-full sm:w-auto min-h-[46px] rounded-xl border border-[#1D3E73] bg-[#081426] px-4 py-2.5 text-xs font-semibold text-[#82B6FF] hover:bg-[#12315B]/50 transition-colors whitespace-nowrap"
            >
              Ver na Loja →
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
