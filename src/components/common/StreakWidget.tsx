import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Flame } from 'lucide-react';
import { computeStreak, getTodayISO } from '../../utils/rpg';

interface StreakWidgetProps {
  consistencyLog: Record<string, number>;
  onCheckIn?: () => void;
  isCheckedInToday?: boolean;
}

export const StreakWidget: React.FC<StreakWidgetProps> = ({
  consistencyLog,
  onCheckIn,
  isCheckedInToday,
}) => {
  const todayISO = getTodayISO();
  const streak = computeStreak(consistencyLog, todayISO);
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
  const weekNames = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

  const weekDays = weekLabels.map((label, idx) => {
    const d = new Date(todayDate);
    d.setDate(todayDate.getDate() - mondayOffset + idx);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dateISO = `${y}-${m}-${day}`;
    const isToday = dateISO === todayISO;
    const hasDone = (consistencyLog[dateISO] ?? 0) > 0;
    const isMarked = isToday || hasDone;
    return {
      dateISO,
      label,
      name: weekNames[idx],
      isToday,
      hasDone,
      isMarked,
    };
  });

  let flameColor = 'text-slate-500';
  let flameBg = 'bg-slate-800/80 border-slate-700';
  let badgeText = 'Comece hoje!';
  let isGold = false;

  if (streak >= 7) {
    flameColor = 'text-amber-400';
    flameBg =
      'bg-amber-500/20 border-amber-400/50 shadow-[0_0_20px_rgba(251,191,36,0.3)]';
    badgeText = 'EM CHAMAS!';
    isGold = true;
  } else if (streak >= 1) {
    flameColor = 'text-orange-400';
    flameBg = 'bg-orange-500/20 border-orange-400/50';
    badgeText = `${streak} ${streak === 1 ? 'dia seguido' : 'dias seguidos'}`;
  }

  return (
    <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3 w-full sm:w-auto">
        <motion.div
          animate={
            shouldJump
              ? { y: [0, -14, 0, -7, 0], scale: [1, 1.2, 1, 1.1, 1] }
              : { y: 0, scale: 1 }
          }
          transition={{ duration: 0.6 }}
          className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${flameBg}`}
        >
          <Flame className={`w-7 h-7 animate-flame-sway ${flameColor}`} />
        </motion.div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-xl font-extrabold text-[#EAF1FF] font-mono-num">
              🔥 {streak} {streak === 1 ? 'dia' : 'dias'}
            </span>
            <span
              className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                isGold
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                  : 'bg-[#12315B] text-[#82B6FF]'
              }`}
            >
              {badgeText}
            </span>
          </div>
          <p className="text-xs text-[#8CA8D4] mt-0.5 truncate">
            {streak === 0
              ? 'Faça qualquer ação hoje para ativar seu streak!'
              : 'Mantenha 1 ação por dia para não zerar.'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
        {/* 7 círculos na ordem sequencial: S - T - Q - Q - S - S - D */}
        <div className="flex items-center gap-1.5">
          {weekDays.map((d) => (
              <div
                key={d.dateISO}
                title={`${d.name} (${d.dateISO})`}
                className={`relative w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-mono-num font-bold transition-all ${
                  d.isMarked
                    ? 'bg-[#438DFF] text-white shadow-sm shadow-[#438DFF]/30'
                    : 'bg-[#081426] border border-[#1D3E73] text-[#6E89B4]'
                }`}
              >
                <span className="leading-none -translate-y-[1.5px]">{d.label}</span>
                <span className="absolute bottom-[2.5px] left-1/2 -translate-x-1/2 text-[7.5px] leading-none">
                  {d.isMarked ? '✓' : '·'}
                </span>
              </div>
          ))}
        </div>

        {onCheckIn && (
          <button
            type="button"
            onClick={onCheckIn}
            disabled={isCheckedInToday}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shadow-md ${
              isCheckedInToday
                ? 'bg-emerald-600/30 border border-emerald-400/40 text-emerald-300 cursor-default'
                : 'bg-[#438DFF] text-[#EAF1FF] hover:bg-[#5A9CFF]'
            }`}
          >
            {isCheckedInToday ? '✓ Presença hoje' : 'Estou aqui hoje (+20 XP)'}
          </button>
        )}
      </div>
    </div>
  );
};
