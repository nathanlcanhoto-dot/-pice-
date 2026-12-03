import React, { useMemo } from 'react';
import { Flame, Trophy, Utensils } from 'lucide-react';
import { ApiceUserData } from '../../types/apice';
import { computeCaloriesBurnedSummary } from '../../utils/rpg';
import {
  getEquippedTitleInfo,
  getTitleBadgeClasses,
} from '../../data/titlesAndSkins';
import { UserAvatarSkin } from './UserAvatarSkin';

interface CaloriesBurnedSectionProps {
  user: ApiceUserData;
}

export interface BurnedComparisonItem {
  emoji: string;
  name: string;
  kcal: number;
}

export const BURNED_COMPARISON_ITEMS: BurnedComparisonItem[] = [
  { emoji: '🍔', name: 'Hambúrguer', kcal: 500 },
  { emoji: '🍕', name: 'Fatia de Pizza', kcal: 300 },
  { emoji: '🥟', name: 'Coxinha', kcal: 350 },
  { emoji: '🍧', name: 'Açaí 500ml', kcal: 600 },
  { emoji: '🥤', name: 'Refrigerante lata', kcal: 150 },
  { emoji: '🍫', name: 'Brigadeiro', kcal: 80 },
  { emoji: '🍟', name: 'Batata Frita porção', kcal: 450 },
  { emoji: '🥟', name: 'Pastel', kcal: 400 },
  { emoji: '🧀', name: 'Pão de Queijo', kcal: 150 },
  { emoji: '🍰', name: 'Bolo de Chocolate fatia', kcal: 350 },
  { emoji: '🍨', name: 'Sorvete bola', kcal: 200 },
  { emoji: '🍺', name: 'Cerveja lata', kcal: 150 },
  { emoji: '🥤', name: 'Milkshake', kcal: 550 },
  { emoji: '🥗', name: 'Marmita Fit', kcal: 450 },
  { emoji: '🍫', name: 'Barra de Chocolate', kcal: 250 },
  { emoji: '🥨', name: 'Salgadinho pacote', kcal: 500 },
  { emoji: '🍝', name: 'Macarrão prato', kcal: 600 },
  { emoji: '🍲', name: 'Feijoada prato', kcal: 800 },
  { emoji: '🫓', name: 'Tapioca', kcal: 300 },
  { emoji: '🍊', name: 'Suco de Laranja copo', kcal: 120 },
];

export function formatBurnedMultiplier(
  totalKcal: number,
  itemKcal: number
): string {
  if (!totalKcal || totalKcal <= 0 || itemKcal <= 0) return '0x';
  const floored = Math.floor((totalKcal / itemKcal) * 10) / 10;
  if (floored <= 0) return '0x';
  if (Number.isInteger(floored)) return `${floored}x`;
  return `${floored.toFixed(1).replace('.', ',')}x`;
}

function fmtKcal(n: number): string {
  return Math.round(n).toLocaleString('pt-BR');
}

