import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { ApiceUserData, Workout } from '../../types/apice';
import {
  computeMaxStreak,
  computeStreak,
  getTodayISO,
} from '../../utils/rpg';
import { shiftDateISO } from '../../utils/bossEngine';
import {
  getEquippedTitleInfo,
  getTitleBadgeClasses,
} from '../../data/titlesAndSkins';
import { UserAvatarSkin } from './UserAvatarSkin';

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

function getFireHeatTier(streak: number): {
  label: string;
  badgeClass: string;
  flameTextClass: string;
} {
  if (streak >= 30) {
    return {
      label: 'Fogo Dourado',
      badgeClass:
        'border-amber-300 bg-amber-500/20 text-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.45)]',
      flameTextClass: 'text-amber-300',
    };
  }
  if (streak >= 14) {
    return {
      label: 'Fogo Vermelho',
      badgeClass:
        'border-rose-400/70 bg-rose-500/20 text-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.35)]',
      flameTextClass: 'text-rose-400',
    };
  }
  if (streak >= 7) {
    return {
      label: 'Fogo Laranja',
      badgeClass:
        'border-orange-400/70 bg-orange-500/20 text-orange-200 shadow-[0_0_12px_rgba(249,115,22,0.35)]',
      flameTextClass: 'text-orange-400',
    };
  }
  return {
    label: 'Fogo Azul',
    badgeClass: 'border-[#438DFF]/60 bg-[#12315B] text-[#82B6FF]',
    flameTextClass: 'text-[#60A5FA]',
  };
}

function computeLastLostWorkoutStreak(
  workoutLog: Record<string, number>,
  todayISO: string
): number {
  const yesterdayISO = shiftDateISO(todayISO, -1);
  if ((workoutLog[todayISO] ?? 0) > 0 || (workoutLog[yesterdayISO] ?? 0) > 0) {
    return 0;
  }
  const pastDates = Object.keys(workoutLog)
    .filter((d) => d < yesterdayISO && (workoutLog[d] ?? 0) > 0)
    .sort();
  if (pastDates.length === 0) return 0;

  let count = 1;
  let cursor = pastDates[pastDates.length - 1];
  while (true) {
    const prev = shiftDateISO(cursor, -1);
    if ((workoutLog[prev] ?? 0) > 0) {
      count += 1;
      cursor = prev;
    } else {
      break;
    }
  }
  return count;
}

