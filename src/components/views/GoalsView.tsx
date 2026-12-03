import React, { useState } from 'react';
import {
  ArrowDownLeft,
  Calendar,
  Pencil,
  Plus,
  Star,
  Target,
  Trash2,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react';
import { GOAL_PRESET_IMAGES } from '../../data/presets';
import { ApiceUserData, FinancialGoal } from '../../types/apice';
import { formatBRL, formatDateBR, getRelativeDateISO } from '../../utils/rpg';

interface GoalsViewProps {
  user: ApiceUserData;
  onSaveGoal: (
    goal: Omit<FinancialGoal, 'id' | 'createdAt'>,
    existingId?: string
  ) => void;
  onSetPrimaryGoal: (goalId: string) => void;
  onDeleteGoal: (goalId: string) => void;
  onDeposit: (goalId: string, amount: number) => void;
  onWithdraw: (goalId: string, amount: number) => void;
  onEditAmount: (goalId: string, newAmount: number) => void;
}

export const GoalsView: React.FC<GoalsViewProps> = ({
  user,
  onSaveGoal,
  onSetPrimaryGoal,
  onDeleteGoal,
  onDeposit,
  onWithdraw,
  onEditAmount,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [depositGoal, setDepositGoal] = useState<FinancialGoal | null>(null);
  const [depositValue, setDepositValue] = useState('');
  const [withdrawGoal, setWithdrawGoal] = useState<FinancialGoal | null>(null);
  const [withdrawValue, setWithdrawValue] = useState('');
  const [editAmountGoal, setEditAmountGoal] = useState<FinancialGoal | null>(null);
  const [editAmountValue, setEditAmountValue] = useState('');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('0');
  const [targetDate, setTargetDate] = useState(getRelativeDateISO(180));
  const [imageUrl, setImageUrl] = useState(GOAL_PRESET_IMAGES[0].url);
  const [isPrimary, setIsPrimary] = useState(true);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 640;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setImageUrl(canvas.toDataURL('image/jpeg', 0.8));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(targetAmount);
    const current = Number(currentAmount) || 0;
    if (!name.trim() || !target || target <= 0) return;

    onSaveGoal({
      name: name.trim(),
      description: description.trim(),
      imageUrl,
      targetAmount: target,
      currentAmount: Math.max(0, current),
      targetDate,
      isPrimary,
    });
    setName('');
    setDescription('');
    setTargetAmount('');
    setCurrentAmount('0');
    setIsPrimary(true);
    setModalOpen(false);
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositGoal) return;
    const amt = Number(depositValue);
    if (!amt || amt <= 0) return;
    onDeposit(depositGoal.id, amt);
    setDepositValue('');
    setDepositGoal(null);
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!withdrawGoal) return;
    const amt = Number(withdrawValue);
    if (!amt || amt <= 0) return;
    onWithdraw(withdrawGoal.id, Math.min(amt, withdrawGoal.currentAmount));
    setWithdrawValue('');
    setWithdrawGoal(null);
  };

  const handleEditAmountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editAmountGoal) return;
    const val = Number(editAmountValue);
    if (!Number.isFinite(val) || val < 0) return;
    onEditAmount(editAmountGoal.id, val);
    setEditAmountValue('');
    setEditAmountGoal(null);
  };

  const totalTarget = user.goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalSaved = user.goals.reduce((s, g) => s + g.currentAmount, 0);

  const primaryGoalId =
    (user.goals.find((g) => g.isPrimary) || user.goals[0])?.id || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#EAF1FF]">
            ÁPICE Sonhos & Metas
          </h1>
          <p className="text-sm text-[#8CA8D4] mt-0.5">
            Transforme sonhos em planos mensuráveis com prazo e aporte constante.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#438DFF] px-4 py-2 text-xs font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF] transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Nova Meta
        </button>
      </div>

      {/* Overview Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
          <div className="text-xs text-[#8CA8D4]">Metas Ativas</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#EAF1FF] font-mono-num">
            {user.goals.length}
          </div>
        </div>
        <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
          <div className="text-xs text-[#8CA8D4]">Total Acumulado</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#82B6FF] font-mono-num">
            {formatBRL(totalSaved)}
          </div>
        </div>
        <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
          <div className="text-xs text-[#8CA8D4]">Objetivo Consolidado</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#EAF1FF] font-mono-num">
            {formatBRL(totalTarget)}
          </div>
        </div>
      </div>

      {/* Goals Grid */}
      {user.goals.length === 0 ? (
        <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-10 text-center">
          <Target className="w-10 h-10 text-[#438DFF] mx-auto mb-3" />
          <h2 className="font-display text-lg font-bold text-[#EAF1FF]">
            Nenhuma meta cadastrada ainda
          </h2>
          <p className="mt-1 text-sm text-[#8CA8D4] max-w-md mx-auto">
            Defina seu próximo marco — reserva de emergência, veículo, viagem, imóvel ou negócio próprio.
          </p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="mt-5 min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#438DFF] px-5 py-2.5 text-sm font-semibold text-[#EAF1FF]"
          >
            <Plus className="w-4 h-4" />
            Criar Primeira Meta
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {user.goals.map((goal) => {
            const pct =
              goal.targetAmount > 0
                ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
                : 0;
            const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

            const daysLeft = Math.max(
              1,
              Math.ceil(
                (new Date(goal.targetDate).getTime() - Date.now()) /
                  (1000 * 60 * 60 * 24)
              )
            );
            const monthsLeft = Math.max(1, daysLeft / 30);
            const monthlyNeeded = remaining / monthsLeft;

            return (
              <article
                key={goal.id}
                className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-[#12315B]">
                  <img
                    src={goal.imageUrl}
                    alt={goal.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#081426] via-[#081426]/30 to-transparent" />
                  <button
                    type="button"
                    onClick={() => onSetPrimaryGoal(goal.id)}
                    className={`absolute top-3 left-3 min-h-[34px] inline-flex items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                      goal.id === primaryGoalId
                        ? 'bg-[#438DFF] text-[#EAF1FF]'
                        : 'bg-[#081426]/80 text-[#EAF1FF] border border-[#1D3E73] hover:border-[#438DFF]'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5" />
                    {goal.id === primaryGoalId
                      ? 'Meta Principal'
                      : 'Tornar Principal'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteGoal(goal.id)}
                    aria-label="Excluir meta"
                    className="absolute top-3 right-3 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[#081426]/80 text-[#9BB5DC] hover:text-[#F43F5E] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-[#EAF1FF] leading-tight">
                      {goal.name}
                    </h2>
                    <span className="font-mono-num text-sm font-extrabold text-[#82B6FF] shrink-0">
                      {pct}%
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    {goal.description && (
                      <p className="text-xs text-[#9BB5DC] leading-relaxed mb-3">
                        {goal.description}
                      </p>
                    )}

                    <div className="h-2.5 w-full rounded-full bg-[#081426] overflow-hidden mb-3">
                      <div
                        className="h-full rounded-full bg-[#438DFF] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-[#8CA8D4] block">Acumulado</span>
                        <span className="font-mono-num font-bold text-[#EAF1FF]">
                          {formatBRL(goal.currentAmount)}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[#8CA8D4] block">Restante</span>
                        <span className="font-mono-num font-bold text-[#82B6FF]">
                          {formatBRL(remaining)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-[#1D3E73]/60 flex items-center justify-between text-[11px] text-[#8CA8D4]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#438DFF]" />
                        Prazo: {formatDateBR(goal.targetDate)}
                      </span>
                      {remaining > 0 && (
                        <span className="font-mono-num">
                          ~{formatBRL(monthlyNeeded)}/mês
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDepositGoal(goal);
                          setDepositValue('');
                        }}
                        className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#12315B] border border-[#438DFF]/40 px-3 py-2 text-xs font-semibold text-[#EAF1FF] hover:bg-[#438DFF] transition-colors"
                      >
                        <TrendingUp className="w-4 h-4 shrink-0" />
                        Guardar
                      </button>
                      <button
                        type="button"
                        disabled={goal.currentAmount <= 0}
                        onClick={() => {
                          setWithdrawGoal(goal);
                          setWithdrawValue('');
                        }}
                        className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#081426] border border-[#1D3E73] px-3 py-2 text-xs font-semibold text-[#9BB5DC] hover:text-[#EAF1FF] hover:border-[#438DFF] disabled:opacity-45 disabled:pointer-events-none transition-colors"
                      >
                        <ArrowDownLeft className="w-4 h-4 shrink-0" />
                        Tirar
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditAmountGoal(goal);
                        setEditAmountValue(String(goal.currentAmount));
                      }}
                      className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#1D3E73] bg-[#081426]/80 px-3 py-1.5 text-xs font-medium text-[#82B6FF] hover:border-[#438DFF] transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5 shrink-0" />
                      Zerar / Editar valor guardado
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal: New Goal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleCreateGoal}
            className="w-full max-w-lg rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
                Criar Nova Meta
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
                Nome da meta
              </label>
              <input
                type="text"
                required
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Comprar meu carro / Reserva de 12 meses"
                className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm text-[#EAF1FF] focus:border-[#438DFF] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#9BB5DC] mb-1.5">
                Descrição motivadora
              </label>
              <input
                type="text"
                maxLength={140}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Por que essa conquista importa para você?"
                className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm text-[#EAF1FF] focus:border-[#438DFF] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Valor desejado (R$)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  step="0.01"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  placeholder="10000"
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF] focus:border-[#438DFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Já acumulado (R$)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={currentAmount}
                  onChange={(e) => setCurrentAmount(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF] focus:border-[#438DFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Data desejada
                </label>
                <input
                  type="date"
                  required
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF] focus:border-[#438DFF] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#9BB5DC] mb-2">
                Imagem da meta (galeria ÁPICE ou envio próprio)
              </label>
              <div className="grid grid-cols-3 gap-2.5 mb-2">
                {GOAL_PRESET_IMAGES.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setImageUrl(preset.url)}
                    className={`rounded-xl overflow-hidden border-2 transition-colors ${
                      imageUrl === preset.url
                        ? 'border-[#438DFF]'
                        : 'border-[#1D3E73] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="w-full h-16 object-cover"
                    />
                  </button>
                ))}
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-[#82B6FF] cursor-pointer hover:underline">
                <Upload className="w-3.5 h-3.5" />
                Enviar imagem do dispositivo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-[#EAF1FF] cursor-pointer">
              <input
                type="checkbox"
                checked={isPrimary}
                onChange={(e) => setIsPrimary(e.target.checked)}
                className="accent-[#438DFF] w-4 h-4"
              />
              Definir como Meta Principal na tela Início
            </label>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#438DFF] text-sm font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF]"
            >
              Salvar Meta
            </button>
          </form>
        </div>
      )}

      {/* Modal: Deposit to Goal */}
      {depositGoal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleDepositSubmit}
            className="w-full max-w-sm rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
                Aportar em {depositGoal.name}
              </h3>
              <button
                type="button"
                onClick={() => setDepositGoal(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8CA8D4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#8CA8D4]">
              Falta {formatBRL(Math.max(0, depositGoal.targetAmount - depositGoal.currentAmount))} para atingir 100%. Este aporte será registrado manualmente como reserva.
            </p>
            <div>
              <label className="block text-xs text-[#9BB5DC] mb-1.5">
                Valor do aporte (R$)
              </label>
              <input
                type="number"
                required
                min={1}
                step="0.01"
                value={depositValue}
                onChange={(e) => setDepositValue(e.target.value)}
                placeholder="250.00"
                className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm font-mono-num text-[#EAF1FF] focus:border-[#438DFF] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#438DFF] text-sm font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF]"
            >
              Confirmar Aporte (+30 XP)
            </button>
          </form>
        </div>
      )}

      {/* Modal: Withdraw from Goal */}
      {withdrawGoal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleWithdrawSubmit}
            className="w-full max-w-sm rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
                Retirar de {withdrawGoal.name}
              </h3>
              <button
                type="button"
                onClick={() => setWithdrawGoal(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8CA8D4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#8CA8D4]">
              Acumulado atual: <strong className="font-mono-num text-[#EAF1FF]">{formatBRL(withdrawGoal.currentAmount)}</strong>. O valor retirado atualiza Reserva e Patrimônio sem alterar seu Saldo Disponível.
            </p>
            <div>
              <label className="block text-xs text-[#9BB5DC] mb-1.5">
                Valor a retirar (R$)
              </label>
              <input
                type="number"
                required
                min={0.01}
                max={withdrawGoal.currentAmount}
                step="0.01"
                value={withdrawValue}
                onChange={(e) => setWithdrawValue(e.target.value)}
                placeholder={String(withdrawGoal.currentAmount)}
                className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm font-mono-num text-[#EAF1FF] focus:border-[#438DFF] focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setWithdrawValue(String(withdrawGoal.currentAmount))}
                className="min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-xs font-semibold text-[#82B6FF] hover:border-[#438DFF]"
              >
                Tudo
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[44px] rounded-xl bg-[#438DFF] text-sm font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF]"
              >
                Retirar da Meta
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Zerar / Editar valor guardado */}
      {editAmountGoal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleEditAmountSubmit}
            className="w-full max-w-sm rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
                Editar valor — {editAmountGoal.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditAmountGoal(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8CA8D4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#8CA8D4]">
              Valor guardado atual:{' '}
              <strong className="font-mono-num text-[#EAF1FF]">
                {formatBRL(editAmountGoal.currentAmount)}
              </strong>
              . Digite o novo valor correto ou zere para 0. A diferença será registrada em Finanças &gt; Movimentações.
            </p>
            <div>
              <label className="block text-xs text-[#9BB5DC] mb-1.5">
                Novo valor guardado (R$)
              </label>
              <input
                type="number"
                required
                min={0}
                step="0.01"
                value={editAmountValue}
                onChange={(e) => setEditAmountValue(e.target.value)}
                placeholder="0.00"
                className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm font-mono-num text-[#EAF1FF] focus:border-[#438DFF] focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onEditAmount(editAmountGoal.id, 0);
                  setEditAmountValue('');
                  setEditAmountGoal(null);
                }}
                className="min-h-[44px] rounded-xl border border-[#F43F5E]/40 bg-[#081426] px-3.5 text-xs font-semibold text-[#FB7185] hover:bg-[#F43F5E]/10"
              >
                Zerar (R$ 0)
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[44px] rounded-xl bg-[#438DFF] text-sm font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF]"
              >
                Salvar Valor
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
