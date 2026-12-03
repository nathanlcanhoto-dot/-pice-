import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  BrainCircuit,
  CreditCard as CardIcon,
  Landmark,
  PiggyBank,
  Plus,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  ApiceUserData,
  CreditCard,
  Investment,
  Transaction,
  TransactionType,
} from '../../types/apice';
import {
  computeFinanceSummary,
  formatBRL,
  formatDateBR,
  getTodayISO,
} from '../../utils/rpg';

interface FinanceViewProps {
  user: ApiceUserData;
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
  onDeleteTransaction: (id: string) => void;
  onAddCategory: (cat: string) => void;
  onSaveCard: (card: Omit<CreditCard, 'id'>, existingId?: string) => void;
  onDeleteCard: (id: string) => void;
  onPayCard: (cardId: string, amount: number) => void;
  onAddInvestment: (inv: Omit<Investment, 'id'>) => void;
  onDeleteInvestment: (id: string) => void;
  onUpdateBudgetSettings: (budget: number, reservePct: number) => void;
}

type FinanceTab = 'painel' | 'cartoes' | 'investimentos' | 'inteligencia';

const TX_LABELS: Record<TransactionType, string> = {
  receita: 'Receita',
  despesa: 'Despesa',
  transferencia: 'Transferência',
  investimento: 'Investimento',
  reserva: 'Reserva',
  retirada_meta: 'Retirada da meta',
};