export const FireCalendar: React.FC<FireCalendarProps> = ({
  user,
  onOpenTitles,
}) => {
  const todayISO = getTodayISO();
  const [viewMonth, setViewMonth] = useState(() => {
    const [y, m] = todayISO.split('-').map(Number);
    return { year: y, month: m - 1 };
  });
  const [selectedDayISO, setSelectedDayISO] = useState<string | null>(null);

  const year = viewMonth.year;
  const month = viewMonth.month;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const {
    workoutLog,
    workoutsByDate,
    missionsCountByDate,
    bossDamageByDate,
    bossDefeatedSet,
    currentStreak,
    maxStreak,
    lostStreak,
    trainedInMonthCount,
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
    const max = computeMaxStreak(wLog);
    const lost = curr === 0 ? computeLastLostWorkoutStreak(wLog, todayISO) : 0;

    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
    const trainedInMonth = Object.keys(wLog).filter(
      (d) => d.startsWith(monthPrefix) && wLog[d] > 0
    ).length;

    return {
      workoutLog: wLog,
      workoutsByDate: wByDate,
      missionsCountByDate: mByDate,
      bossDamageByDate: bossDmg,
      bossDefeatedSet: defeatedSet,
      currentStreak: curr,
      maxStreak: max,
      lostStreak: lost,
      trainedInMonthCount: trainedInMonth,
    };
  }, [
    user.workouts,
    user.tasks,
    user.weeklyBoss,
    user.bossDefeatedDates,
    todayISO,
    year,
    month,
  ]);

  const heatTier = getFireHeatTier(currentStreak);
  const equippedTitle = getEquippedTitleInfo(user);
  const titleClasses = getTitleBadgeClasses(equippedTitle.color);

  const cells: { dayNum: number | null; dateISO: string | null }[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push({ dayNum: null, dateISO: null });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const mStr = String(month + 1).padStart(2, '0');
    const dStr = String(d).padStart(2, '0');
    cells.push({ dayNum: d, dateISO: `${year}-${mStr}-${dStr}` });
  }

  const prevMonth = () => {
    setViewMonth((p) =>
      p.month === 0 ? { year: p.year - 1, month: 11 } : { ...p, month: p.month - 1 }
    );
    setSelectedDayISO(null);
  };

  const nextMonth = () => {
    setViewMonth((p) =>
      p.month === 11 ? { year: p.year + 1, month: 0 } : { ...p, month: p.month + 1 }
    );
    setSelectedDayISO(null);
  };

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
      className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5 space-y-4 shadow-[0_8px_28px_rgba(8,20,38,0.45)]"
    >
      {/* Header + Equipped Skin / Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <UserAvatarSkin user={user} size="sm" />
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-extrabold text-[#EAF1FF] truncate">
              🔥 Calendário de Fogo - {MONTH_NAMES[month]}
            </h2>
            <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-[#8CA8D4]">
              <span>{user.profile.name}</span>
              <span>·</span>
              <button
                type="button"
                onClick={onOpenTitles}
                className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-bold hover:brightness-110 ${titleClasses.pill}`}
              >
                <span>{equippedTitle.icon}</span>
                <span>&ldquo;{equippedTitle.name}&rdquo;</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Mês anterior"
            className="w-8 h-8 rounded-lg border border-[#1D3E73] bg-[#081426] flex items-center justify-center text-[#8CA8D4] hover:text-[#EAF1FF] hover:border-[#438DFF]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono-num font-bold text-[#EAF1FF] px-2">
            {MONTH_NAMES[month].slice(0, 3)}/{year}
          </span>
          <button
            type="button"
            onClick={nextMonth}
            aria-label="Próximo mês"
            className="w-8 h-8 rounded-lg border border-[#1D3E73] bg-[#081426] flex items-center justify-center text-[#8CA8D4] hover:text-[#EAF1FF] hover:border-[#438DFF]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Contador de Fogo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div
          className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 ${heatTier.badgeClass}`}
        >
          <div className="flex items-center gap-2 font-bold">
            <Flame className={`w-4 h-4 animate-flame-sway ${heatTier.flameTextClass}`} />
            <span>
              🔥 Sequência atual:{' '}
              <span className="font-mono-num">
                {currentStreak} {currentStreak === 1 ? 'dia' : 'dias'}
              </span>
            </span>
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-wide opacity-90">
            {heatTier.label}
          </span>
        </div>

        <div className="rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 py-2.5 flex items-center justify-between font-semibold text-[#D3E2FA]">
          <span>Maior sequência:</span>
          <span className="font-mono-num font-extrabold text-[#82B6FF]">
            {maxStreak} {maxStreak === 1 ? 'dia' : 'dias'}
          </span>
        </div>

        <div className="rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 py-2.5 flex items-center justify-between font-semibold text-[#D3E2FA]">
          <span>Dias treinados no mês:</span>
          <span className="font-mono-num font-extrabold text-[#82B6FF]">
            {trainedInMonthCount}/{daysInMonth}
          </span>
        </div>
      </div>

      {/* Aviso de Fogo Perdido */}
      {lostStreak > 0 && (
        <div className="rounded-xl border border-rose-500/50 bg-rose-500/15 px-3.5 py-2.5 text-xs font-bold text-rose-200">
          💔 Você perdeu seu fogo de {lostStreak}{' '}
          {lostStreak === 1 ? 'dia' : 'dias'}! Comece de novo hoje.
        </div>
      )}

      {/* Legenda de Cores */}
      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#9BB5DC]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-[#2563EB] inline-block" /> Treinou (🔥)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-rose-600/80 inline-block" /> Falhou (✕)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-amber-400 inline-block" /> Matou Boss (👑)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded border-2 border-white inline-block" /> Hoje
        </span>
      </div>

      {/* Weekdays */}
      <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-[#8CA8D4]">
        {WEEKDAYS.map((wd) => (
          <div key={wd}>{wd}</div>
        ))}
      </div>

      {/* Calendar Grid (7 columns) */}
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

          let tileClasses =
            'bg-[#0A1322] border border-[#1D3E73]/30 text-[#4F678E] cursor-not-allowed';

          if (killedBoss) {
            tileClasses =
              'bg-gradient-to-br from-amber-400 to-yellow-600 border border-amber-200 text-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.55)]';
          } else if (trained) {
            tileClasses =
              'bg-[#2563EB] border border-[#82B6FF]/80 text-white shadow-[0_0_12px_rgba(37,99,235,0.45)] hover:bg-[#3B82F6]';
          } else if (missed) {
            tileClasses =
              'bg-rose-600/80 border border-rose-400/70 text-white hover:bg-rose-600';
          } else if (isToday) {
            tileClasses =
              'bg-[#081426] border-2 border-white text-[#EAF1FF] hover:bg-[#12315B]';
          }

          return (
            <button
              key={dateISO}
              type="button"
              disabled={isFuture}
              onClick={() => {
                if (!isFuture) {
                  setSelectedDayISO(isSelected ? null : dateISO);
                }
              }}
              className={`aspect-square rounded-xl flex flex-col items-center justify-center p-0.5 text-xs font-mono-num relative transition-all ${tileClasses} ${
                isToday ? 'animate-pulse ring-2 ring-white ring-offset-1 ring-offset-[#0D1E38]' : ''
              } ${isSelected ? 'ring-2 ring-emerald-300' : ''}`}
            >
              {killedBoss ? (
                <span className="text-base sm:text-lg leading-none" title="Matou Boss">
                  👑
                </span>
              ) : missed ? (
                <span className="text-sm sm:text-base font-black leading-none">✕</span>
              ) : trained ? (
                <div className="flex flex-col items-center leading-none">
                  <span className="text-[11px] sm:text-xs">🔥</span>
                  <span className="font-extrabold text-[11px] sm:text-xs mt-0.5">
                    {cell.dayNum}
                  </span>
                </div>
              ) : isFuture ? (
                <span className="sr-only">{cell.dayNum}</span>
              ) : (
                <span className="font-bold text-xs">{cell.dayNum}</span>
              )}

              {isToday && (
                <span className="text-[8px] font-extrabold uppercase tracking-tighter text-white bg-black/45 px-1 rounded mt-0.5 leading-tight">
                  HOJE
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Past/Today Day Detail */}
      {selectedSummary && (
        <div className="rounded-xl border border-[#438DFF]/60 bg-[#081426] px-4 py-3 flex items-center justify-between gap-3 text-xs">
          <span className="font-semibold text-[#EAF1FF]">
            {selectedSummary.fullLine}
          </span>
          <button
            type="button"
            onClick={() => setSelectedDayISO(null)}
            className="text-[#82B6FF] hover:text-white font-bold shrink-0"
          >
            Fechar
          </button>
        </div>
      )}
    </section>
  );
};
