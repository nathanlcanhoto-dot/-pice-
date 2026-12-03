import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpCircle } from 'lucide-react';
import { LevelMilestoneReward } from '../../data/shopAndRewards';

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
  onDismiss,
}) => {
  useEffect(() => {
    if (!celebration) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [celebration, onDismiss]);

  return (
    <AnimatePresence>
      {celebration && (
        <motion.div
          key={`lvl-toast-${celebration.level}`}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -14, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="pointer-events-none fixed top-14 lg:top-4 left-1/2 -translate-x-1/2 z-50 w-fit max-w-[92vw]"
        >
          <div className="flex items-center gap-2 rounded-full border border-amber-400/65 bg-[#0A182E]/95 backdrop-blur-md px-3.5 py-1.5 shadow-[0_6px_22px_rgba(6,16,34,0.7)]">
            <ArrowUpCircle className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="font-mono-num text-xs font-extrabold text-amber-300 whitespace-nowrap">
              NV. {celebration.level}
            </span>
            <span className="text-xs font-semibold text-[#EAF1FF] truncate">
              {celebration.sublevelTitle}
            </span>
            {celebration.coinsEarned > 0 && (
              <span className="font-mono-num text-[11px] font-bold text-amber-200 whitespace-nowrap">
                +{celebration.coinsEarned}🪙
              </span>
            )}
            {celebration.reward && (
              <span className="text-[11px] font-bold text-[#82B6FF] truncate">
                · {celebration.reward.icon} {celebration.reward.title}
              </span>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
