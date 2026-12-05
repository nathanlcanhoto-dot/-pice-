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

  const [yearStr, monthStr, dayStr] = todayISO.split('-');
  const todayDate = new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr), 12, 0, 0);
  const jsDay = todayDate.getDay();
  const mondayOffset = (jsDay + 6) % 7;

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
    <div className="rounded-2xl border border-[#1D3E73]/40 bg-[#0E203C] px-3.5 pt-3 pb-3 sm:px-4 sm:pt-3.5 sm:pb-3.5 space-y-3">
      <div className="flex items-center justify-between gap-3">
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

        <div className="text-right text-xs font-medium leading-tight select-none">
          <div className="text-[#8CA8D4] font-semibold">
            {streak} {streak === 1 ? 'dia de fogo.' : 'dias de fogo.'}
          </div>
          <div className="text-[#6C85AA] text-[11px] mt-0.5">
            O hábito tá criando raiz.
          </div>
        </div>
      </div>

      {/* Fileira de dias limpa, com linha de progresso fina e bolinhas elegantes */}
      <div className="relative pt-1 pb-0.5 px-1">
        {/* Linha fina ligando as bolinhas */}
        <div className="absolute top-[22px] left-4 right-4 h-[2px] bg-[#1D3E73]/50 z-0" />

        <div className="relative z-10 flex items-center justify-between">
          {weekDays.map((d) => {
            const isToday = d.dateISO === todayISO;
            return (
              <div key={d.dateISO} className="flex flex-col items-center gap-1.5">
                <span className="text-[10px] font-medium text-slate-400 leading-none select-none">
                  {d.label}
                </span>
                <div
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                    d.hasDone
                      ? isToday
                        ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white ring-2 ring-blue-400/60 shadow-sm'
                        : 'bg-blue-600/85 text-white'
                      : isToday
                      ? 'bg-gradient-to-br from-blue-500/30 to-blue-600/30 text-blue-200 ring-2 ring-blue-400/50 border border-blue-400/40'
                      : 'bg-[#12223c] text-slate-400 border border-slate-700/50'
                  }`}
                >
                  {d.hasDone ? (
                    <span className="text-xs">✓</span>
                  ) : isToday ? (
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
