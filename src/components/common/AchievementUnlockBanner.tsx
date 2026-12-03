import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { Achievement } from '../../types/apice';
import { playAchievementChime } from '../../utils/feedbackEffects';

interface AchievementUnlockBannerProps {
  achievement: Achievement | null;
  onDismiss: () => void;
}

export const AchievementUnlockBanner: React.FC<AchievementUnlockBannerProps> = ({
  achievement,
  onDismiss,
}) => {
  useEffect(() => {
    if (!achievement) return;
    playAchievementChime();
    const timer = setTimeout(onDismiss, 4500);
    return () => clearTimeout(timer);
  }, [achievement, onDismiss]);

  return (
    <AnimatePresence>
      {achievement && (
        <motion.div
          key={achievement.id}
          initial={{ opacity: 0, y: 36, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.95 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md rounded-2xl border border-amber-400/80 bg-gradient-to-r from-[#1A1506]/95 via-[#0D1E38]/95 to-[#1A1506]/95 backdrop-blur-md p-3.5 shadow-[0_0_32px_rgba(251,191,36,0.35)]"
        >
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ y: [0, -7, 0, -4, 0] }}
              transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
              className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shrink-0 shadow-lg text-2xl text-[#081426]"
            >
              <span role="img" aria-hidden="true">
                {achievement.icon || '🏆'}
              </span>
            </motion.div>

            <div className="min-w-0 flex-1">
              <div className="text-xs font-extrabold text-amber-300 leading-snug">
                🏆 Conquista Desbloqueada: {achievement.title} +{achievement.xpBonus || 100} XP
              </div>
              <p className="text-[11px] text-[#D3E2FA] mt-0.5 truncate">
                {achievement.description}
              </p>
            </div>

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Fechar aviso de conquista"
              className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#8CA8D4] hover:bg-[#12315B] hover:text-[#EAF1FF] shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
