import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Edit3,
  Lock,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  ApiceUserData,
  AttributeKey,
  TaskItem,
} from '../../types/apice';
import { ATTRIBUTE_KEYS, getTodayISO } from '../../utils/rpg';
import {
  getTaskClassBadgeClasses,
  getTaskOriginClass,
  isRoutineMasterTask,
} from '../../data/presets';
import { playMissionDing } from '../../utils/feedbackEffects';

interface RoutineViewProps {
  user: ApiceUserData;
  routineMasterUnlockedAt?: number;
  onToggleTask: (taskId: string, date?: string) => void;
  onSaveTask: (
    task: Omit<TaskItem, 'id' | 'completedDates' | 'createdAt'>,
    existingId?: string
  ) => void;
  onDeleteTask: (taskId: string) => void;
}

export const RoutineView: React.FC<RoutineViewProps> = ({
  user,
  routineMasterUnlockedAt = 0,
  onToggleTask,
  onSaveTask,
  onDeleteTask,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [poppedTasks, setPoppedTasks] = useState<Record<string, number>>({});

  // Task form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<AttributeKey>('Disciplina');
  const [xp, setXp] = useState(30);

  const today = getTodayISO();
  const classSlug = user.profile.characterClass.toLowerCase();

  const tasks = useMemo(() => user.tasks, [user.tasks]);

  const { prereqDoneCount, prereqTotalCount } = useMemo(() => {
    const prereqs = tasks.filter(
      (t) => t.id.startsWith(`cls-${classSlug}-`) && !isRoutineMasterTask(t)
    );
    const doneCount = prereqs.filter((t) => t.completedDates.includes(today)).length;
    return { prereqDoneCount: doneCount, prereqTotalCount: Math.max(39, prereqs.length) };
  }, [tasks, classSlug, today]);

  const completedCount = tasks.filter((t) =>
    t.completedDates.includes(today)
  ).length;
  const pct =
    tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const handleToggleMission = (task: TaskItem) => {
    if (isRoutineMasterTask(task)) return;
    const wasDone = task.completedDates.includes(today);
    if (!wasDone) {
      playMissionDing();
      const stamp = Date.now();
      setPoppedTasks((prev) => ({ ...prev, [task.id]: stamp }));
      setTimeout(() => {
        setPoppedTasks((prev) => {
          if (prev[task.id] !== stamp) return prev;
          const copy = { ...prev };
          delete copy[task.id];
          return copy;
        });
      }, 750);
    }
    onToggleTask(task.id, today);
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setTitle('');
    setCategory('Disciplina');
    setXp(30);
    setModalOpen(true);
  };

  const openEditModal = (t: TaskItem) => {
    if (isRoutineMasterTask(t)) return;
    setEditingTask(t);
    setTitle(t.title);
    setCategory(t.category);
    setXp(t.xp);
    setModalOpen(true);
  };

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSaveTask(
      {
        title: title.trim(),
        time: editingTask?.time || '00',
        category,
        xp: Math.max(5, Math.min(300, Number(xp) || 20)),
        recurrence: 'diaria',
        routineId: 'default',
      },
      editingTask?.id
    );
    setModalOpen(false);
  };

  const justUnlockedMaster =
    routineMasterUnlockedAt > 0 && Date.now() - routineMasterUnlockedAt < 4000;

  return (
    <div className="space-y-6">
      {/* Header & Primary Action */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#EAF1FF]">
            ÁPICE Rotina
          </h1>
          <p className="text-sm text-[#8CA8D4] mt-0.5">
            Missões diárias da classe <strong className="text-[#82B6FF]">{user.profile.characterClass}</strong>. Cada missão concluída constrói seu nível.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#438DFF] px-4 py-2 text-xs font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF] transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Nova Missão
        </button>
      </div>

      {/* Completion Progress Bar */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5"
      >
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="font-semibold text-[#EAF1FF]">
            Conclusão de Hoje
          </span>
          <span className="font-mono-num text-[#82B6FF] font-bold">
            {completedCount} de {tasks.length} missões ({pct}%)
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-[#081426] overflow-hidden">
          <motion.div
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="h-full rounded-full bg-[#438DFF] xp-shimmer-overlay"
          />
        </div>
      </motion.div>

      {/* Missions List */}
      {tasks.length === 0 ? (
        <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-10 text-center">
          <p className="text-sm text-[#9BB5DC]">
            Nenhuma missão cadastrada ainda.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-4 min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#438DFF] px-5 py-2.5 text-sm font-semibold text-[#EAF1FF]"
          >
            <Plus className="w-4 h-4" />
            Adicionar Primeira Missão
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] divide-y divide-[#1D3E73]/60 max-h-[620px] overflow-y-auto">
          {tasks.map((task, idx) => {
            const done = task.completedDates.includes(today);
            const isMaster = isRoutineMasterTask(task);
            const popStamp = poppedTasks[task.id];
            const isPopping = Boolean(popStamp);

            // Missão #40 ("Completar rotina de hoje") — SEM checkbox, SEM botão de marcar, SEM editar/excluir
            if (isMaster) {
              return (
                <motion.div
                  key={`${task.id}-${done ? 'unlocked' : 'locked'}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={
                    done
                      ? {
                          opacity: 1,
                          y: 0,
                          scale: justUnlockedMaster ? [1, 1.03, 1] : 1,
                          x: justUnlockedMaster ? [0, -4, 4, -3, 3, 0] : 0,
                        }
                      : { opacity: 1, y: 0 }
                  }
                  transition={{ duration: 0.3, delay: Math.min(idx, 10) * 0.05 }}
                  className={`relative p-4 flex items-center justify-between gap-3 transition-all ${
                    done
                      ? `border-l-4 border-amber-400 bg-gradient-to-r from-amber-500/20 via-[#12315B] to-amber-500/15 shadow-[inset_0_0_24px_rgba(251,191,36,0.18)] ${
                          justUnlockedMaster ? 'animate-gold-unlock' : ''
                        }`
                      : 'bg-[#081426]/65 opacity-90'
                  }`}
                >
                  <div className="flex-1 min-h-[48px] flex items-center gap-3.5 text-left min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
                        done
                          ? 'bg-gradient-to-br from-amber-400 to-amber-500 border-amber-300 text-[#081426] shadow-[0_0_16px_rgba(251,191,36,0.5)]'
                          : 'bg-[#0D1E38] border-[#1D3E73] text-[#8CA8D4]'
                      }`}
                    >
                      {done ? (
                        <Sparkles className="w-4 h-4" />
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="mb-1">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold tracking-wider uppercase border ${getTaskClassBadgeClasses(
                            getTaskOriginClass(task)
                          )}`}
                        >
                          {getTaskOriginClass(task)}
                        </span>
                      </div>
                      <div
                        className={`text-sm sm:text-base font-bold flex items-center gap-2 ${
                          done ? 'text-amber-300' : 'text-[#EAF1FF]'
                        }`}
                      >
                        <span>{done ? '🏆' : '🔒'} {task.title}</span>
                      </div>
                      <div className="text-xs flex flex-wrap items-center gap-2 mt-0.5">
                        <span className="font-mono-num text-[#8CA8D4]">
                          #{idx + 1}
                        </span>
                        <span aria-hidden="true" className="text-[#8CA8D4]">·</span>
                        {done ? (
                          <span className="text-amber-200 font-semibold">
                            Rotina completa! Desbloqueada automaticamente
                          </span>
                        ) : (
                          <span className="text-[#8CA8D4]">
                            Complete as outras 39 para desbloquear ({prereqDoneCount}/{prereqTotalCount})
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`font-mono-num text-xs sm:text-sm font-extrabold px-2.5 py-1 rounded-lg border shrink-0 ${
                      done
                        ? 'border-amber-400/70 bg-amber-500/20 text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.3)]'
                        : 'border-[#1D3E73] bg-[#0D1E38] text-[#82B6FF]'
                    }`}
                  >
                    +300 XP
                  </span>
                </motion.div>
              );
            }

            return (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 12 }}
                animate={
                  isPopping
                    ? { opacity: 1, y: 0, scale: [1, 1.05, 1] }
                    : { opacity: 1, y: 0, scale: 1 }
                }
                transition={{
                  duration: isPopping ? 0.28 : 0.24,
                  delay: isPopping ? 0 : Math.min(idx, 10) * 0.05,
                }}
                className={`relative p-4 flex items-center justify-between gap-3 transition-colors ${
                  isPopping
                    ? 'bg-emerald-500/20 border-l-4 border-emerald-400'
                    : 'hover:bg-[#12315B]/35'
                }`}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  onClick={() => handleToggleMission(task)}
                  className="flex-1 min-h-[44px] flex items-center gap-3.5 text-left min-w-0"
                >
                  <span
                    className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isPopping
                        ? 'bg-emerald-500 border-emerald-400 text-white'
                        : done
                        ? 'bg-[#438DFF] border-[#438DFF] text-[#EAF1FF]'
                        : 'bg-[#081426] border-[#5879AD] text-transparent hover:border-[#438DFF]'
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                  </span>
                  <div className="min-w-0">
                    <div className="mb-1">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold tracking-wider uppercase border ${getTaskClassBadgeClasses(
                          getTaskOriginClass(task)
                        )}`}
                      >
                        {getTaskOriginClass(task)}
                      </span>
                    </div>
                    <div
                      className={`text-sm sm:text-base font-medium ${
                        isPopping
                          ? 'text-emerald-200'
                          : done
                          ? 'line-through text-[#6E8AB5]'
                          : 'text-[#EAF1FF]'
                      }`}
                    >
                      {task.title}
                    </div>
                    <div className="text-xs text-[#8CA8D4] flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="font-mono-num">#{idx + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span>{task.category}</span>
                    </div>
                  </div>
                </button>

                <div className="relative flex items-center gap-1.5 shrink-0">
                  <AnimatePresence>
                    {isPopping && (
                      <motion.span
                        key={popStamp}
                        initial={{ opacity: 0, y: 0, scale: 0.85 }}
                        animate={{ opacity: [0, 1, 1, 0], y: -28, scale: 1.05 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.65, ease: 'easeOut' }}
                        className="pointer-events-none absolute -top-2 right-16 z-20 font-mono-num text-xs font-extrabold text-emerald-300 drop-shadow-[0_2px_6px_rgba(16,185,129,0.7)] whitespace-nowrap"
                      >
                        +{task.xp} XP
                      </motion.span>
                    )}
                  </AnimatePresence>

                  <span
                    className={`font-mono-num text-xs font-bold mr-2 ${
                      isPopping ? 'text-emerald-300' : 'text-[#82B6FF]'
                    }`}
                  >
                    +{task.xp} XP
                  </span>
                  <button
                    type="button"
                    onClick={() => openEditModal(task)}
                    aria-label="Editar missão"
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8CA8D4] hover:bg-[#12315B] hover:text-[#EAF1FF]"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label="Excluir missão"
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8CA8D4] hover:bg-[#F43F5E]/20 hover:text-[#F43F5E]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Modal: Create/Edit Mission */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleTaskSubmit}
            className="w-full max-w-md rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
                {editingTask ? 'Editar Missão' : 'Nova Missão'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8CA8D4] hover:bg-[#12315B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs text-[#9BB5DC] mb-1.5">
                Título da missão ou hábito
              </label>
              <input
                type="text"
                required
                maxLength={90}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Estudar inglês por 30 minutos"
                className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm text-[#EAF1FF] focus:border-[#438DFF] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Recompensa (XP)
                </label>
                <input
                  type="number"
                  min={5}
                  max={300}
                  value={xp}
                  onChange={(e) => setXp(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF] focus:border-[#438DFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Atributo / Categoria
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as AttributeKey)}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm text-[#EAF1FF] focus:border-[#438DFF] focus:outline-none"
                >
                  {ATTRIBUTE_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="submit"
                className="flex-1 min-h-[44px] rounded-xl bg-[#438DFF] text-sm font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF] transition-colors"
              >
                {editingTask ? 'Salvar Alterações' : 'Criar Missão'}
              </button>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-4 text-sm text-[#9BB5DC]"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
