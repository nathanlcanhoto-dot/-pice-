import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { CharacterClass } from '../../types/apice';

export interface ClassLevelUpCelebration {
  id: string;
  characterClass: CharacterClass;
  newLevel: number;
  classTotalXp: number;
}

interface ClassLevelUpModalProps {
  celebration: ClassLevelUpCelebration | null;
  onDismiss: () => void;
}

const CLASS_BADGE_STYLES: Record<CharacterClass, string> = {
  Atleta: 'border-emerald-400/65 text-emerald-300',
  Estudioso: 'border-purple-400/65 text-purple-300',
  Empreendedor: 'border-amber-400/65 text-amber-300',
  Disciplinado: 'border-[#438DFF]/70 text-[#82B6FF]',
};

export const ClassLevelUpModal: React.FC<ClassLevelUpModalProps> = ({
  celebration,
  onDismiss,
}) => {
  useEffect(() => {
    if (!celebration) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [celebration, onDismiss]);

  return (
    <AnimatePresence>
      {celebration && (
        <motion.div
          key={celebration.id}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -12, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.95 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="pointer-events-none fixed top-[96px] lg:top-14 left-1/2 -translate-x-1/2 z-50 w-fit max-w-[92vw]"
        >
          <div
            className={`flex items-center gap-2 rounded-full border bg-[#0A182E]/95 backdrop-blur-md px-3.5 py-1.5 shadow-[0_6px_22px_rgba(6,16,34,0.7)] ${
              CLASS_BADGE_STYLES[celebration.characterClass]
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="text-xs font-extrabold tracking-wide whitespace-nowrap">
              {celebration.characterClass.toUpperCase()} · NV. {celebration.newLevel}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
