import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { ApiceUserData, Workout } from '../../types/apice';
import { computeStreak, getTodayISO } from '../../utils/rpg';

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

    const curr = computeStreak(wLog, todayISO);

    return {
      workoutLog: wLog,
      workoutsByDate: wByDate,
      missionsCountByDate: mByDate,
      bossDamageByDate: bossDmg,
      bossDefeatedSet: defeatedSet,
      currentStreak: curr,
    };
  }, [user.workouts, user.tasks, user.weeklyBoss, user.bossDefeatedDates, todayISO]);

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
  ]);

  return (
    <section
      aria-label="Calendário de Fogo"
      className="rounded-2xl border border-[#1D3E73]/30 bg-[#0D1E38]/60 p-3.5 sm:p-4 space-y-2.5"
    >
      {/* 1. Mês centralizado com setinhas para trocar de mês */}
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={handlePrevMonth}
          aria-label="Mês anterior"
          className="p-1 text-[#8CA8D4] hover:text-white transition-colors flex items-center justify-center"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="font-display text-base font-bold text-[#EAF1FF] tracking-tight min-w-[100px] text-center select-none">
          {MONTH_NAMES[viewMonth]}
        </span>
        <button
          type="button"
          onClick={handleNextMonth}
          aria-label="Próximo mês"
          className="p-1 text-[#8CA8D4] hover:text-white transition-colors flex items-center justify-center"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Sequência centralizada */}
      <p className="text-xs font-semibold text-[#82B6FF] text-center">
        🔥 Sequência: {currentStreak} {currentStreak === 1 ? 'dia' : 'dias'}
      </p>

      {/* 6 & 7. Container alinhado para dias da semana e grid menor */}
      <div className="max-w-xs sm:max-w-sm mx-auto space-y-1.5">
        {/* 6. Weekdays rigorosamente alinhados sobre cada coluna */}
        <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-semibold text-[#8CA8D4]">
          {WEEKDAYS.map((wd) => (
            <div key={wd} className="py-0.5">
              {wd}
            </div>
          ))}
        </div>

        {/* 7. Grid de dias menor, mais espaçado, sem sombra neon */}
        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((cell, idx) => {
            if (!cell.dayNum || !cell.dateISO) {
              return <div key={`empty-${idx}`} className="aspect-square" />;
            }

            const dateISO = cell.dateISO;
            const isToday = dateISO === todayISO;
            const isFuture = dateISO > todayISO;
            const isPast = dateISO < todayISO;
            const trained = (workoutLog[dateISO] ?? 0) > 0;
            const killedBoss = bossDefeatedSet.has(dateISO);
            const missed = isPast && !trained && !killedBoss;
            const isSelected = selectedDayISO === dateISO;

            // 5. Dias vazios futuros: cinza muito escuro e transparente, quase invisível
            let tileClasses =
              'bg-white/[0.02] border border-white/[0.04] text-[#8CA8D4]/20 cursor-default';

            if (killedBoss) {
              tileClasses =
                'bg-gradient-to-br from-amber-500 to-yellow-600 text-slate-950';
            } else if (trained) {
              // 3. Dias com treino: azul escuro com 🔥 branco, sem borda extra
              tileClasses = 'bg-[#163868] text-white hover:bg-[#1E457F] border-0';
            } else if (missed) {
              tileClasses =
                'bg-rose-950/40 border border-rose-500/30 text-rose-300';
            } else if (isToday) {
              tileClasses =
                'bg-[#081426] border border-[#23487C] text-[#EAF1FF]';
            }

            // 4. Dia selecionado: borda branca fina de 1px
            const selectedClasses = isSelected
              ? 'ring-1 ring-white border-white'
              : '';

            return (
              <button
                key={dateISO}
                type="button"
                onClick={() => {
                  setSelectedDayISO(isSelected ? null : dateISO);
                }}
                className={`aspect-square rounded-lg flex flex-col items-center justify-center p-0.5 text-xs font-mono-num relative transition-all ${tileClasses} ${selectedClasses}`}
              >
                {killedBoss ? (
                  <span className="text-xs leading-none" title="Matou Boss">
                    👑
                  </span>
                ) : missed ? (
                  <span className="text-[11px] font-bold text-rose-400 leading-none">
                    ✕
                  </span>
                ) : trained ? (
                  <div className="flex flex-col items-center justify-center leading-none">
                    <Flame className="w-3 h-3 text-white fill-white shrink-0" />
                    <span className="font-bold text-[10px] text-white mt-0.5">
                      {cell.dayNum}
                    </span>
                  </div>
                ) : (
                  // 4. Sem texto "HOJE" dentro, só o número
                  <span
                    className={`text-[10px] ${
                      isFuture ? 'text-white/20' : 'font-semibold text-[#8CA8D4]'
                    }`}
                  >
                    {cell.dayNum}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Detail if tapped */}
      {selectedSummary && (
        <div className="rounded-xl border border-[#1D3E73] bg-[#081426] px-3 py-2 flex items-center justify-between gap-2 text-xs max-w-xs sm:max-w-sm mx-auto">
          <span className="font-medium text-[#EAF1FF] truncate text-[11px]">
            {selectedSummary.fullLine}
          </span>
          <button
            type="button"
            onClick={() => setSelectedDayISO(null)}
            className="text-[#82B6FF] hover:text-white font-bold shrink-0 text-xs px-1"
          >
            ✕
          </button>
        </div>
      )}
    </section>
  );
};
