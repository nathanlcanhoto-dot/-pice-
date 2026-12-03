import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Flame } from 'lucide-react';
import { computeStreak, getTodayISO } from '../../utils/rpg';

interface StreakWidgetProps {
  consistencyLog: Record<string, number>;
  streakResetDate?: string;
  onCheckIn?: () => void;
  isCheckedInToday?: boolean;
}

export const StreakWidget: React.FC<StreakWidgetProps> = ({
  consistencyLog,
  streakResetDate,
  isCheckedInToday,
}) => {
  const todayISO = getTodayISO();
  const streak = computeStreak(consistencyLog, todayISO, streakResetDate);
  const prevCheckedRef = useRef<boolean>(Boolean(isCheckedInToday));
  const [shouldJump, setShouldJump] = useState(false);

  useEffect(() => {
    const nowChecked = Boolean(isCheckedInToday);
    if (!prevCheckedRef.current && nowChecked) {
      setShouldJump(true);
      const t = setTimeout(() => setShouldJump(false), 700);
      prevCheckedRef.current = nowChecked;
      return () => clearTimeout(t);
    }
    prevCheckedRef.current = nowChecked;
  }, [isCheckedInToday]);

  // Compute current calendar week starting on Monday (Segunda-feira):
  // S - T - Q - Q - S - S - D
  const [yearStr, monthStr, dayStr] = todayISO.split('-');
  const todayDate = new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr), 12, 0, 0);
  const jsDay = todayDate.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const mondayOffset = (jsDay + 6) % 7; // Monday = 0, Tuesday = 1, ..., Sunday = 6

  const weekLabels = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

  const weekDays = weekLabels.map((label, idx) => {
    const d = new Date(todayDate);
    d.setDate(todayDate.getDate() - mondayOffset + idx);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dateISO = `${y}-${m}-${day}`;
    const hasDone =
      (consistencyLog[dateISO] ?? 0) > 0 &&
      (!streakResetDate || dateISO > streakResetDate);
    return {
      dateISO,
      label,
      hasDone,
    };
  });

  return (
    <div className="rounded-2xl border border-[#1D3E73]/40 bg-[#0E203C] px-3.5 pt-3 pb-2.5 sm:px-4 sm:pt-3.5 sm:pb-3 space-y-2.5">
      {/* Linha 1: Lado esquerdo (ícone + dias) e Lado direito (2 linhas em cinza) na MESMA linha */}
      <div className="flex items-center justify-between gap-3">
        {/* Do lado esquerdo: ícone grande de fogo + "3 dias" em negrito */}
        <div className="flex items-center gap-3">
          <motion.div
            animate={
              shouldJump
                ? { y: [0, -12, 0, -6, 0], scale: [1, 1.15, 1, 1.08, 1] }
                : { y: 0, scale: 1 }
            }
            transition={{ duration: 0.6 }}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-orange-500/15 border border-orange-400/40 flex items-center justify-center shrink-0"
          >
            <Flame className="w-6 h-6 sm:w-7 sm:h-7 text-orange-400 fill-orange-400/20 animate-flame-sway" />
          </motion.div>
          <span className="font-display text-lg sm:text-xl font-bold text-[#EAF1FF] font-mono-num">
            {streak} {streak === 1 ? 'dia' : 'dias'}
          </span>
        </div>

        {/* Do lado direito, na MESMA linha, alinhado à direita e em 2 linhas pequenas em cinza */}
        <div className="text-right text-xs font-medium leading-tight select-none">
          <div className="text-[#8CA8D4] font-semibold">
            {streak} {streak === 1 ? 'dia de fogo.' : 'dias de fogo.'}
          </div>
          <div className="text-[#6C85AA] text-[11px] mt-0.5">
            O hábito tá criando raiz.
          </div>
        </div>
      </div>

      {/* Embaixo: só as 7 bolinhas da semana, sem nenhum texto embaixo delas */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {weekDays.map((d) => (
          <div key={d.dateISO} className="flex flex-col items-center gap-1">
            <span className="text-[10px] font-semibold text-[#8CA8D4] leading-none select-none">
              {d.label}
            </span>
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                d.hasDone
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-[#081426] border border-white/[0.08]'
              }`}
            >
              {d.hasDone && <span>✓</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
