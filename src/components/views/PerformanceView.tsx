import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Dumbbell,
  Flame,
  Pencil,
  Plus,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import {
  ApiceUserData,
  PersonalRecord,
  RecordComparisonMode,
  RecordUnit,
  Workout,
  WorkoutIntensity,
  WorkoutRecordCategory,
  WorkoutType,
} from '../../types/apice';
import {
  calculateWorkoutCalories,
  formatDateBR,
  getRelativeDateISO,
  getTodayISO,
} from '../../utils/rpg';
import {
  RECORD_CATEGORIES,
  formatRecordMetricValue,
  getCategoryMeta,
  inferRecordCategory,
  inferRecordComparisonAndNumber,
  mapCategoryToWorkoutType,
  normalizeActivityKey,
} from '../../utils/workoutRecords';
import { ConsistencyHeatmap } from '../common/ConsistencyHeatmap';
import { CaloriesBurnedSection } from '../common/CaloriesBurnedSection';

export interface LogWorkoutWithRecordInput {
  category: WorkoutRecordCategory;
  activityName: string;
  metricValue: number;
  metricUnit: RecordUnit;
  comparisonMode: RecordComparisonMode;
  date: string;
  durationMinutes?: number;
  distanceKm?: number;
  isNewRecord: boolean;
  notes?: string;
}

export interface LogWorkoutWithRecordResult {
  workoutId: string;
  recordUpdated: boolean;
  recordNotBeaten: boolean;
  formattedVal: string;
  activityName: string;
  existingBestLabel: string;
}

interface PerformanceViewProps {
  user: ApiceUserData;
  onLogWorkoutWithRecord: (
    input: LogWorkoutWithRecordInput
  ) => LogWorkoutWithRecordResult;
  onUpdateWorkout: (
    workoutId: string,
    patch: Partial<
      Pick<
        Workout,
        | 'type'
        | 'date'
        | 'durationMinutes'
        | 'intensity'
        | 'notes'
        | 'activityName'
        | 'metricValue'
        | 'metricUnit'
        | 'recordCategory'
      >
    >
  ) => void;
  onDeleteWorkout: (workoutId: string, alsoDeleteRecord?: boolean) => void;
  onUpdatePR: (
    prId: string,
    patch: Partial<
      Pick<
        PersonalRecord,
        | 'exercise'
        | 'value'
        | 'date'
        | 'notes'
        | 'category'
        | 'unit'
        | 'numericValue'
        | 'comparisonMode'
      >
    >
  ) => void;
  onDeletePR: (prId: string) => void;
}

const WORKOUT_TYPES: WorkoutType[] = [
  'Boxe',
  'Musculação',
  'Corrida',
  'Corda',
  'Caminhada',
  'Mobilidade',
  'Jiu Jitsu',
  'Outro',
];

const INTENSITIES: WorkoutIntensity[] = ['Leve', 'Moderada', 'Alta', 'Máxima'];