export const FinanceView: React.FC<FinanceViewProps> = ({
  user,
  onAddTransaction,
  onDeleteTransaction,
  onAddCategory,
  onSaveCard,
  onDeleteCard,
  onPayCard,
  onAddInvestment,
  onDeleteInvestment,
  onUpdateBudgetSettings,
}) => {
  const [tab, setTab] = useState<FinanceTab>('painel');
  const [txModal, setTxModal] = useState(false);
  const [cardModal, setCardModal] = useState(false);
  const [invModal, setInvModal] = useState(false);
  const [payCardTarget, setPayCardTarget] = useState<CreditCard | null>(null);
  const [payAmount, setPayAmount] = useState('');

  // Suggested reserve prompt after logging income
  const [reserveSuggestion, setReserveSuggestion] = useState<number | null>(null);

  // Transaction form
  const [txType, setTxType] = useState<TransactionType>('despesa');
  const [txAmount, setTxAmount] = useState('');
  const [txDate, setTxDate] = useState(getTodayISO());
  const [txCategory, setTxCategory] = useState(user.categories[0] || 'Outros');
  const [txDesc, setTxDesc] = useState('');
  const [txCardId, setTxCardId] = useState('');
  const [txInstallments, setTxInstallments] = useState('1');
  const [newCategoryName, setNewCategoryName] = useState('');

  // Card form
  const [cardBrand, setCardBrand] = useState<CreditCard['brand']>('Nubank');
  const [cardName, setCardName] = useState('Nubank');
  const [cardLimit, setCardLimit] = useState('3000');
  const [cardClosing, setCardClosing] = useState('8');
  const [cardDue, setCardDue] = useState('15');
  const [cardUsed, setCardUsed] = useState('0');

  // Investment form
  const [invName, setInvName] = useState('');
  const [invInst, setInvInst] = useState('Nubank');
  const [invType, setInvType] = useState<Investment['type']>('CDB');
  const [invAmount, setInvAmount] = useState('');
  const [invRate, setInvRate] = useState('11.5');
  const [invDate, setInvDate] = useState(getTodayISO());

  // Financial Intelligence interactive simulator
  const [simDaily, setSimDaily] = useState(12);

  // Filter month
  const [filterType, setFilterType] = useState<string>('todos');

  const summary = useMemo(() => computeFinanceSummary(user), [user]);

  // Patrimony evolution curve (chronological cumulative)
  const curvePoints = useMemo(() => {
    const sorted = [...user.transactions].sort((a, b) =>
      a.date.localeCompare(b.date)
    );
    if (sorted.length === 0) return [];
    let running = 0;
    const byDate: Record<string, number> = {};
    for (const tx of sorted) {
      if (tx.type === 'receita') running += tx.amount;
      else if (tx.type === 'despesa') running -= tx.amount;
      // reserves and investments remain part of patrimony!
      byDate[tx.date] = running;
    }
    return Object.entries(byDate)
      .slice(-10)
      .map(([date, val]) => ({ date, val }));
  }, [user.transactions]);

  // Real-data Financial Intelligence insights
  const insights = useMemo(() => {
    const expenses = user.transactions.filter((t) => t.type === 'despesa');
    if (expenses.length === 0) return null;

    const byCategory: Record<string, number> = {};
    const recurringMap: Record<string, { count: number; total: number }> = {};

    for (const e of expenses) {
      byCategory[e.category] = (byCategory[e.category] ?? 0) + e.amount;
      const key = e.description.replace('[DEMO]', '').trim().toLowerCase();
      if (key) {
        if (!recurringMap[key]) recurringMap[key] = { count: 0, total: 0 };
        recurringMap[key].count += 1;
        recurringMap[key].total += e.amount;
      }
    }

    const sortedCategories = Object.entries(byCategory).sort(
      (a, b) => b[1] - a[1]
    );
    const topCategory = sortedCategories[0];
    const totalExp = expenses.reduce((s, e) => s + e.amount, 0);

    const repeated = Object.entries(recurringMap)
      .filter(([, v]) => v.count >= 2)
      .sort((a, b) => b[1].total - a[1].total);

    const topRepeated = repeated[0] || null;
    const avgRepeatedUnit = topRepeated
      ? topRepeated[1].total / topRepeated[1].count
      : 0;

    return {
      totalExp,
      topCategory,
      sortedCategories,
      topRepeated,
      avgRepeatedUnit,
    };
  }, [user.transactions]);

  const handleTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(txAmount);
    if (!amount || amount <= 0 || !txDesc.trim()) return;

    const instTotal = Math.max(1, Number(txInstallments) || 1);
    onAddTransaction({
      type: txType,
      amount,
      date: txDate,
      category: txCategory,
      description: txDesc.trim(),
      cardId: txType === 'despesa' && txCardId ? txCardId : undefined,
      installmentsTotal: txCardId && instTotal > 1 ? instTotal : undefined,
      installmentCurrent: txCardId && instTotal > 1 ? 1 : undefined,
    });

    if (txType === 'receita' && user.profile.autoReservePct > 0) {
      setReserveSuggestion(
        Math.round(amount * (user.profile.autoReservePct / 100) * 100) / 100
      );
    }

    setTxAmount('');
    setTxDesc('');
    setTxCardId('');
    setTxInstallments('1');
    setTxModal(false);
  };

  const handleAcceptSuggestedReserve = () => {
    if (!reserveSuggestion || reserveSuggestion <= 0) return;
    onAddTransaction({
      type: 'reserva',
      amount: reserveSuggestion,
      date: getTodayISO(),
      category: 'Outros',
      description: `Reserva automática (${user.profile.autoReservePct}% de receita)`,
    });
    setReserveSuggestion(null);
  };

  const handleCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lim = Number(cardLimit);
    if (!cardName.trim() || !lim || lim <= 0) return;
    onSaveCard({
      name: cardName.trim(),
      brand: cardBrand,
      limit: lim,
      closingDay: Math.min(31, Math.max(1, Number(cardClosing) || 1)),
      dueDay: Math.min(31, Math.max(1, Number(cardDue) || 10)),
      manualUsedAmount: Math.max(0, Number(cardUsed) || 0),
    });
    setCardModal(false);
  };

  const handleInvSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(invAmount);
    if (!invName.trim() || !amt || amt <= 0) return;
    onAddInvestment({
      name: invName.trim(),
      institution: invInst.trim() || 'Instituição',
      type: invType,
      amount: amt,
      annualRatePct: Math.max(0, Number(invRate) || 0),
      date: invDate,
    });
    setInvName('');
    setInvAmount('');
    setInvModal(false);
  };

  const handleAddCustomCategory = () => {
    if (!newCategoryName.trim()) return;
    onAddCategory(newCategoryName.trim());
    setTxCategory(newCategoryName.trim());
    setNewCategoryName('');
  };

  const filteredTx = useMemo(() => {
    if (filterType === 'todos') return user.transactions;
    if (filterType === 'reserva') {
      return user.transactions.filter(
        (t) => t.type === 'reserva' || t.type === 'retirada_meta'
      );
    }
    return user.transactions.filter((t) => t.type === filterType);
  }, [user.transactions, filterType]);

  // Compound simulation for Financial Intelligence
  const simMonthly = simDaily * 30;
  const simAnnual = simDaily * 365;
  // Future value over 5 years at 10% a.a. monthly compounding
  const rMonthly = 0.1 / 12;
  const sim5Years = simMonthly * ((Math.pow(1 + rMonthly, 60) - 1) / rMonthly);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#EAF1FF]">
            ÁPICE Financeiro
          </h1>
          <p className="text-sm text-[#8CA8D4] mt-0.5">
            Seu dinheiro tem um propósito. Controle manual completo, sem vínculo bancário automático.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setTxModal(true)}
          className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#438DFF] px-4 py-2 text-xs font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF] transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Nova Movimentação
        </button>
      </div>

      {/* Auto-Reserve Suggestion Toast Banner */}
      {reserveSuggestion && reserveSuggestion > 0 && (
        <div className="rounded-2xl border border-[#438DFF] bg-[#12315B] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PiggyBank className="w-5 h-5 text-[#82B6FF] shrink-0" />
            <div className="text-xs sm:text-sm text-[#EAF1FF]">
              Regra de reserva ({user.profile.autoReservePct}%): sugerimos separar{' '}
              <strong className="font-mono-num text-[#82B6FF]">
                {formatBRL(reserveSuggestion)}
              </strong>{' '}
              desta receita.
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAcceptSuggestedReserve}
              className="min-h-[38px] rounded-xl bg-[#438DFF] px-3.5 py-1.5 text-xs font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF]"
            >
              Registrar Reserva (+25 XP)
            </button>
            <button
              type="button"
              onClick={() => setReserveSuggestion(null)}
              className="min-h-[38px] rounded-xl px-3 py-1.5 text-xs text-[#9BB5DC] hover:text-[#EAF1FF]"
            >
              Agora não
            </button>
          </div>
        </div>
      )}

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl border border-[#1D3E73] bg-[#0D1E38]">
        {[
          { id: 'painel', label: 'Painel & Extrato' },
          { id: 'cartoes', label: 'Cartões de Crédito' },
          { id: 'investimentos', label: 'Investimentos' },
          { id: 'inteligencia', label: 'Inteligência Financeira' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as FinanceTab)}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === item.id
                ? 'bg-[#438DFF] text-[#EAF1FF]'
                : 'text-[#9BB5DC] hover:text-[#EAF1FF] hover:bg-[#12315B]/50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PAINEL & EXTRATO */}
      {tab === 'painel' && (
        <div className="space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
              <div className="text-xs text-[#8CA8D4]">Saldo Disponível</div>
              <div className="mt-1.5 font-display text-2xl font-bold text-[#EAF1FF] font-mono-num">
                {formatBRL(summary.availableBalance)}
              </div>
              <div className="mt-2 text-xs text-[#8CA8D4] font-mono-num">
                Patrimônio líquido: {formatBRL(summary.patrimony)}
              </div>
            </div>

            <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
              <div className="flex items-center justify-between text-xs text-[#8CA8D4]">
                <span>Receitas / Despesas</span>
                <ArrowUpRight className="w-4 h-4 text-[#438DFF]" />
              </div>
              <div className="mt-1.5 font-display text-xl font-bold text-[#82B6FF] font-mono-num">
                +{formatBRL(summary.income)}
              </div>
              <div className="mt-1 text-xs font-mono-num text-[#FB7185]">
                -{formatBRL(summary.expense)} em despesas
              </div>
            </div>

            <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
              <div className="text-xs text-[#8CA8D4]">Reserva + Investido</div>
              <div className="mt-1.5 font-display text-2xl font-bold text-[#EAF1FF] font-mono-num">
                {formatBRL(summary.reserved + summary.invested)}
              </div>
              <div className="mt-2 text-xs text-[#82B6FF] font-mono-num">
                Taxa de poupança: {summary.savedPct}%
              </div>
            </div>

            <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
              <div className="text-xs text-[#8CA8D4]">Orçamento Mensal</div>
              <div
                className={`mt-1.5 font-display text-2xl font-bold font-mono-num ${
                  summary.budgetRemaining >= 0 ? 'text-[#EAF1FF]' : 'text-[#F43F5E]'
                }`}
              >
                {formatBRL(summary.budgetRemaining)}
              </div>
              <div className="mt-2 text-xs text-[#8CA8D4] font-mono-num">
                Teto configurado: {formatBRL(user.profile.monthlyBudget)}
              </div>
            </div>
          </div>

          {/* Patrimony Chart + Budget Settings */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
              <h2 className="font-display text-base font-bold text-[#EAF1FF]">
                Evolução do Patrimônio
              </h2>
              <p className="text-xs text-[#8CA8D4] mb-4">
                Progressão baseada exclusivamente nas movimentações registradas
              </p>

              {curvePoints.length < 2 ? (
                <div className="h-44 flex items-center justify-center rounded-xl bg-[#081426]/60 text-xs text-[#8CA8D4]">
                  Registre ao menos 2 datas de movimentações para visualizar a curva de evolução.
                </div>
              ) : (
                (() => {
                  const vals = curvePoints.map((p) => p.val);
                  const minV = Math.min(...vals);
                  const maxV = Math.max(...vals);
                  const span = Math.max(1, maxV - minV);
                  const W = 600;
                  const H = 160;
                  const pts = curvePoints.map((p, idx) => {
                    const x = (idx / (curvePoints.length - 1)) * (W - 40) + 20;
                    const y = H - 20 - ((p.val - minV) / span) * (H - 40);
                    return { x, y, ...p };
                  });
                  const pathD = pts
                    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
                    .join(' ');
                  const areaD = `${pathD} L ${pts[pts.length - 1].x} ${H - 10} L ${pts[0].x} ${H - 10} Z`;

                  return (
                    <svg
                      viewBox={`0 0 ${W} ${H}`}
                      className="w-full h-44 overflow-visible"
                      role="img"
                      aria-label="Gráfico de evolução patrimonial"
                    >
                      <defs>
                        <linearGradient id="apiceBlueArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#438DFF" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#438DFF" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path d={areaD} fill="url(#apiceBlueArea)" />
                      <path
                        d={pathD}
                        fill="none"
                        stroke="#438DFF"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {pts.map((pt) => (
                        <g key={pt.date}>
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="4.5"
                            fill="#EAF1FF"
                            stroke="#438DFF"
                            strokeWidth="2.5"
                          />
                        </g>
                      ))}
                    </svg>
                  );
                })()
              )}
            </div>

            <div className="lg:col-span-4 rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5 space-y-4">
              <h2 className="font-display text-base font-bold text-[#EAF1FF]">
                Reserva Automática & Teto
              </h2>
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Orçamento mensal de gastos (R$)
                </label>
                <input
                  type="number"
                  min={0}
                  value={user.profile.monthlyBudget}
                  onChange={(e) =>
                    onUpdateBudgetSettings(
                      Math.max(0, Number(e.target.value)),
                      user.profile.autoReservePct
                    )
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Meta de reserva por receita (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={90}
                  value={user.profile.autoReservePct}
                  onChange={(e) =>
                    onUpdateBudgetSettings(
                      user.profile.monthlyBudget,
                      Math.min(90, Math.max(0, Number(e.target.value)))
                    )
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                />
                <p className="mt-2 text-[11px] text-[#8CA8D4]">
                  Sempre que você registrar uma receita, o app calculará automaticamente esse percentual para reserva manual.
                </p>
              </div>
            </div>
          </div>

          {/* Ledger */}
          <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="font-display text-lg font-bold text-[#EAF1FF]">
                Movimentações
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {['todos', 'receita', 'despesa', 'reserva', 'investimento'].map(
                  (f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFilterType(f)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                        filterType === f
                          ? 'bg-[#438DFF] text-[#EAF1FF]'
                          : 'bg-[#081426] text-[#9BB5DC] hover:text-[#EAF1FF]'
                      }`}
                    >
                      {f === 'todos' ? 'Todas' : TX_LABELS[f as TransactionType]}
                    </button>
                  )
                )}
              </div>
            </div>

            {filteredTx.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#8CA8D4]">
                Nenhuma movimentação registrada neste filtro.
              </div>
            ) : (
              <div className="divide-y divide-[#1D3E73]/60">
                {filteredTx.map((tx) => {
                  const isNegative =
                    tx.type === 'despesa' || tx.type === 'retirada_meta';
                  const isGoalReserve = tx.type === 'reserva';
                  const amountColorClass = isNegative
                    ? 'text-[#FB7185]'
                    : isGoalReserve
                    ? 'text-emerald-400'
                    : 'text-[#82B6FF]';
                  return (
                    <div
                      key={tx.id}
                      className="py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#081426] border border-[#1D3E73] flex items-center justify-center shrink-0">
                          {isNegative ? (
                            <ArrowDownRight className="w-4 h-4 text-[#FB7185]" />
                          ) : (
                            <ArrowUpRight
                              className={`w-4 h-4 ${
                                isGoalReserve ? 'text-emerald-400' : 'text-[#438DFF]'
                              }`}
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[#EAF1FF] truncate">
                            {tx.description}
                          </div>
                          <div className="text-xs text-[#8CA8D4] flex flex-wrap items-center gap-1.5">
                            <span>{TX_LABELS[tx.type]}</span>
                            <span aria-hidden="true">·</span>
                            <span>{tx.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-num">
                              {formatDateBR(tx.date)}
                              {tx.time ? ` às ${tx.time}` : ''}
                            </span>
                            {tx.installmentsTotal && tx.installmentsTotal > 1 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-num">
                                  Parcela {tx.installmentCurrent || 1}/
                                  {tx.installmentsTotal}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`font-mono-num text-sm font-bold ${amountColorClass}`}
                        >
                          {isNegative ? '-' : '+'} {formatBRL(tx.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteTransaction(tx.id)}
                          aria-label="Excluir movimentação"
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
        </div>
      )}

      {/* TAB 2: CARTÕES DE CRÉDITO */}
      {tab === 'cartoes' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#8CA8D4]">
              Gerencie limites, fechamentos e faturas do Nubank, C6 Bank ou outros cartões.
            </p>
            <button
              type="button"
              onClick={() => setCardModal(true)}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-[#438DFF] px-4 py-2 text-xs font-semibold text-[#EAF1FF] whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Adicionar Cartão
            </button>
          </div>

          {user.cards.length === 0 ? (
            <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-10 text-center">
              <CardIcon className="w-10 h-10 text-[#438DFF] mx-auto mb-3" />
              <p className="text-sm text-[#8CA8D4]">
                Nenhum cartão cadastrado ainda. Adicione seus cartões para controlar faturas e parcelas.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {user.cards.map((card) => {
                const available = Math.max(0, card.limit - card.manualUsedAmount);
                const usedPct =
                  card.limit > 0
                    ? Math.min(100, Math.round((card.manualUsedAmount / card.limit) * 100))
                    : 0;
                const cardInstallments = user.transactions.filter(
                  (t) =>
                    t.cardId === card.id &&
                    t.installmentsTotal &&
                    t.installmentsTotal > 1
                );

                return (
                  <div
                    key={card.id}
                    className="rounded-2xl border border-[#1D3E73] bg-gradient-to-br from-[#12315B] to-[#081426] p-6 space-y-4"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-xs text-[#82B6FF] font-medium">
                          {card.brand}
                        </div>
                        <h3 className="font-display text-xl font-bold text-[#EAF1FF]">
                          {card.name}
                        </h3>
                        <div className="text-xs text-[#9BB5DC] mt-1 font-mono-num">
                          Fecha dia {card.closingDay} · Vence dia {card.dueDay}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteCard(card.id)}
                        aria-label="Excluir cartão"
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#9BB5DC] hover:text-[#F43F5E]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-[#9BB5DC]">Fatura / Utilizado</span>
                        <span className="font-mono-num text-[#EAF1FF] font-bold">
                          {formatBRL(card.manualUsedAmount)} / {formatBRL(card.limit)} ({usedPct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#081426] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            usedPct > 85 ? 'bg-[#F43F5E]' : 'bg-[#438DFF]'
                          }`}
                          style={{ width: `${usedPct}%` }}
                        />
                      </div>
                      <div className="mt-2 text-xs text-[#82B6FF] font-mono-num">
                        Limite disponível: {formatBRL(available)}
                      </div>
                    </div>

                    {cardInstallments.length > 0 && (
                      <div className="pt-3 border-t border-[#1D3E73]/60 space-y-1.5">
                        <div className="text-xs font-semibold text-[#9BB5DC]">
                          Compras parceladas vinculadas
                        </div>
                        {cardInstallments.map((inst) => (
                          <div
                            key={inst.id}
                            className="flex items-center justify-between text-xs text-[#EAF1FF]"
                          >
                            <span className="truncate">{inst.description}</span>
                            <span className="font-mono-num text-[#82B6FF] shrink-0">
                              {inst.installmentCurrent || 1}/{inst.installmentsTotal} ·{' '}
                              {formatBRL(inst.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {card.manualUsedAmount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setPayCardTarget(card);
                          setPayAmount(String(card.manualUsedAmount));
                        }}
                        className="w-full min-h-[40px] rounded-xl bg-[#438DFF] text-xs font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF]"
                      >
                        Registrar Pagamento de Fatura
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: INVESTIMENTOS */}
      {tab === 'investimentos' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-[#8CA8D4]">
                Acompanhe seus aportes. Projeções de rendimento futuro são apenas estimativas matemáticas.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInvModal(true)}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-[#438DFF] px-4 py-2 text-xs font-semibold text-[#EAF1FF] whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Novo Investimento
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
              <div className="text-xs text-[#8CA8D4]">Total Aplicado</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#EAF1FF] font-mono-num">
                {formatBRL(user.investments.reduce((s, i) => s + i.amount, 0))}
              </div>
            </div>
            <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
              <div className="text-xs text-[#8CA8D4]">Rendimento Anual (Estimativa)</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#82B6FF] font-mono-num">
                +{formatBRL(summary.annualYieldEst)}/ano
              </div>
            </div>
            <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
              <div className="text-xs text-[#8CA8D4]">Projeção 5 Anos (Estimativa)</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#EAF1FF] font-mono-num">
                {formatBRL(
                  user.investments.reduce(
                    (s, i) => s + i.amount * Math.pow(1 + i.annualRatePct / 100, 5),
                    0
                  )
                )}
              </div>
            </div>
          </div>

          {user.investments.length === 0 ? (
            <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-10 text-center">
              <Landmark className="w-10 h-10 text-[#438DFF] mx-auto mb-3" />
              <p className="text-sm text-[#8CA8D4]">
                Nenhum investimento registrado. Cadastre CDB, Tesouro Direto, FIIs ou ações.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] divide-y divide-[#1D3E73]/60">
              {user.investments.map((inv) => {
                const est1Y = inv.amount * (1 + inv.annualRatePct / 100);
                return (
                  <div
                    key={inv.id}
                    className="p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#EAF1FF]">
                        {inv.name}
                      </div>
                      <div className="text-xs text-[#8CA8D4] flex flex-wrap items-center gap-2 mt-0.5">
                        <span>{inv.institution}</span>
                        <span aria-hidden="true">·</span>
                        <span>{inv.type}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">
                          {inv.annualRatePct}% a.a. (estimado)
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{formatDateBR(inv.date)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="font-mono-num text-sm font-bold text-[#EAF1FF]">
                          {formatBRL(inv.amount)}
                        </div>
                        <div className="font-mono-num text-[11px] text-[#82B6FF]">
                          Est. 12m: {formatBRL(est1Y)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteInvestment(inv.id)}
                        aria-label="Remover investimento"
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
      )}

      {/* TAB 4: INTELIGÊNCIA FINANCEIRA */}
      {tab === 'inteligencia' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#438DFF]/40 bg-[#12315B]/60 p-5 flex items-start gap-4">
            <BrainCircuit className="w-7 h-7 text-[#438DFF] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#EAF1FF]">
                Diagnóstico Baseado nos Seus Dados Reais
              </h2>
              <p className="text-xs sm:text-sm text-[#D3E2FA] mt-1 leading-relaxed">
                Cada real gasto sem propósito custa não apenas o valor de hoje, mas tudo o que ele poderia render ao longo do tempo. Abaixo analisamos apenas as despesas que você registrou.
              </p>
            </div>
          </div>

          {!insights ? (
            <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-8 text-center">
              <p className="text-sm text-[#9BB5DC]">
                Registre suas despesas reais na aba “Painel & Extrato” para gerar diagnósticos automáticos sem dados fictícios.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Category & Distribution */}
              <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5 space-y-4">
                <h3 className="font-display text-base font-bold text-[#EAF1FF]">
                  Onde Seu Dinheiro Mais Escoa
                </h3>
                <p className="text-xs text-[#9BB5DC]">
                  Categoria líder em saídas:{' '}
                  <strong className="text-[#EAF1FF]">{insights.topCategory[0]}</strong>{' '}
                  (<span className="font-mono-num text-[#82B6FF]">{formatBRL(insights.topCategory[1])}</span> —{' '}
                  {Math.round((insights.topCategory[1] / insights.totalExp) * 100)}% do total gasto).
                </p>
                <div className="space-y-3">
                  {insights.sortedCategories.slice(0, 5).map(([cat, val]) => {
                    const pct = Math.round((val / insights.totalExp) * 100);
                    return (
                      <div key={cat}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-[#D3E2FA]">{cat}</span>
                          <span className="font-mono-num text-[#EAF1FF]">
                            {formatBRL(val)} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#081426] overflow-hidden">
                          <div
                            className="h-full bg-[#438DFF]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recurring Leak Detector */}
              <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5 space-y-4">
                <h3 className="font-display text-base font-bold text-[#EAF1FF]">
                  Padrão de Gastos Recorrentes
                </h3>
                {insights.topRepeated ? (
                  <div className="space-y-3">
                    <p className="text-xs sm:text-sm text-[#D3E2FA] leading-relaxed">
                      Identificamos um gasto recorrente com{' '}
                      <strong className="text-[#EAF1FF]">
                        “{insights.topRepeated[0]}”
                      </strong>{' '}
                      ({insights.topRepeated[1].count} registros, média de{' '}
                      <span className="font-mono-num text-[#82B6FF]">
                        {formatBRL(insights.avgRepeatedUnit)}
                      </span>{' '}
                      por ocorrência).
                    </p>
                    <div className="grid grid-cols-3 gap-3 rounded-xl bg-[#081426] p-3.5 border border-[#1D3E73]">
                      <div>
                        <div className="text-[11px] text-[#8CA8D4]">Por ocorrência</div>
                        <div className="font-mono-num text-sm font-bold text-[#EAF1FF]">
                          {formatBRL(insights.avgRepeatedUnit)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[#8CA8D4]">Se diário (mês)</div>
                        <div className="font-mono-num text-sm font-bold text-[#82B6FF]">
                          {formatBRL(insights.avgRepeatedUnit * 30)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[#8CA8D4]">Impacto anual</div>
                        <div className="font-mono-num text-sm font-bold text-[#FB7185]">
                          {formatBRL(insights.avgRepeatedUnit * 365)}
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-[#8CA8D4]">
                      Reduzir pela metade esse hábito libera cerca de{' '}
                      <strong className="text-[#EAF1FF] font-mono-num">
                        {formatBRL((insights.avgRepeatedUnit * 365) / 2)}
                      </strong>{' '}
                      por ano para suas metas.
                    </p>
                  </div>
                ) : (
                  <p className="text-xs sm:text-sm text-[#8CA8D4] leading-relaxed">
                    Ainda não há despesas repetidas com a mesma descrição. Continue registrando seus gastos diários para detectar pequenos vazamentos invisíveis.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Interactive Compounding Impact Simulator */}
          <div className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
                  Calculadora de Impacto Diário (Mentalidade de Investidor)
                </h3>
                <p className="text-xs text-[#8CA8D4]">
                  Veja quanto um pequeno gasto diário ou economia constante representa no tempo.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 font-mono-num text-lg font-bold text-[#82B6FF]">
                <TrendingUp className="w-5 h-5 text-[#438DFF]" />
                {formatBRL(simDaily)}/dia
              </div>
            </div>

            <input
              type="range"
              min={5}
              max={150}
              step={1}
              value={simDaily}
              onChange={(e) => setSimDaily(Number(e.target.value))}
              className="w-full accent-[#438DFF]"
              aria-label="Valor diário simulado em reais"
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl bg-[#081426] border border-[#1D3E73] p-4">
                <div className="text-xs text-[#8CA8D4]">Gasto / Economia Diária</div>
                <div className="mt-1 font-mono-num text-lg font-bold text-[#EAF1FF]">
                  {formatBRL(simDaily)}
                </div>
              </div>
              <div className="rounded-xl bg-[#081426] border border-[#1D3E73] p-4">
                <div className="text-xs text-[#8CA8D4]">Estimado no Mês (30d)</div>
                <div className="mt-1 font-mono-num text-lg font-bold text-[#EAF1FF]">
                  {formatBRL(simMonthly)}
                </div>
              </div>
              <div className="rounded-xl bg-[#081426] border border-[#1D3E73] p-4">
                <div className="text-xs text-[#8CA8D4]">Estimado no Ano (365d)</div>
                <div className="mt-1 font-mono-num text-lg font-bold text-[#82B6FF]">
                  {formatBRL(simAnnual)}
                </div>
              </div>
              <div className="rounded-xl bg-[#12315B] border border-[#438DFF]/40 p-4">
                <div className="text-xs text-[#D3E2FA]">Em 5 anos a 10% a.a. (Est.)</div>
                <div className="mt-1 font-mono-num text-lg font-bold text-[#EAF1FF]">
                  {formatBRL(sim5Years)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: NEW TRANSACTION */}
      {txModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleTxSubmit}
            className="w-full max-w-md rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
                Nova Movimentação
              </h3>
              <button
                type="button"
                onClick={() => setTxModal(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8CA8D4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">Tipo</label>
                <select
                  value={txType}
                  onChange={(e) => setTxType(e.target.value as TransactionType)}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm text-[#EAF1FF]"
                >
                  <option value="despesa">Despesa</option>
                  <option value="receita">Receita</option>
                  <option value="reserva">Reserva Financeira</option>
                  <option value="investimento">Investimento</option>
                  <option value="transferencia">Transferência</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Valor (R$)
                </label>
                <input
                  type="number"
                  required
                  min={0.01}
                  step="0.01"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">Data</label>
                <input
                  type="date"
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Categoria
                </label>
                <select
                  value={txCategory}
                  onChange={(e) => setTxCategory(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm text-[#EAF1FF]"
                >
                  {user.categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Custom Category */}
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={28}
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Criar nova categoria..."
                className="flex-1 min-h-[38px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-xs text-[#EAF1FF]"
              />
              <button
                type="button"
                onClick={handleAddCustomCategory}
                className="min-h-[38px] rounded-xl bg-[#12315B] px-3 text-xs font-semibold text-[#EAF1FF]"
              >
                Adicionar
              </button>
            </div>

            <div>
              <label className="block text-xs text-[#9BB5DC] mb-1.5">
                Descrição
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={txDesc}
                onChange={(e) => setTxDesc(e.target.value)}
                placeholder="Ex: Supermercado / Freela / Café"
                className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm text-[#EAF1FF]"
              />
            </div>

            {txType === 'despesa' && user.cards.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#9BB5DC] mb-1.5">
                    Cartão (opcional)
                  </label>
                  <select
                    value={txCardId}
                    onChange={(e) => setTxCardId(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-xs text-[#EAF1FF]"
                  >
                    <option value="">Débito / Dinheiro / Pix</option>
                    {user.cards.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                {txCardId && (
                  <div>
                    <label className="block text-xs text-[#9BB5DC] mb-1.5">
                      Parcelas
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={36}
                      value={txInstallments}
                      onChange={(e) => setTxInstallments(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-xs font-mono-num text-[#EAF1FF]"
                    />
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#438DFF] text-sm font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF]"
            >
              Salvar Movimentação
            </button>
          </form>
        </div>
      )}

      {/* MODAL: NEW CARD */}
      {cardModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleCardSubmit}
            className="w-full max-w-md rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
                Cadastrar Cartão de Crédito
              </h3>
              <button
                type="button"
                onClick={() => setCardModal(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8CA8D4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Instituição
                </label>
                <select
                  value={cardBrand}
                  onChange={(e) => {
                    const b = e.target.value as CreditCard['brand'];
                    setCardBrand(b);
                    setCardName(b);
                  }}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm text-[#EAF1FF]"
                >
                  <option value="Nubank">Nubank</option>
                  <option value="C6 Bank">C6 Bank</option>
                  <option value="Inter">Inter</option>
                  <option value="Itaú">Itaú</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Apelido do cartão
                </label>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm text-[#EAF1FF]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Limite total (R$)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={cardLimit}
                  onChange={(e) => setCardLimit(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Fatura atual utilizada (R$)
                </label>
                <input
                  type="number"
                  min={0}
                  value={cardUsed}
                  onChange={(e) => setCardUsed(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Dia fechamento
                </label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={cardClosing}
                  onChange={(e) => setCardClosing(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Dia vencimento
                </label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={cardDue}
                  onChange={(e) => setCardDue(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#438DFF] text-sm font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF]"
            >
              Salvar Cartão
            </button>
          </form>
        </div>
      )}

      {/* MODAL: PAY CARD INVOICE */}
      {payCardTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onPayCard(payCardTarget.id, Number(payAmount) || 0);
              setPayCardTarget(null);
            }}
            className="w-full max-w-sm rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
              Pagar Fatura — {payCardTarget.name}
            </h3>
            <input
              type="number"
              required
              min={1}
              step="0.01"
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm font-mono-num text-[#EAF1FF]"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 min-h-[44px] rounded-xl bg-[#438DFF] text-sm font-semibold text-[#EAF1FF]"
              >
                Confirmar Pagamento
              </button>
              <button
                type="button"
                onClick={() => setPayCardTarget(null)}
                className="min-h-[44px] rounded-xl border border-[#1D3E73] px-4 text-sm text-[#9BB5DC]"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: NEW INVESTMENT */}
      {invModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleInvSubmit}
            className="w-full max-w-md rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#EAF1FF]">
                Novo Investimento
              </h3>
              <button
                type="button"
                onClick={() => setInvModal(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#8CA8D4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs text-[#9BB5DC] mb-1.5">
                Nome da aplicação
              </label>
              <input
                type="text"
                required
                maxLength={60}
                value={invName}
                onChange={(e) => setInvName(e.target.value)}
                placeholder="Ex: CDB Liquidez Diária / Tesouro Selic"
                className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm text-[#EAF1FF]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Instituição
                </label>
                <input
                  type="text"
                  required
                  value={invInst}
                  onChange={(e) => setInvInst(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm text-[#EAF1FF]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Tipo
                </label>
                <select
                  value={invType}
                  onChange={(e) =>
                    setInvType(e.target.value as Investment['type'])
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm text-[#EAF1FF]"
                >
                  <option value="CDB">CDB</option>
                  <option value="Tesouro Direto">Tesouro Direto</option>
                  <option value="FII">FII</option>
                  <option value="Ações">Ações</option>
                  <option value="Cripto">Cripto</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Valor (R$)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  step="0.01"
                  value={invAmount}
                  onChange={(e) => setInvAmount(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Rentab. % a.a.
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={invRate}
                  onChange={(e) => setInvRate(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9BB5DC] mb-1.5">
                  Data
                </label>
                <input
                  type="date"
                  value={invDate}
                  onChange={(e) => setInvDate(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3 text-sm font-mono-num text-[#EAF1FF]"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#438DFF] text-sm font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF]"
            >
              Registrar Aplicação (+35 XP)
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
