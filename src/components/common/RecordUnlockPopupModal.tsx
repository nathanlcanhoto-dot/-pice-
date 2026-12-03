import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Trophy, X } from 'lucide-react';
import { RecordUnlockPopupData } from '../../types/apice';
import { fireSmallRecordConfetti, playNewRecordBell } from '../../utils/feedbackEffects';

interface RecordUnlockPopupModalProps {
  recordPopup: RecordUnlockPopupData | null;
  onDismiss: () => void;
}

export const RecordUnlockPopupModal: React.FC<RecordUnlockPopupModalProps> = ({
  recordPopup,
  onDismiss,
}) => {
  useEffect(() => {
    if (!recordPopup) return;
    playNewRecordBell();
    fireSmallRecordConfetti();
  }, [recordPopup]);

  if (!recordPopup) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Novo Recorde"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.88, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="relative w-full max-w-sm rounded-3xl border border-amber-400/75 bg-gradient-to-br from-[#1B1907] via-[#0D1E38] to-[#081426] p-6 text-center space-y-4 shadow-[0_0_40px_rgba(251,191,36,0.32)]"
      >
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fechar"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full flex items-center justify-center text-[#9BB5DC] hover:bg-white/10 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mx-auto w-14 h-14 rounded-2xl border border-amber-400/60 bg-amber-500/20 flex items-center justify-center shadow-[0_0_18px_rgba(251,191,36,0.4)]">
          <Trophy className="w-7 h-7 text-amber-300" />
        </div>

        <div className="space-y-1.5">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-amber-200">
            🏆 NOVO RECORDE! {recordPopup.activityName} {recordPopup.valueLabel}!
          </h2>
          {recordPopup.extraNames && recordPopup.extraNames.length > 0 && (
            <p className="text-xs text-amber-300/90 font-semibold">
              Também bateu recorde em: {recordPopup.extraNames.join(', ')}
            </p>
          )}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3 py-1 text-xs font-mono-num font-extrabold text-emerald-300 mt-1">
            +{recordPopup.xpBonus} XP extra · Boss -80 HP
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="w-full min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-extrabold transition-colors"
        >
          Continuar
        </button>
      </motion.div>
    </div>
  );
};
