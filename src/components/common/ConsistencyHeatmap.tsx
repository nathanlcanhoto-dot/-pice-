import React, { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { ApiceUserData, Workout } from '../../types/apice';
import { formatDateBR, getTodayISO } from '../../utils/rpg';

interface ConsistencyHeatmapProps {
  user?: ApiceUserData;
  consistencyLog?: Record<string, number>;
  weeks?: number;
  title?: string;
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

export const ConsistencyHeatmap: React.FC<ConsistencyHeatmapProps> = ({
  user,
  consistencyLog,
  title = 'Calendário de Consistência',
}) => {
  const todayISO = getTodayISO();
  const [currentDate, setCurrentDate] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const [selectedDayISO, setSelectedDayISO] = useState<string | null>(null);

  const prevMonth = () => {
    setCurrentDate((prev) => {
      if (prev.month === 0) {
        return { year: prev.year - 1, month: 11 };
      }
      return { ...prev, month: prev.month - 1 };
    });
    setSelectedDayISO(null);
  };

  const nextMonth = () => {
    setCurrentDate((prev) => {
      if (prev.month === 11) {
        return { year: prev.year + 1, month: 0 };
      }
      return { ...prev, month: prev.month + 1 };
    });
    setSelectedDayISO(null);
  };

  const year = currentDate.year;
  const month = currentDate.month;

  // Number of days in month
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Day of week for 1st of month (0 = Sunday, 1 = Monday, etc.)
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const logData = consistencyLog || user?.consistencyLog || {};
  const activeDaysCount = Object.values(logData).filter((v) => v > 0).length;

  // Build grid cells
  const cells: { dayNum: number | null; dateISO: string | null; isFuture: boolean }[] = [];

  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push({ dayNum: null, dateISO: null, isFuture: false });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const mStr = String(month + 1).padStart(2, '0');
    const dStr = String(d).padStart(2, '0');
    const dateISO = `${year}-${mStr}-${dStr}`;
    const isFuture = dateISO > todayISO;
    cells.push({ dayNum: d, dateISO, isFuture });
  }

  const workoutsByDate = useMemo(() => {
    const map = new Map<string, Workout[]>();
    for (const w of user?.workouts ?? []) {
      const list = map.get(w.date) ?? [];
      list.push(w);
      map.set(w.date, list);
    }
    return map;
  }, [user?.workouts]);

  const selectedWorkouts = selectedDayISO ? workoutsByDate.get(selectedDayISO) ?? [] : [];
  const selectedXp = selectedDayISO ? logData[selectedDayISO] ?? 0 : 0;

  return (
    <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5 space-y-4">
      {/* Header with Title and Active Days Counter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-[#438DFF]" />
          <h3 className="font-display text-base font-bold text-[#EAF1FF]">
            {title}
          </h3>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#438DFF]/40 bg-[#12315B] px-3 py-1 text-xs font-semibold text-[#82B6FF]">
          <Flame className="w-4 h-4 text-[#438DFF]" />
          <span className="font-mono-num font-bold">{activeDaysCount} dias ativos</span>
        </div>
      </div>

      {/* Month Navigator */}
      <div className="flex items-center justify-between bg-[#081426] border border-[#1D3E73] rounded-xl px-4 py-2.5">
        <button
          type="button"
          onClick={prevMonth}
          aria-label="Mês anterior"
          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#8CA8D4] hover:bg-[#12315B] hover:text-[#EAF1FF] transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <span className="font-display text-sm font-bold text-[#EAF1FF]">
          {MONTH_NAMES[month]} {year}
        </span>

        <button
          type="button"
          onClick={nextMonth}
          aria-label="Próximo mês"
          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#8CA8D4] hover:bg-[#12315B] hover:text-[#EAF1FF] transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Weekdays Header */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-[#8CA8D4] pb-1">
        {WEEKDAYS.map((wd) => (
          <div key={wd}>{wd}</div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((cell, idx) => {
          if (!cell.dayNum || !cell.dateISO) {
            return <div key={`empty-${idx}`} className="aspect-square" />;
          }

          const dateISO = cell.dateISO;
          const isToday = dateISO === todayISO;
          const xp = logData[dateISO] ?? 0;
          const workouts = workoutsByDate.get(dateISO) ?? [];
          const hasWorkout = workouts.length > 0 || xp > 0;
          const isSelected = selectedDayISO === dateISO;

          return (
            <button
              key={dateISO}
              type="button"
              disabled={cell.isFuture}
              onClick={() => {
                if (!cell.isFuture && hasWorkout) {
                  setSelectedDayISO(isSelected ? null : dateISO);
                }
              }}
              className={`aspect-square rounded-xl flex flex-col items-center justify-center p-1 text-xs font-mono-num transition-all relative ${
                isToday ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-[#0D1E38]' : ''
              } ${
                cell.isFuture
                  ? 'opacity-30 bg-[#081426]/40 text-[#6E89B4] cursor-not-allowed border border-[#1D3E73]/30'
                  : hasWorkout
                  ? isSelected
                    ? 'bg-[#438DFF] text-white shadow-lg ring-2 ring-[#438DFF]'
                    : 'bg-[#12315B] border border-[#438DFF]/60 text-[#EAF1FF] hover:border-[#438DFF]'
                  : 'bg-[#081426] border border-[#1D3E73] text-[#9BB5DC] hover:border-[#438DFF]/40'
              }`}
            >
              <span className="font-bold text-xs">{cell.dayNum}</span>
              {hasWorkout && !cell.isFuture && (
                <span className="text-[9px] font-semibold text-[#82B6FF] mt-0.5 truncate max-w-full">
                  +{xp}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Detail panel when clicking a day with workout */}
      {selectedDayISO && (
        <div className="rounded-xl border border-[#438DFF]/50 bg-[#081426] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#82B6FF]">
              Detalhes de {formatDateBR(selectedDayISO)}
            </span>
            <button
              type="button"
              onClick={() => setSelectedDayISO(null)}
              className="text-xs text-[#8CA8D4] hover:text-[#EAF1FF]"
            >
              Fechar
            </button>
          </div>

          <div className="space-y-2">
            {selectedWorkouts.length > 0 ? (
              selectedWorkouts.map((w) => {
                const kcal = w.calories ?? Math.round(w.durationMinutes * 6);
                return (
                  <div
                    key={w.id}
                    className="rounded-lg border border-[#1D3E73] bg-[#0D1E38] p-3 text-xs space-y-1"
                  >
                    <div className="font-bold text-[#EAF1FF] flex items-center justify-between">
                      <span>{w.type}</span>
                      <span className="text-[#82B6FF]">+{w.xpEarned} XP</span>
                    </div>
                    <div className="text-[#9BB5DC] flex flex-wrap items-center gap-3 font-mono-num">
                      <span>{w.durationMinutes} min</span>
                      <span>•</span>
                      <span>{w.intensity}</span>
                      <span>•</span>
                      <span>{kcal} kcal</span>
                    </div>
                    {w.notes && <div className="text-[#8CA8D4] text-[11px] pt-1">{w.notes}</div>}
                  </div>
                );
              })
            ) : (
              <div className="text-xs text-[#9BB5DC] py-1">
                Atividade registrada com {selectedXp} XP no dia, sem treino específico cadastrado.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
