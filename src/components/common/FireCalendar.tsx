import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ApiceUserData, Workout } from '../../types/apice';
import { computeStreak, getTodayISO } from '../../utils/rpg';
import {
  HandDrawnFlameIcon,
  HandDrawnCheckIcon,
  HandDrawnXIcon,
} from './HandDrawnIcons';

interface FireCalendarProps {
  user: ApiceUserData;
  onOpenTitles?: () => void;
}

const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const FireCalendar: React.FC<FireCalendarProps> = ({ user }) => {
  const todayISO = getTodayISO();
  const [todayYear, todayMonth] = todayISO.split('-').map(Number);

  const [viewYear, setViewYear] = useState<number>(todayYear);
  const [viewMonth, setViewMonth] = useState<number>(todayMonth - 1);
  const [selectedDayISO, setSelectedDayISO] = useState<string | null>(null);

  const handlePrevMonth = () => {
    setViewMonth((m) => {
      if (m === 0) {
        setViewYear((y) => y - 1);
        return 11;
      }
      return m - 1;
    });
  };

  const handleNextMonth = () => {
    setViewMonth((m) => {
      if (m === 11) {
        setViewYear((y) => y + 1);
        return 0;
      }
      return m + 1;
    });
  };

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

  const {
    workoutLog,
    workoutsByDate,
    missionsCountByDate,
    bossDamageByDate,
    bossDefeatedSet,
    currentStreak,
    firstUsageDateISO,
  } = useMemo(() => {
    const wLog: Record<string, number> = {};
    const wByDate = new Map<string, Workout[]>();

    for (const wk of user.workouts) {
      wLog[wk.date] = (wLog[wk.date] ?? 0) + 1;
      const arr = wByDate.get(wk.date) ?? [];
      arr.push(wk);
      wByDate.set(wk.date, arr);
    }

    const mByDate = new Map<string, number>();
    for (const task of user.tasks) {
      for (const d of task.completedDates) {
        mByDate.set(d, (mByDate.get(d) ?? 0) + 1);
      }
    }

    const bossDmg: Record<string, number> = {
      ...(user.weeklyBoss?.damageByDate ?? {}),
    };

    const defeatedSet = new Set<string>(user.bossDefeatedDates ?? []);
    if (
      user.weeklyBoss?.status === 'defeated' &&
      user.weeklyBoss.defeatedAtDate
    ) {
      defeatedSet.add(user.weeklyBoss.defeatedAtDate);
    }

    const curr = computeStreak(user.consistencyLog, todayISO, user.streakResetDate);

    let earliest = user.profile?.createdAt || todayISO;
    for (const w of user.workouts) {
      if (w.date && w.date < earliest) earliest = w.date;
    }
    for (const d of Object.keys(user.consistencyLog)) {
      if (d && d < earliest) earliest = d;
    }
    for (const t of user.tasks) {
      for (const d of t.completedDates) {
        if (d && d < earliest) earliest = d;
      }
    }

    return {
      workoutLog: wLog,
      workoutsByDate: wByDate,
      missionsCountByDate: mByDate,
      bossDamageByDate: bossDmg,
      bossDefeatedSet: defeatedSet,
      currentStreak: curr,
      firstUsageDateISO: earliest,
    };
  }, [user, todayISO]);

  const cells: { dayNum: number | null; dateISO: string | null }[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push({ dayNum: null, dateISO: null });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const mStr = String(viewMonth + 1).padStart(2, '0');
    const dStr = String(d).padStart(2, '0');
    cells.push({ dayNum: d, dateISO: `${viewYear}-${mStr}-${dStr}` });
  }

  const selectedSummary = useMemo(() => {
    if (!selectedDayISO) return null;
    const [, m, d] = selectedDayISO.split('-');
    const dayLabel = `${d}/${m}`;
    const workouts = workoutsByDate.get(selectedDayISO) ?? [];
    const missionsCount = missionsCountByDate.get(selectedDayISO) ?? 0;
    const bossDmg = bossDamageByDate[selectedDayISO] ?? 0;
    const killedBoss = bossDefeatedSet.has(selectedDayISO);

    const workoutLabel =
      workouts.length > 0
        ? workouts
            .map((w) => {
              if (w.activityName && w.metricValue && w.metricUnit) {
                return `${w.activityName} ${w.metricValue} ${w.metricUnit}`;
              }
              return `${w.type} (${w.durationMinutes} min)`;
            })
            .join(', ')
        : 'Nenhum treino registrado';

    const parts: string[] = [workoutLabel];
    if (missionsCount > 0) {
      parts.push(`${missionsCount} ${missionsCount === 1 ? 'missão' : 'missões'}`);
    }
    if (bossDmg > 0) {
      parts.push(`Dano no Boss -${bossDmg} HP`);
    }
    if (killedBoss) {
      parts.push('👑 Boss derrotado!');
    }

    return {
      dayLabel,
      fullLine: `Dia ${dayLabel}: ${parts.join(' + ')}`,
    };
  }, [
    selectedDayISO,
    workoutsByDate,
    missionsCountByDate,
    bossDamageByDate,
    bossDefeatedSet,
    user.consistencyLog,
  ]);

  return (
    <section
      aria-label="Streak e Calendário"
      className="rounded-2xl border border-[#1D3E73]/40 bg-[#0E203C] p-4 space-y-3.5 shadow-md"
    >
      {/* 1. TOPO ÚNICO: Streak esquerdo + Mês direito na mesma linha */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#1D3E73]/30">
        {/* Esquerda: Fogo desenhado + Linha única "X dias seguidos" */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-orange-500/15 border border-orange-400/40 flex items-center justify-center shrink-0">
            <HandDrawnFlameIcon size={28} className="w-7 h-7 animate-flame-sway" />
          </div>
          <span className="font-display text-base sm:text-lg font-bold text-white font-mono-num leading-tight tracking-tight">
            {currentStreak === 1 ? '1 dia seguido' : `${currentStreak} dias seguidos`}
          </span>
        </div>

        {/* Direita: Título do mês com setas discretas */}
        <div className="flex items-center gap-1.5 bg-[#081426]/60 border border-[#1D3E73]/50 rounded-xl px-2.5 py-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Mês anterior"
            className="p-0.5 text-[#8CA8D4] hover:text-white transition-colors active:scale-[0.95]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-display text-xs sm:text-sm font-bold text-[#EAF1FF] min-w-[75px] text-center select-none">
            {MONTH_NAMES[viewMonth]}
          </span>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Próximo mês"
            className="p-0.5 text-[#8CA8D4] hover:text-white transition-colors active:scale-[0.95]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. CALENDÁRIO EMBAIXO com micro-animação de deslize suave (0.3s) ao trocar de mês */}
      <motion.div
        key={`${viewYear}-${viewMonth}`}
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="space-y-2"
      >
        {/* Dias da semana */}
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-[#8CA8D4]">
          {WEEKDAYS.map((wd) => (
            <div key={wd} className="py-0.5">
              {wd}
            </div>
          ))}
        </div>

        {/* Grade de dias do mês */}
        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((cell, idx) => {
            if (!cell.dayNum || !cell.dateISO) {
              return <div key={`empty-${idx}`} className="aspect-square" />;
            }

            const dateISO = cell.dateISO;
            const isToday = dateISO === todayISO;
            const isFuture = dateISO > todayISO;
            const isBeforeCreation = dateISO < firstUsageDateISO;
            const isPast = dateISO < todayISO && !isBeforeCreation;

            const hasDone =
              (user.consistencyLog[dateISO] ?? 0) > 0 ||
              (workoutLog[dateISO] ?? 0) > 0 ||
              bossDefeatedSet.has(dateISO);

            const missed = isPast && !hasDone;
            const isSelected = selectedDayISO === dateISO;

            let tileClasses = 'bg-[#12223c] text-slate-400 border border-slate-700/40';

            if (isBeforeCreation) {
              tileClasses = 'bg-white/[0.01] border border-white/[0.03] text-white/10 cursor-default';
            } else if (isFuture) {
              tileClasses = 'bg-white/[0.02] border border-white/[0.04] text-white/25 cursor-default';
            } else if (hasDone) {
              tileClasses = 'bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-sm border-blue-500/50';
            } else if (missed) {
              tileClasses = 'bg-rose-950/30 border border-rose-500/25 text-rose-300';
            } else if (isToday) {
              tileClasses = 'bg-[#081426] border-2 border-blue-400 text-[#EAF1FF] shadow-[0_0_8px_rgba(59,130,246,0.3)]';
            }

            const selectedRing = isSelected ? 'ring-2 ring-white' : '';

            return (
              <button
                key={dateISO}
                type="button"
                disabled={isBeforeCreation}
                onClick={() => {
                  if (!isBeforeCreation) {
                    setSelectedDayISO(isSelected ? null : dateISO);
                  }
                }}
                className={`aspect-square rounded-xl flex flex-col items-center justify-center p-0.5 text-xs font-mono-num relative transition-all active:scale-[0.95] ${tileClasses} ${selectedRing}`}
              >
                {isBeforeCreation ? (
                  <span className="text-[10px] text-white/15">{cell.dayNum}</span>
                ) : hasDone ? (
                  <div className="flex flex-col items-center justify-center leading-none">
                    <HandDrawnCheckIcon size={14} className="w-3.5 h-3.5" />
                    <span className="text-[9px] font-bold text-white/90 mt-0.5">{cell.dayNum}</span>
                  </div>
                ) : missed ? (
                  <div className="flex flex-col items-center justify-center leading-none">
                    <HandDrawnXIcon size={13} className="w-3 h-3" />
                  </div>
                ) : (
                  <span className={`text-[10px] ${isToday ? 'font-extrabold text-blue-300' : 'font-semibold'}`}>
                    {cell.dayNum}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Detalhe do dia selecionado */}
      {selectedSummary && (
        <div className="rounded-xl border border-[#1D3E73] bg-[#081426] px-3 py-2 flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-[#EAF1FF] truncate text-[11px]">
            {selectedSummary.fullLine}
          </span>
          <button
            type="button"
            onClick={() => setSelectedDayISO(null)}
            className="text-[#82B6FF] hover:text-white font-bold shrink-0 text-xs px-1 active:scale-[0.95]"
          >
            ✕
          </button>
        </div>
      )}
    </section>
  );
};