export const CaloriesBurnedSection: React.FC<CaloriesBurnedSectionProps> = ({
  user,
}) => {
  const summary = useMemo(() => computeCaloriesBurnedSummary(user), [user]);

  const cards = [
    { label: 'HOJE', value: summary.todayKcal },
    { label: 'ESSA SEMANA', value: summary.weekKcal },
    { label: 'ESSE MÊS', value: summary.monthKcal },
    { label: 'TOTAL', value: summary.totalKcal },
  ];

  return (
    <section
      aria-label="Suas Calorias Queimadas"
      className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5 sm:p-6 space-y-6"
    >
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-[#438DFF]/20 border border-[#438DFF]/40 flex items-center justify-center shrink-0">
          <Flame className="w-5 h-5 text-[#438DFF]" />
        </div>
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#EAF1FF]">
            Suas Calorias Queimadas
          </h2>
          <p className="text-xs text-[#8CA8D4]">
            Soma automática de todos os treinos salvos no seu histórico
          </p>
        </div>
      </div>

      {/* 4 Cards: HOJE, ESSA SEMANA, ESSE MÊS, TOTAL */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-[#1D3E73] bg-[#081426] p-4"
          >
            <div className="text-[11px] font-bold tracking-wider text-[#8CA8D4]">
              {card.label}
            </div>
            <div className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#EAF1FF] font-mono-num">
              {fmtKcal(card.value)}{' '}
              <span className="text-xs font-normal text-[#82B6FF]">kcal</span>
            </div>
          </div>
        ))}
      </div>

      {/* Comparação Principal com Peso (7.700 kcal = 1 kg de gordura) */}
      <div className="rounded-2xl border border-[#438DFF]/45 bg-[#12315B]/55 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm sm:text-base font-extrabold text-[#EAF1FF]">
            Você já queimou{' '}
            <span className="font-mono-num text-[#82B6FF]">
              {fmtKcal(summary.totalKcal)} kcal
            </span>{' '}
            ={' '}
            <span className="font-mono-num text-emerald-400">
              -{summary.kgLostFormatted} kg de gordura
            </span>
          </div>

          {summary.completedKgCycles > 0 && (
            <span className="rounded-xl border border-emerald-400/40 bg-[#081426] px-3 py-1.5 text-xs font-bold font-mono-num text-emerald-400">
              +{summary.completedKgCycles} kg perdido
              {summary.completedKgCycles > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Barra de Progresso: 0 a 7.700 kcal */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono-num text-[#9BB5DC]">
            <span>Ciclo atual (0 a 1 kg)</span>
            <span>{fmtKcal(summary.kcalInCurrentCycle)} / 7.700 kcal</span>
          </div>
          <div className="h-3 w-full rounded-full bg-[#081426] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#438DFF] transition-all duration-300"
              style={{ width: `${summary.cycleProgressPct}%` }}
            />
          </div>
        </div>

        {/* Texto motivacional */}
        <p className="text-xs sm:text-sm font-semibold text-[#82B6FF]">
          {summary.totalKcal < 7700
            ? `Faltam ${fmtKcal(7700 - summary.totalKcal)} kcal para perder 1kg! Bora!`
            : `Você já perdeu ${summary.kgLostFormatted} kg só treinando! 🔥`}
        </p>
      </div>

      {/* Ranking por Modalidade */}
      <div className="rounded-xl border border-[#1D3E73] bg-[#081426] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#438DFF]" />
            <h3 className="font-display text-sm font-bold text-[#EAF1FF]">
              Ranking por Modalidade
            </h3>
          </div>
          {(() => {
            const titleInfo = getEquippedTitleInfo(user);
            const titleCls = getTitleBadgeClasses(titleInfo.color);
            return (
              <div className="flex items-center gap-2">
                <UserAvatarSkin user={user} size="xs" />
                <span className="text-[11px] font-semibold text-[#EAF1FF]">
                  {user.profile.name}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-bold ${titleCls.pill}`}
                >
                  {titleInfo.icon} &ldquo;{titleInfo.name}&rdquo;
                </span>
              </div>
            );
          })()}
        </div>

        {summary.byModality.length === 0 ? (
          <p className="text-xs text-[#8CA8D4] py-2">
            Nenhum treino salvo ainda. Registre um treino acima para ver seu ranking por modalidade.
          </p>
        ) : (
          <div className="divide-y divide-[#1D3E73]/60">
            {summary.byModality.map((item, idx) => (
              <div
                key={item.type}
                className="py-2 flex items-center justify-between gap-2 text-xs"
              >
                <span className="font-semibold text-[#EAF1FF]">
                  <span className="font-mono-num text-[#82B6FF] mr-1.5">
                    #{idx + 1}
                  </span>
                  {item.type}
                </span>
                <span className="font-mono-num text-[#9BB5DC] text-right">
                  {fmtKcal(item.totalKcal)} kcal no total - {item.count}{' '}
                  {item.count === 1 ? 'treino' : 'treinos'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 20 Itens de Comparação: O que você já queimou? */}
      <div className="rounded-xl border border-[#1D3E73] bg-[#081426] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Utensils className="w-4 h-4 text-[#438DFF]" />
            <h3 className="font-display text-sm sm:text-base font-bold text-[#EAF1FF]">
              O que você já queimou?
            </h3>
          </div>
          <span className="text-[11px] font-mono-num text-[#8CA8D4]">
            20 comparações
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {BURNED_COMPARISON_ITEMS.map((item, index) => {
            const mult = formatBurnedMultiplier(summary.totalKcal, item.kcal);
            return (
              <div
                key={`${index}-${item.name}`}
                className="rounded-xl border border-[#1D3E73]/70 bg-[#0D1E38] px-3.5 py-2.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-lg shrink-0" aria-hidden="true">
                    {item.emoji}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-[#EAF1FF] truncate">
                      {item.name}
                    </div>
                    <div className="text-[11px] font-mono-num text-[#8CA8D4]">
                      {item.kcal} kcal
                    </div>
                  </div>
                </div>

                <span className="text-xs font-bold font-mono-num text-[#82B6FF] whitespace-nowrap shrink-0">
                  Você já queimou {mult}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
