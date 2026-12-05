import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import {
  ATLETA_GLOVES,
  AtletaGloveItem,
  SHOP_ITEMS,
  ShopItem,
  getAtletaGloveById,
} from '../../data/shopAndRewards';
import { ApiceUserData, RpgBattleItemId } from '../../types/apice';
import { getClassLevelInfo } from '../../utils/rpg';

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: ApiceUserData;
  onBuyItem: (item: ShopItem) => void;
  onBuyGlove?: (glove: AtletaGloveItem) => void;
  onEquipGlove?: (gloveId: string | null) => void;
  onEquipCosmetic?: (
    kind: 'frame' | 'title' | 'badge' | 'theme' | 'crown',
    value?: string
  ) => void;
  onUsePotion?: (itemId: RpgBattleItemId) => void;
}

type ShopCategoryTab = 'battle' | 'gloves-atleta';

function BoxingGloveIcon({ glove }: { glove: AtletaGloveItem }) {
  const gradId = `glove-grad-${glove.id}`;
  const outline = glove.isGold ? '#78350F' : glove.isMatte ? '#090D12' : '#1E293B';

  return (
    <svg
      viewBox="0 0 40 40"
      className="w-7 h-7 drop-shadow-[0_1px_2px_rgba(15,23,42,0.18)]"
      fill="none"
      aria-hidden="true"
    >
      {glove.isGold && (
        <defs>
          <linearGradient id={gradId} x1="8" y1="6" x2="32" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="45%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
      )}

      {/* Polegar anatômico encaixado */}
      <path
        d="M12.5 14.5H9.2C7.4 14.5 6.2 15.8 6.2 17.6V20.5C6.2 22.3 7.5 23.6 9.4 23.6H13"
        fill={glove.shadeHex}
        stroke={outline}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Corpo principal da luva */}
      <path
        d="M11.5 12.2C11.5 8.5 14.4 6.2 18.6 6.2H24.4C29.1 6.2 32.2 9.2 32.2 13.8V19.6C32.2 23.4 29.4 26 25.4 26H14.6C12.5 26 11.5 24.6 11.5 22.4V12.2Z"
        fill={glove.isGold ? `url(#${gradId})` : glove.colorHex}
        stroke={outline}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Sombra inferior */}
      <path
        d="M13.5 21.8C16.5 23.2 25.5 23.2 29.5 21.2"
        stroke={glove.shadeHex}
        strokeWidth="2.1"
        strokeLinecap="round"
        opacity={glove.isGold ? 0.65 : 0.9}
      />

      {/* Contorno interno de acolchoamento */}
      <path
        d="M16 14.8C19.2 14.2 24.8 14.3 28 15.2"
        stroke={glove.isMatte ? glove.accentHex : glove.shadeHex}
        strokeWidth="1.1"
        strokeDasharray="2 1.6"
        strokeLinecap="round"
      />

      {/* Brilho limpo (fosco na Preta Fatal, metálico na Dourada) */}
      <path
        d="M16.2 9.6C19.2 8.7 23.8 8.9 27.2 10.2"
        stroke={glove.isGold ? '#FEF9C3' : glove.isMatte ? '#6B7280' : '#FFFFFF'}
        strokeWidth={glove.isGold ? '2.2' : '1.8'}
        strokeLinecap="round"
        opacity={glove.isMatte ? 0.3 : glove.isGold ? 0.95 : 0.85}
      />
      {glove.isGold && (
        <circle cx="28.3" cy="11.2" r="1.1" fill="#FEF9C3" opacity="0.95" />
      )}

      {/* Punho / munhequeira */}
      <rect
        x="12.5"
        y="25.8"
        width="15.8"
        height="7.6"
        rx="2.2"
        fill={glove.cuffHex}
        stroke={outline}
        strokeWidth="1.6"
      />

      {/* Detalhe do punho */}
      {glove.isGold ? (
        <>
          <rect x="14.6" y="28.1" width="11.6" height="3" rx="1.2" fill="#FEF08A" />
          <path d="M18.6 29.6L20.4 28.4L22.2 29.6L20.4 30.8Z" fill="#92400E" />
        </>
      ) : (
        <line
          x1="15.5"
          y1="29.6"
          x2="25.3"
          y2="29.6"
          stroke={glove.accentHex}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export const ShopModal: React.FC<ShopModalProps> = ({
  isOpen,
  onClose,
  user,
  onBuyItem,
  onBuyGlove,
  onEquipGlove,
  onUsePotion,
}) => {
  const [activeTab, setActiveTab] = useState<ShopCategoryTab>('battle');

  if (!isOpen) return null;

  const coins = user.coins ?? 0;
  const inv = user.rpgInventory ?? {
    bandagens: 0,
    bebidasEsportivas: 0,
    marmitasFitness: 0,
    segundosFolegos: 0,
  };

  const activeClass = user.profile.characterClass || 'Atleta';
  const isAtleta = activeClass === 'Atleta';
  const atletaLevel = getClassLevelInfo(user.classXp?.Atleta ?? 0).level;
  const ownedGloves = Array.isArray(user.ownedGloves) ? user.ownedGloves : [];
  const equippedGlove = isAtleta ? getAtletaGloveById(user.equippedGloveId) : null;

  const getItemQty = (itemId: string): number => {
    if (itemId === 'bandagem') return inv.bandagens ?? 0;
    if (itemId === 'bebida-esportiva') return inv.bebidasEsportivas ?? 0;
    if (itemId === 'marmita-fitness') return inv.marmitasFitness ?? 0;
    if (itemId === 'segundo-folego') return inv.segundosFolegos ?? 0;
    return 0;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/65 backdrop-blur-[2px] animate-fade-in"
    >
      <div className="relative w-full max-w-xl max-h-[90dvh] rounded-2xl border border-slate-200 bg-slate-50 shadow-2xl flex flex-col overflow-hidden text-slate-900">
        {/* Header limpo e básico */}
        <div className="px-4 py-3 border-b border-slate-200 bg-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-base shrink-0">
              🪙
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-base font-bold text-slate-900 leading-tight">
                Loja ÁPICE
              </h2>
              <p className="text-[11px] text-slate-500 leading-tight">
                Itens de batalha e luvas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 flex items-center gap-1">
              <span className="text-xs">🪙</span>
              <span className="font-mono-num font-bold text-slate-900 text-xs">
                {coins.toLocaleString('pt-BR')}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 rounded-full flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              aria-label="Fechar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Abas separadas sem colorido excessivo */}
        <div className="px-4 py-2 border-b border-slate-200 bg-slate-50 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('battle')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'battle'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
            }`}
          >
            Itens de Batalha
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('gloves-atleta')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'gloves-atleta'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
            }`}
          >
            Luvas - Atleta
          </button>
        </div>

        {/* Lista com scroll completo e padding inferior */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 py-2.5 pb-4 space-y-2">
          {activeTab === 'battle' &&
            SHOP_ITEMS.map((item) => {
              const qty = getItemQty(item.id);
              const canAfford = coins >= item.price;

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-xl shrink-0">
                      {item.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="text-xs font-bold text-slate-900 leading-tight">
                          {item.name}
                        </h3>
                        <span className="text-[10px] font-mono-num font-semibold px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700 leading-none">
                          Você tem: {qty}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-[11px] font-mono-num font-bold text-slate-800 leading-none whitespace-nowrap">
                      🪙 {item.price.toLocaleString('pt-BR')}
                    </span>

                    <div className="flex items-center gap-1">
                      {qty > 0 && onUsePotion && (
                        <button
                          type="button"
                          onClick={() => onUsePotion(item.id as RpgBattleItemId)}
                          className="h-7 px-2 rounded-lg text-[11px] font-semibold bg-white border border-slate-300 text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap"
                        >
                          Usar
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onBuyItem(item)}
                        disabled={!canAfford}
                        className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                          canAfford
                            ? 'bg-slate-900 text-white hover:bg-slate-800'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Comprar
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

          {activeTab === 'gloves-atleta' && (
            <>
              {/* Linha pequena e direta no topo */}
              <div className="px-1 py-0.5 text-[11px] text-slate-600">
                {!isAtleta ? (
                  <span className="font-medium text-slate-700">
                    Exclusivo da classe Atleta
                  </span>
                ) : (
                  <span>
                    Equipada:{' '}
                    <strong className="font-semibold text-slate-900">
                      {equippedGlove ? equippedGlove.name : 'Nenhuma'}
                    </strong>
                  </span>
                )}
              </div>

              {ATLETA_GLOVES.map((glove) => {
                const isOwned = ownedGloves.includes(glove.id);
                const isEquipped = isAtleta && user.equippedGloveId === glove.id;
                const levelMet = atletaLevel >= glove.unlockLevel;
                const canBuy = isAtleta && levelMet && !isOwned && coins >= glove.price;

                return (
                  <div
                    key={glove.id}
                    className={`rounded-xl border bg-white px-3 py-2 flex items-center justify-between gap-2.5 ${
                      isEquipped ? 'border-slate-900' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
                        <BoxingGloveIcon glove={glove} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-[11.5px] sm:text-xs font-bold text-slate-900 leading-tight whitespace-nowrap">
                          {glove.name}
                        </h3>
                        <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                          <span className="font-semibold text-slate-800">
                            Nv. {glove.unlockLevel}
                          </span>
                          {' · '}
                          <span>{glove.description}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {!isOwned && (
                        <span className="text-[11px] font-mono-num font-bold text-slate-800 leading-none whitespace-nowrap">
                          🪙 {glove.price.toLocaleString('pt-BR')}
                        </span>
                      )}

                      {!isAtleta ? (
                        <span className="h-7 px-2.5 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-500 border border-slate-200 flex items-center gap-1 whitespace-nowrap">
                          <Lock className="w-3 h-3" />
                          Atleta
                        </span>
                      ) : !levelMet ? (
                        <span className="h-7 px-2.5 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-500 border border-slate-200 flex items-center gap-1 whitespace-nowrap">
                          <Lock className="w-3 h-3" />
                          Nv. {glove.unlockLevel}
                        </span>
                      ) : isEquipped ? (
                        <button
                          type="button"
                          onClick={() => onEquipGlove?.(null)}
                          className="h-7 px-2.5 rounded-lg text-[11px] font-semibold bg-slate-100 border border-slate-300 text-slate-800 hover:bg-slate-200 transition-colors whitespace-nowrap"
                          title="Clique para desequipar"
                        >
                          Desequipar
                        </button>
                      ) : isOwned ? (
                        <button
                          type="button"
                          onClick={() => onEquipGlove?.(glove.id)}
                          className="h-7 px-2.5 rounded-lg text-[11px] font-semibold bg-slate-800 text-white hover:bg-slate-900 transition-colors whitespace-nowrap"
                        >
                          Equipar
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onBuyGlove?.(glove)}
                          disabled={!canBuy}
                          className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                            canBuy
                              ? 'bg-slate-900 text-white hover:bg-slate-800'
                              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          Comprar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Rodapé enxuto de 1 linha curta */}
        <div className="px-4 py-2 border-t border-slate-200 bg-white text-[11px] text-slate-600 flex items-center justify-between gap-2 shrink-0">
          <span>Ouro ganho em Finanças e missões.</span>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-slate-900 hover:underline shrink-0"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