export const PerformanceView: React.FC<PerformanceViewProps> = ({
  user,
  onLogWorkoutWithRecord,
  onUpdateWorkout,
  onDeleteWorkout,
  onUpdatePR,
  onDeletePR,
}) => {
  const today = getTodayISO();
  const [workoutModal, setWorkoutModal] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);
  const [listPeriod, setListPeriod] = useState<'today' | 'week' | 'month'>('week');

  // Unified Workout + Record form state
  const [category, setCategory] = useState<WorkoutRecordCategory>('Musculação');
  const [activityChoice, setActivityChoice] = useState<string>('Supino');
  const [customActivity, setCustomActivity] = useState<string>('');
  const [isCustomActivity, setIsCustomActivity] = useState<boolean>(false);

  // Category-specific metric states
  const [metricMode, setMetricMode] = useState<'kg' | 'distance' | 'time' | 'speed' | 'rounds' | 'reps'>('kg');
  const [metricNumber, setMetricNumber] = useState<string>('50');
  const [distanceInput, setDistanceInput] = useState<string>('5');
  const [durationInput, setDurationInput] = useState<string>('45');
  const [wDate, setWDate] = useState<string>(today);
  const [wNotes, setWNotes] = useState<string>('');
  const [isNewRecord, setIsNewRecord] = useState<boolean>(true);

  // Popup feedback after logging workout
  const [popupFeedback, setPopupFeedback] =
    useState<LogWorkoutWithRecordResult | null>(null);

  // Edit Workout Modal
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  const [editWDate, setEditWDate] = useState('');
  const [editWDuration, setEditWDuration] = useState('');
  const [editWIntensity, setEditWIntensity] = useState<WorkoutIntensity>('Alta');
  const [editWType, setEditWType] = useState<WorkoutType>('Musculação');
  const [editWNotes, setEditWNotes] = useState('');

  // Edit Record Modal
  const [editingPr, setEditingPr] = useState<PersonalRecord | null>(null);
  const [editPrExercise, setEditPrExercise] = useState('');
  const [editPrNumber, setEditPrNumber] = useState('');
  const [editPrUnit, setEditPrUnit] = useState<RecordUnit>('kg');
  const [editPrNotes, setEditPrNotes] = useState('');

  // Confirm delete workout when linked to PR
  const [confirmDeleteWorkout, setConfirmDeleteWorkout] =
    useState<Workout | null>(null);

  const categoryMeta = getCategoryMeta(category);

  const handleSelectCategory = (nextCat: WorkoutRecordCategory) => {
    setCategory(nextCat);
    const meta = getCategoryMeta(nextCat);
    setIsCustomActivity(false);
    setCustomActivity('');
    setActivityChoice(meta.presets[0]);
    if (nextCat === 'Musculação') {
      setMetricMode('kg');
      setMetricNumber('50');
      setDurationInput('45');
    } else if (nextCat === 'Corrida') {
      setMetricMode('time');
      setMetricNumber('24');
      setDistanceInput('5');
      setDurationInput('24');
    } else if (nextCat === 'Luta') {
      setMetricMode('rounds');
      setMetricNumber('5');
      setDurationInput('45');
    } else if (nextCat === 'Cardio') {
      setMetricMode('distance');
      setMetricNumber('5');
      setDurationInput('30');
    } else {
      setMetricMode('reps');
      setMetricNumber('50');
      setDurationInput('20');
    }
  };

  const resolvedActivityName = isCustomActivity
    ? customActivity.trim() || category
    : activityChoice;

  const existingRecordForActivity = useMemo(() => {
    const key = normalizeActivityKey(category, resolvedActivityName);
    return user.personalRecords.find(
      (pr) =>
        normalizeActivityKey(inferRecordCategory(pr), pr.exercise) === key ||
        pr.exercise.trim().toLowerCase() === resolvedActivityName.toLowerCase()
    );
  }, [user.personalRecords, category, resolvedActivityName]);

  const resolvedUnitAndMode = useMemo((): {
    unit: RecordUnit;
    comparisonMode: RecordComparisonMode;
    numericValue: number;
    durationMinutes: number;
    distanceKm?: number;
  } => {
    const rawNum = Number(String(metricNumber).replace(',', '.')) || 0;
    const durNum = Math.max(5, Math.min(360, Number(durationInput) || 45));
    const distNum = Number(String(distanceInput).replace(',', '.')) || 0;

    if (category === 'Musculação') {
      return {
        unit: 'kg',
        comparisonMode: 'max',
        numericValue: rawNum,
        durationMinutes: durNum,
      };
    }
    if (metricMode === 'time') {
      return {
        unit: 'min',
        comparisonMode: category === 'Corrida' ? 'min' : 'max',
        numericValue: rawNum,
        durationMinutes: Math.max(5, Math.round(rawNum || durNum)),
        distanceKm: category === 'Corrida' && distNum > 0 ? distNum : undefined,
      };
    }
    if (metricMode === 'distance') {
      return {
        unit: 'km',
        comparisonMode: 'max',
        numericValue: rawNum,
        durationMinutes: durNum,
        distanceKm: rawNum > 0 ? rawNum : undefined,
      };
    }
    if (metricMode === 'speed') {
      return {
        unit: 'km/h',
        comparisonMode: 'max',
        numericValue: rawNum,
        durationMinutes: durNum,
        distanceKm: distNum > 0 ? distNum : undefined,
      };
    }
    if (metricMode === 'rounds') {
      return {
        unit: 'rounds',
        comparisonMode: 'max',
        numericValue: rawNum,
        durationMinutes: durNum,
      };
    }
    return {
      unit: 'repetições',
      comparisonMode: 'max',
      numericValue: rawNum,
      durationMinutes: durNum,
    };
  }, [category, metricMode, metricNumber, durationInput, distanceInput]);

  const liveCalories = useMemo(() => {
    const wkType = mapCategoryToWorkoutType(category, resolvedActivityName);
    return calculateWorkoutCalories(
      wkType,
      resolvedUnitAndMode.durationMinutes,
      'Alta',
      user.profile.weightKg
    );
  }, [category, resolvedActivityName, resolvedUnitAndMode.durationMinutes, user.profile.weightKg]);

  const getWorkoutCalories = (wk: Workout) =>
    wk.calories !== undefined
      ? wk.calories
      : calculateWorkoutCalories(
          wk.type,
          wk.durationMinutes,
          wk.intensity,
          user.profile.weightKg
        );

  const totalMinutes = useMemo(
    () => user.workouts.reduce((sum, w) => sum + w.durationMinutes, 0),
    [user.workouts]
  );

  const weeklyWorkouts = useMemo(() => {
    const cutoff = getRelativeDateISO(-6);
    return user.workouts.filter((w) => w.date >= cutoff).length;
  }, [user.workouts]);

  const { todayCalories, weeklyCalories } = useMemo(() => {
    const weekCutoff = getRelativeDateISO(-6);
    let todaySum = 0;
    let weekSum = 0;
    for (const w of user.workouts) {
      const kcal = getWorkoutCalories(w);
      if (w.date === today) todaySum += kcal;
      if (w.date >= weekCutoff) weekSum += kcal;
    }
    return { todayCalories: todaySum, weeklyCalories: weekSum };
  }, [user.workouts, user.profile.weightKg, today]);

  const filteredWorkouts = useMemo(() => {
    const weekCutoff = getRelativeDateISO(-6);
    const monthPrefix = today.slice(0, 7);
    if (listPeriod === 'today') {
      return user.workouts.filter((w) => w.date === today);
    }
    if (listPeriod === 'week') {
      return user.workouts.filter((w) => w.date >= weekCutoff);
    }
    return user.workouts.filter((w) => w.date.startsWith(monthPrefix));
  }, [user.workouts, listPeriod, today]);

  const groupedRecords = useMemo(() => {
    const groups = new Map<WorkoutRecordCategory, PersonalRecord[]>();
    for (const cat of RECORD_CATEGORIES) {
      groups.set(cat.id, []);
    }
    for (const pr of user.personalRecords) {
      const cat = inferRecordCategory(pr);
      const list = groups.get(cat) ?? [];
      list.push(pr);
      groups.set(cat, list);
    }
    return RECORD_CATEGORIES.map((c) => ({
      ...c,
      items: groups.get(c.id) ?? [],
    })).filter((g) => g.items.length > 0);
  }, [user.personalRecords]);

  const workoutConsistency = useMemo(() => {
    const map: Record<string, number> = {};
    for (const w of user.workouts) {
      map[w.date] = (map[w.date] ?? 0) + w.xpEarned;
    }
    return map;
  }, [user.workouts]);

  const monthlyBars = useMemo(() => {
    const now = new Date();
    const months: { key: string; label: string; minutes: number }[] = [];
    const monthNames = [
      'Jan',
      'Fev',
      'Mar',
      'Abr',
      'Mai',
      'Jun',
      'Jul',
      'Ago',
      'Set',
      'Out',
      'Nov',
      'Dez',
    ];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const minutes = user.workouts
        .filter((w) => w.date.startsWith(key))
        .reduce((s, w) => s + w.durationMinutes, 0);
      months.push({ key, label: monthNames[d.getMonth()], minutes });
    }
    return months;
  }, [user.workouts]);

  const maxMonthlyMin = Math.max(60, ...monthlyBars.map((m) => m.minutes));

  const handleSubmitWorkoutWithRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (resolvedUnitAndMode.numericValue <= 0) return;
    const res = onLogWorkoutWithRecord({
      category,
      activityName: resolvedActivityName,
      metricValue: resolvedUnitAndMode.numericValue,
      metricUnit: resolvedUnitAndMode.unit,
      comparisonMode: resolvedUnitAndMode.comparisonMode,
      date: wDate || today,
      durationMinutes: resolvedUnitAndMode.durationMinutes,
      distanceKm: resolvedUnitAndMode.distanceKm,
      isNewRecord,
      notes: wNotes.trim(),
    });
    setPopupFeedback(res);
    setWNotes('');
    setWorkoutModal(false);
  };

  const handleRequestDeleteWorkout = (wk: Workout) => {
    const hasLinkedPr =
      Boolean(wk.isRecordWorkout) ||
      user.personalRecords.some(
        (pr) => pr.workoutId === wk.id || (wk.recordId && pr.id === wk.recordId)
      );
    if (hasLinkedPr) {
      setConfirmDeleteWorkout(wk);
    } else {
      onDeleteWorkout(wk.id, false);
    }
  };

  const openEditWorkout = (wk: Workout) => {
    setEditingWorkout(wk);
    setEditWType(wk.type);
    setEditWDate(wk.date);
    setEditWDuration(String(wk.durationMinutes));
    setEditWIntensity(wk.intensity);
    setEditWNotes(wk.notes);
  };

  const handleSaveEditWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWorkout) return;
    onUpdateWorkout(editingWorkout.id, {
      type: editWType,
      date: editWDate || editingWorkout.date,
      durationMinutes: Math.max(5, Math.min(360, Number(editWDuration) || 30)),
      intensity: editWIntensity,
      notes: editWNotes.trim(),
    });
    setEditingWorkout(null);
  };

  const openEditPr = (pr: PersonalRecord) => {
    const parsed = inferRecordComparisonAndNumber(pr);
    setEditingPr(pr);
    setEditPrExercise(pr.exercise);
    setEditPrNumber(String(parsed.numeric || ''));
    setEditPrUnit(parsed.unit);
    setEditPrNotes(pr.notes || '');
  };

  const handleSaveEditPr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPr) return;
    const num = Number(String(editPrNumber).replace(',', '.')) || 0;
    const formatted =
      num > 0 ? formatRecordMetricValue(num, editPrUnit) : editingPr.value;
    onUpdatePR(editingPr.id, {
      exercise: editPrExercise.trim() || editingPr.exercise,
      value: formatted,
      numericValue: num > 0 ? num : editingPr.numericValue,
      unit: editPrUnit,
      notes: editPrNotes.trim() || undefined,
    });
    setEditingPr(null);
  };

  return (
    <div className="space-y-6">
      {/* Header with ONE single button */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#EAF1FF]">
            ÁPICE Performance
          </h1>
          <p className="text-sm text-[#8CA8D4] mt-0.5">
            Todo recorde também registra seu treino, conta Streak e causa -80 HP no Boss.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setWDate(getTodayISO());
            setWorkoutModal(true);
          }}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#438DFF] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#EAF1FF] hover:bg-[#5A9CFF] shadow-[0_0_18px_rgba(67,141,255,0.4)] whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Registrar Treino
        </button>
      </div>

      {/* Celebratory Popup Banner after logging workout / record */}
      {popupFeedback && (
        <div className="rounded-2xl border border-emerald-400/60 bg-gradient-to-r from-emerald-500/20 via-[#0D1E38] to-[#12315B] p-4 flex flex-wrap items-center justify-between gap-3 shadow-lg">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>✅ Treino registrado! + Streak + Dano no Boss -80 HP</span>
            </div>
            {popupFeedback.recordUpdated && (
              <div className="flex items-center gap-2 text-sm font-extrabold text-amber-300">
                <Trophy className="w-4 h-4 shrink-0" />
                <span>
                  🏆 NOVO RECORDE DE {popupFeedback.activityName.toUpperCase()}:{' '}
                  {popupFeedback.formattedVal}!
                </span>
              </div>
            )}
            {popupFeedback.recordNotBeaten && (
              <p className="text-xs text-[#D3E2FA]">
                Treino registrado! Não bateu recorde
                {popupFeedback.existingBestLabel
                  ? ` (atual: ${popupFeedback.existingBestLabel})`
                  : ''}
                , mas contou para Streak e Boss.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setPopupFeedback(null)}
            aria-label="Fechar aviso"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#9BB5DC] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
          <div className="text-xs text-[#8CA8D4]">Treinos Totais</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#EAF1FF] font-mono-num">
            {user.workouts.length}
          </div>
        </div>
        <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
          <div className="text-xs text-[#8CA8D4]">Tempo Total</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#82B6FF] font-mono-num">
            {Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m
          </div>
        </div>
        <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
          <div className="text-xs text-[#8CA8D4]">Últimos 7 Dias</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#EAF1FF] font-mono-num">
            {weeklyWorkouts}x
          </div>
        </div>
        <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
          <div className="text-xs text-[#8CA8D4]">Calorias (Hoje / Sem.)</div>
          <div className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#82B6FF] font-mono-num">
            {todayCalories}{' '}
            <span className="text-xs font-normal text-[#8CA8D4]">
              / {weeklyCalories} kcal
            </span>
          </div>
        </div>
        <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
          <div className="text-xs text-[#8CA8D4]">Recordes Pessoais</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#EAF1FF] font-mono-num">
            {user.personalRecords.length}
          </div>
        </div>
      </div>

      {/* Monthly Evolution + Consistency */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
          <h2 className="font-display text-base font-bold text-[#EAF1FF]">
            Evolução Mensal (Minutos)
          </h2>
          <p className="text-xs text-[#8CA8D4] mb-5">
            Volume de treino nos últimos 6 meses
          </p>
          <div className="h-44 flex items-end justify-between gap-3 pt-4">
            {monthlyBars.map((m) => {
              const hPct = Math.max(6, Math.round((m.minutes / maxMonthlyMin) * 100));
              return (
                <div
                  key={m.key}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                >
                  <span className="font-mono-num text-[11px] text-[#82B6FF]">
                    {m.minutes > 0 ? `${m.minutes}m` : '0'}
                  </span>
                  <div className="w-full max-w-[38px] flex-1 flex items-end bg-[#081426] rounded-lg overflow-hidden p-1">
                    <div
                      className="w-full rounded-md bg-[#438DFF] transition-all duration-300"
                      style={{ height: `${hPct}%` }}
                    />
                  </div>
                  <span className="text-xs text-[#8CA8D4]">{m.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          <ConsistencyHeatmap
            consistencyLog={workoutConsistency}
            weeks={16}
            title="Calendário de Consistência Física"
          />
        </div>
      </div>

      {/* Seção 1: Treinos Registrados (Hoje/Semana/Mês) + Seção 2: Recordes Pessoais agrupados */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Seção 1: Treinos Registrados */}
        <div className="lg:col-span-7 rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-[#EAF1FF]">
              Treinos Registrados
            </h2>

            <div className="inline-flex items-center rounded-xl border border-[#1D3E73] bg-[#081426] p-1 gap-1">
              {(
                [
                  { id: 'today', label: 'Hoje' },
                  { id: 'week', label: 'Semana' },
                  { id: 'month', label: 'Mês' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setListPeriod(tab.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                    listPeriod === tab.id
                      ? 'bg-[#438DFF] text-[#EAF1FF]'
                      : 'text-[#8CA8D4] hover:text-[#EAF1FF]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredWorkouts.length === 0 ? (
            <div className="py-8 text-center">
              <Dumbbell className="w-8 h-8 text-[#438DFF] mx-auto mb-2" />
              <p className="text-sm text-[#8CA8D4]">
                Nenhum treino neste período. Clique em Registrar Treino para começar!
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#1D3E73]/60">
              {filteredWorkouts.map((wk) => {
                const kcal = getWorkoutCalories(wk);
                return (
                  <div
                    key={wk.id}
                    onClick={() => setSelectedWorkout(wk)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedWorkout(wk);
                      }
                    }}
                    className="py-3.5 px-2 -mx-2 rounded-xl flex items-center justify-between gap-3 cursor-pointer hover:bg-[#12315B]/35 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-[#EAF1FF]">
                          {wk.activityName || wk.type}
                        </span>
                        {wk.metricValue && wk.metricUnit && (
                          <span className="font-mono-num text-xs font-bold text-[#82B6FF]">
                            {formatRecordMetricValue(wk.metricValue, wk.metricUnit)}
                          </span>
                        )}
                        {wk.isRecordWorkout && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/50 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                            🏆 Recorde
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#9BB5DC] mt-0.5 font-mono-num">
                        {wk.durationMinutes} min • {wk.intensity} • {kcal} kcal
                      </div>
                      <div className="text-xs text-[#8CA8D4] mt-0.5 flex flex-wrap items-center gap-2">
                        <span className="font-mono-num">{formatDateBR(wk.date)}</span>
                        {wk.notes && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="truncate max-w-xs">{wk.notes}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono-num text-xs font-bold text-[#82B6FF] mr-1">
                        +{wk.xpEarned} XP
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditWorkout(wk);
                        }}
                        aria-label="Editar treino"
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#8CA8D4] hover:text-[#438DFF]"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRequestDeleteWorkout(wk);
                        }}
                        aria-label="Excluir treino"
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#8CA8D4] hover:text-[#F43F5E]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Seção 2: Recordes Pessoais Agrupados */}
        <div className="lg:col-span-5 rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#EAF1FF]">
                Recordes Pessoais
              </h2>
              <p className="text-[11px] text-[#8CA8D4]">
                Cada atividade tem seu recorde independente
              </p>
            </div>
          </div>

          {groupedRecords.length === 0 ? (
            <div className="py-8 text-center">
              <Award className="w-8 h-8 text-[#438DFF] mx-auto mb-2" />
              <p className="text-sm text-[#8CA8D4]">
                Registre um treino marcando &ldquo;É meu novo recorde?&rdquo; para salvar suas marcas.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {groupedRecords.map((group) => (
                <div key={group.id} className="space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#82B6FF] flex items-center gap-1.5">
                    <span>{group.emoji}</span>
                    <span>{group.label}</span>
                  </div>
                  <div className="space-y-2">
                    {group.items.map((pr) => (
                      <div
                        key={pr.id}
                        className="rounded-xl border border-[#1D3E73] bg-[#081426]/65 p-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#EAF1FF] truncate">
                            {pr.exercise}
                          </div>
                          <div className="text-[11px] text-[#8CA8D4] font-mono-num">
                            {formatDateBR(pr.date)}
                            {pr.notes ? ` · ${pr.notes}` : ''}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="font-mono-num text-sm font-bold text-[#82B6FF] mr-1">
                            {pr.value}
                          </span>
                          <button
                            type="button"
                            onClick={() => openEditPr(pr)}
                            aria-label="Editar recorde"
                            className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#8CA8D4] hover:text-[#438DFF]"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeletePR(pr.id)}
                            aria-label="Excluir recorde"
                            className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#8CA8D4] hover:text-[#F43F5E]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Suas Calorias Queimadas */}
      <CaloriesBurnedSection user={user} />

      {/* Modal: Unified Registrar Treino (+ Recorde) */}
      {workoutModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Registrar Treino"
        >
          <form
            onSubmit={handleSubmitWorkoutWithRecord}
            className="w-full max-w-md rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4 my-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
                Registrar Treino
              </h3>
              <button
                type="button"
                onClick={() => setWorkoutModal(false)}
                aria-label="Fechar"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8CA8D4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Campo 1: Categoria */}
            <div>
              <label className="block text-xs text-[#9BB5DC] mb-1.5">
                Categoria
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {RECORD_CATEGORIES.map((cat) => {
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat.id)}
                      className={`rounded-xl border px-2 py-2 text-[11px] font-bold transition-colors flex flex-col items-center gap-0.5 ${
                        active
                          ? 'border-[#438DFF] bg-[#12315B] text-[#EAF1FF]'
                          : 'border-[#1D3E73] bg-[#081426] text-[#8CA8D4] hover:border-[#438DFF]/50'
                      }`}
                    >
                      <span>{cat.emoji}</span>
                      <span className="truncate max-w-full">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Campo 2: Atividade (+ Novo) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs text-[#9BB5DC]">Atividade</label>
                <button
                  type="button"
                  onClick={() => setIsCustomActivity((v) => !v)}
                  className="text-[11px] font-bold text-[#82B6FF] hover:underline"
                >
                  {isCustomActivity ? 'Usar lista pronta' : '+ Novo'}
                </button>
              </div>
              {isCustomActivity ? (
                <input
                  type="text"
                  required
                  maxLength={50}
                  value={customActivity}
                  onChange={(e) => setCustomActivity(e.target.value)}
                  placeholder="Digite o nome da atividade..."
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm text-[#EAF1FF]"
                />
              ) : (
                <select
                  value={activityChoice}
                  onChange={(e) => {
                    if (e.target.value === '__new__') {
                      setIsCustomActivity(true);
                    } else {
                      setActivityChoice(e.target.value);
                    }
                  }}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm text-[#EAF1FF]"
                >
                  {categoryMeta.presets.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                  <option value="__new__">+ Novo (Personalizado)</option>
                </select>
              )}
            </div>

            {/* Campo 3: Unidade & Valor Dinâmico */}
            {category === 'Musculação' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#9BB5DC] mb-1.5">
                    Carga (kg)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={1000}
                    step="0.5"
                    value={metricNumber}
                    onChange={(e) => setMetricNumber(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#9BB5DC] mb-1.5">
                    Duração (min)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={360}
                    value={durationInput}
                    onChange={(e) => setDurationInput(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                  />
                </div>
              </div>
            )}

            {(category === 'Corrida' || category === 'Cardio') && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-[#9BB5DC] mb-1.5">
                    Medida do Recorde
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'time', label: category === 'Corrida' ? 'Menor Tempo (min)' : 'Tempo (min)' },
                        { id: 'distance', label: 'Distância (km)' },
                        { id: 'speed', label: 'Velocidade (km/h)' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMetricMode(m.id)}
                        className={`rounded-lg border px-2 py-2 text-[11px] font-semibold transition-colors ${
                          metricMode === m.id
                            ? 'border-[#438DFF] bg-[#12315B] text-[#EAF1FF]'
                            : 'border-[#1D3E73] bg-[#081426] text-[#8CA8D4]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#9BB5DC] mb-1.5">
                      {metricMode === 'time'
                        ? 'Tempo (min)'
                        : metricMode === 'distance'
                        ? 'Distância (km)'
                        : 'Velocidade (km/h)'}
                    </label>
                    <input
                      type="number"
                      required
                      min={0.1}
                      max={1000}
                      step="0.1"
                      value={metricNumber}
                      onChange={(e) => setMetricNumber(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9BB5DC] mb-1.5">
                      {metricMode === 'time' ? 'Distância (km)' : 'Duração (min)'}
                    </label>
                    {metricMode === 'time' ? (
                      <input
                        type="number"
                        min={0.1}
                        max={200}
                        step="0.1"
                        value={distanceInput}
                        onChange={(e) => setDistanceInput(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                      />
                    ) : (
                      <input
                        type="number"
                        min={5}
                        max={360}
                        value={durationInput}
                        onChange={(e) => setDurationInput(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                      />
                    )}
                  </div>
                </div>
              </div>
            )}

            {category === 'Luta' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'rounds', label: 'Rounds' },
                      { id: 'time', label: 'Tempo (min)' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMetricMode(m.id)}
                      className={`rounded-lg border py-2 text-xs font-semibold ${
                        metricMode === m.id
                          ? 'border-[#438DFF] bg-[#12315B] text-[#EAF1FF]'
                          : 'border-[#1D3E73] bg-[#081426] text-[#8CA8D4]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#9BB5DC] mb-1.5">
                      {metricMode === 'rounds' ? 'Quantidade de Rounds' : 'Tempo (min)'}
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={300}
                      value={metricNumber}
                      onChange={(e) => setMetricNumber(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9BB5DC] mb-1.5">
                      Duração (min)
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={360}
                      value={durationInput}
                      onChange={(e) => setDurationInput(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                    />
                  </div>
                </div>
              </div>
            )}

            {category === 'Outros' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'reps', label: 'Repetições' },
                      { id: 'time', label: 'Tempo (min)' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMetricMode(m.id)}
                      className={`rounded-lg border py-2 text-xs font-semibold ${
                        metricMode === m.id
                          ? 'border-[#438DFF] bg-[#12315B] text-[#EAF1FF]'
                          : 'border-[#1D3E73] bg-[#081426] text-[#8CA8D4]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#9BB5DC] mb-1.5">
                      {metricMode === 'reps' ? 'Repetições' : 'Tempo (min)'}
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={5000}
                      value={metricNumber}
                      onChange={(e) => setMetricNumber(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9BB5DC] mb-1.5">
                      Duração (min)
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={360}
                      value={durationInput}
                      onChange={(e) => setDurationInput(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Campo 4: Data */}
            <div>
              <label className="block text-xs text-[#9BB5DC] mb-1.5">
                Data
              </label>
              <input
                type="date"
                value={wDate}
                onChange={(e) => setWDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
              />
            </div>

            {/* Checkbox: É meu novo recorde? */}
            <label className="flex items-start gap-3 rounded-xl border border-[#438DFF]/40 bg-[#081426] p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isNewRecord}
                onChange={(e) => setIsNewRecord(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#438DFF]"
              />
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#EAF1FF]">
                  É meu novo recorde?
                </div>
                <div className="text-[11px] text-[#8CA8D4] mt-0.5">
                  {existingRecordForActivity
                    ? `Recorde atual de ${resolvedActivityName}: ${existingRecordForActivity.value}`
                    : `Salva seu primeiro recorde de ${resolvedActivityName} sem apagar outros.`}
                </div>
              </div>
            </label>

            {/* Calorias ao vivo + Observações */}
            <div className="rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 py-2 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#EAF1FF]">
                <Flame className="w-4 h-4 text-[#438DFF]" />
                ~{liveCalories} kcal
              </span>
              <span className="font-mono-num text-[#82B6FF] font-bold">
                +100 XP · Boss -80 HP
              </span>
            </div>

            <div>
              <label className="block text-xs text-[#9BB5DC] mb-1.5">
                Observações (opcional)
              </label>
              <input
                type="text"
                maxLength={120}
                value={wNotes}
                onChange={(e) => setWNotes(e.target.value)}
                placeholder="Ex: Série limpa sem ajuda"
                className="w-full min-h-[42px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm text-[#EAF1FF]"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#438DFF] text-sm font-bold text-[#EAF1FF] hover:bg-[#5A9CFF]"
            >
              {isNewRecord ? 'Registrar Treino + Recorde' : 'Registrar Treino'}
            </button>
          </form>
        </div>
      )}

      {/* Modal: Workout Details */}
      {selectedWorkout && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Detalhes do Treino"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
                  {selectedWorkout.activityName || selectedWorkout.type}
                </h3>
                <p className="text-xs font-mono-num text-[#8CA8D4]">
                  {formatDateBR(selectedWorkout.date)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedWorkout(null)}
                aria-label="Fechar detalhes"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8CA8D4] hover:text-[#EAF1FF]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl border border-[#438DFF]/50 bg-[#12315B]/70 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#438DFF]/20 border border-[#438DFF]/40 flex items-center justify-center">
                  <Flame className="w-5 h-5 text-[#438DFF]" />
                </div>
                <div>
                  <div className="text-xs text-[#9BB5DC]">Calorias Gastas</div>
                  <div className="font-display text-2xl font-extrabold text-[#EAF1FF] font-mono-num">
                    {getWorkoutCalories(selectedWorkout)} kcal
                  </div>
                </div>
              </div>
              <span className="font-mono-num text-sm font-bold text-[#82B6FF]">
                +{selectedWorkout.xpEarned} XP
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#1D3E73] bg-[#081426] p-3">
                <div className="text-[11px] text-[#8CA8D4]">Duração</div>
                <div className="mt-0.5 text-sm font-bold font-mono-num text-[#EAF1FF]">
                  {selectedWorkout.durationMinutes} min
                </div>
              </div>
              <div className="rounded-xl border border-[#1D3E73] bg-[#081426] p-3">
                <div className="text-[11px] text-[#8CA8D4]">Intensidade</div>
                <div className="mt-0.5 text-sm font-bold text-[#EAF1FF]">
                  {selectedWorkout.intensity}
                </div>
              </div>
            </div>

            {selectedWorkout.notes && (
              <div className="rounded-xl border border-[#1D3E73] bg-[#081426] p-3">
                <div className="text-[11px] text-[#8CA8D4] mb-1">Observações</div>
                <div className="text-sm text-[#EAF1FF]">
                  {selectedWorkout.notes}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSelectedWorkout(null)}
              className="w-full min-h-[44px] rounded-xl bg-[#438DFF] text-sm font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF]"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* Modal: Edit Workout (edits ONLY that workout) */}
      {editingWorkout && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Editar Treino"
        >
          <form
            onSubmit={handleSaveEditWorkout}
            className="w-full max-w-md rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
                Editar Treino
              </h3>
              <button
                type="button"
                onClick={() => setEditingWorkout(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8CA8D4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Modalidade
                </label>
                <select
                  value={editWType}
                  onChange={(e) => setEditWType(e.target.value as WorkoutType)}
                  className="w-full min-h-[42px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm text-[#EAF1FF]"
                >
                  {WORKOUT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">Data</label>
                <input
                  type="date"
                  value={editWDate}
                  onChange={(e) => setEditWDate(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Duração (min)
                </label>
                <input
                  type="number"
                  min={5}
                  max={360}
                  value={editWDuration}
                  onChange={(e) => setEditWDuration(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Intensidade
                </label>
                <select
                  value={editWIntensity}
                  onChange={(e) =>
                    setEditWIntensity(e.target.value as WorkoutIntensity)
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm text-[#EAF1FF]"
                >
                  {INTENSITIES.map((int) => (
                    <option key={int} value={int}>
                      {int}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#9BB5DC] mb-1.5">
                Observações
              </label>
              <input
                type="text"
                maxLength={140}
                value={editWNotes}
                onChange={(e) => setEditWNotes(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm text-[#EAF1FF]"
              />
            </div>
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#438DFF] text-sm font-bold text-[#EAF1FF] hover:bg-[#5A9CFF]"
            >
              Salvar Alterações
            </button>
          </form>
        </div>
      )}

      {/* Modal: Edit Personal Record (edits ONLY that PR) */}
      {editingPr && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Editar Recorde"
        >
          <form
            onSubmit={handleSaveEditPr}
            className="w-full max-w-sm rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
                Editar Recorde
              </h3>
              <button
                type="button"
                onClick={() => setEditingPr(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8CA8D4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs text-[#9BB5DC] mb-1.5">
                Atividade
              </label>
              <input
                type="text"
                required
                value={editPrExercise}
                onChange={(e) => setEditPrExercise(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm text-[#EAF1FF]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Valor
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={editPrNumber}
                  onChange={(e) => setEditPrNumber(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Unidade
                </label>
                <select
                  value={editPrUnit}
                  onChange={(e) => setEditPrUnit(e.target.value as RecordUnit)}
                  className="w-full min-h-[42px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm text-[#EAF1FF]"
                >
                  <option value="kg">kg</option>
                  <option value="km">km</option>
                  <option value="min">min</option>
                  <option value="km/h">km/h</option>
                  <option value="rounds">rounds</option>
                  <option value="repetições">repetições</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#9BB5DC] mb-1.5">
                Observação
              </label>
              <input
                type="text"
                maxLength={80}
                value={editPrNotes}
                onChange={(e) => setEditPrNotes(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm text-[#EAF1FF]"
              />
            </div>
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#438DFF] text-sm font-bold text-[#EAF1FF] hover:bg-[#5A9CFF]"
            >
              Salvar Recorde
            </button>
          </form>
        </div>
      )}

      {/* Modal: Confirm Delete Workout linked to Personal Record */}
      {confirmDeleteWorkout && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Excluir treino recorde"
        >
          <div className="w-full max-w-sm rounded-2xl border border-rose-500/50 bg-[#0D1E38] p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
              Confirmar exclusão
            </h3>
            <p className="text-sm text-[#D3E2FA] leading-relaxed">
              Esse treino é seu recorde. Quer apagar o recorde também?
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  onDeleteWorkout(confirmDeleteWorkout.id, false);
                  setConfirmDeleteWorkout(null);
                }}
                className="w-full min-h-[42px] rounded-xl border border-[#438DFF]/50 bg-[#12315B] text-xs font-bold text-[#EAF1FF] hover:bg-[#19427A]"
              >
                Apagar só o treino (manter recorde)
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteWorkout(confirmDeleteWorkout.id, true);
                  setConfirmDeleteWorkout(null);
                }}
                className="w-full min-h-[42px] rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-500"
              >
                Apagar treino e recorde
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteWorkout(null)}
                className="w-full min-h-[40px] rounded-xl border border-[#1D3E73] text-xs font-semibold text-[#8CA8D4]"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
