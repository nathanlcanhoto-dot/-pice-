import React, { useState } from 'react';
import {
  Check,
  Info,
  X,
} from 'lucide-react';
import {
  LEVEL_MILESTONE_REWARDS,
  SHOP_ITEMS,
  ShopItem,
} from '../../data/shopAndRewards';
import { getLevelInfo } from '../../utils/rpg';
import { ApiceUserData } from '../../types/apice';

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: ApiceUserData;
  onBuyItem: (item: ShopItem) => void;
  onEquipCosmetic: (
    kind: 'frame' | 'title' | 'badge' | 'theme' | 'crown',
    value?: string
  ) => void;
  onUsePotion?: (potionId: 'potion-hp' | 'potion-atk' | 'potion-revive') => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  isOpen,
  onClose,
  user,
  onBuyItem,
  onEquipCosmetic,
  onUsePotion,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'potions' | 'cosmetics' | 'specials'>('all');

  if (!isOpen) return null;

  const coins = user.coins ?? 0;
  const unlocked = user.unlockedCosmetics ?? [];
  const equipped = user.equippedCosmetics ?? {};
  const levelInfo = getLevelInfo(user.totalXp);

  // Merge shop items + unlocked sublevel milestone cosmetics not in SHOP_ITEMS
  const shopIds = new Set(SHOP_ITEMS.map((i) => i.id));
  const unlockedMilestoneItems: (ShopItem & { isMilestoneUnlock?: boolean; unlockLevel?: number })[] = Object.values(
    LEVEL_MILESTONE_REWARDS
  )
    .filter(
      (m) =>
        m.cosmeticId &&
        m.cosmeticKind &&
        m.cosmeticValue &&
        !shopIds.has(m.cosmeticId) &&
        (unlocked.includes(m.cosmeticId) || levelInfo.level >= m.level)
    )
    .map((m) => ({
      id: m.cosmeticId!,
      name: m.title,
      category: m.cosmeticKind!,
      price: 0,
      description: `Desbloqueado no NV. ${m.level} (${m.description})`,
      icon: m.icon,
      value: m.cosmeticValue,
      isMilestoneUnlock: true,
      unlockLevel: m.level,
    }));

  const allDisplayItems: (ShopItem & { isMilestoneUnlock?: boolean; unlockLevel?: number })[] = [
    ...SHOP_ITEMS,
    ...unlockedMilestoneItems,
  ];

  const filteredItems = allDisplayItems.filter((item) => {
    if (selectedFilter === 'potions') {
      return item.category === 'potion';
    }
    if (selectedFilter === 'cosmetics') {
      return item.category === 'frame' || item.category === 'title' || item.category === 'badge';
    }
    if (selectedFilter === 'specials') {
      return item.category === 'theme' || item.category === 'crown';
    }
    return true;
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] rounded-3xl border border-[#1D3E73] bg-[#0A182E] shadow-2xl flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="p-5 sm:p-6 border-b border-[#1D3E73]/70 bg-[#0D1E38]/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-xl">
              🪙
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#EAF1FF] flex items-center gap-2">
                Loja ÁPICE
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#12315B] text-[#82B6FF]">
                  Recompensas
                </span>
              </h2>
              <p className="text-xs text-[#8CA8D4]">
                Troque suas moedas por vantagens e personalizações
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/50 flex items-center gap-1.5 shadow-sm">
              <span className="text-sm">🪙</span>
              <span className="font-mono-num font-bold text-amber-300 text-sm">
                {coins.toLocaleString('pt-BR')} moedas
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#8CA8D4] hover:text-[#EAF1FF] hover:bg-[#12315B]/50 transition-colors"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="px-5 pt-3 pb-2 border-b border-[#1D3E73]/50 bg-[#081426] flex items-center gap-2 overflow-x-auto text-xs scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedFilter('all')}
            className={`px-3 py-1.5 rounded-xl font-medium transition-colors whitespace-nowrap ${
              selectedFilter === 'all'
                ? 'bg-[#438DFF] text-[#EAF1FF]'
                : 'text-[#8CA8D4] hover:bg-[#12315B]/50 hover:text-[#EAF1FF]'
            }`}
          >
            Todos os Itens
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter('potions')}
            className={`px-3 py-1.5 rounded-xl font-medium transition-colors whitespace-nowrap ${
              selectedFilter === 'potions'
                ? 'bg-[#438DFF] text-[#EAF1FF]'
                : 'text-[#8CA8D4] hover:bg-[#12315B]/50 hover:text-[#EAF1FF]'
            }`}
          >
            🧪 Poções RPG
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter('cosmetics')}
            className={`px-3 py-1.5 rounded-xl font-medium transition-colors whitespace-nowrap ${
              selectedFilter === 'cosmetics'
                ? 'bg-[#438DFF] text-[#EAF1FF]'
                : 'text-[#8CA8D4] hover:bg-[#12315B]/50 hover:text-[#EAF1FF]'
            }`}
          >
            ✨ Molduras, Títulos & Selos
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter('specials')}
            className={`px-3 py-1.5 rounded-xl font-medium transition-colors whitespace-nowrap ${
              selectedFilter === 'specials'
                ? 'bg-[#438DFF] text-[#EAF1FF]'
                : 'text-[#8CA8D4] hover:bg-[#12315B]/50 hover:text-[#EAF1FF]'
            }`}
          >
            👑 Especiais & Coroa
          </button>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
          {filteredItems.map((item) => {
            const isPotion = item.category === 'potion';
            const inv = user.rpgInventory ?? { hpPotions: 0, atkPotions: 0, revives: 0 };
            const potionQty =
              item.id === 'potion-hp'
                ? inv.hpPotions
                : item.id === 'potion-atk'
                ? inv.atkPotions
                : item.id === 'potion-revive'
                ? inv.revives
                : 0;

            const isOwned =
              !isPotion &&
              (Boolean(item.isMilestoneUnlock) ||
                unlocked.includes(item.id) ||
                (item.category === 'crown' && levelInfo.level >= 200) ||
                (item.category === 'theme' && levelInfo.level >= 150) ||
                (item.id === 'title-lenda' && levelInfo.level >= 250));
            const canAfford = coins >= item.price;

            // Check if cosmetic is equipped
            let isEquipped = false;
            if (item.category === 'frame' && equipped.frame === item.value) isEquipped = true;
            if (item.category === 'title' && equipped.title === item.value) isEquipped = true;
            if (item.category === 'badge' && equipped.badge === item.value) isEquipped = true;
            if (item.category === 'theme' && equipped.theme === item.value) isEquipped = true;
            if (item.category === 'crown' && Boolean(equipped.hasCrown)) isEquipped = true;

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#438DFF]/40 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-[#081426] border border-[#1D3E73] flex items-center justify-center text-2xl shrink-0">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-[#EAF1FF]">
                        {item.name}
                      </h3>
                      {isPotion && (
                        <span className="text-[11px] font-mono-num font-bold px-2 py-0.5 rounded-full bg-[#12315B] border border-[#1D3E73] text-[#82B6FF]">
                          Você tem: {potionQty}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#8CA8D4] mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#1D3E73]/50">
                  <div className="text-right sm:text-right">
                    {item.isMilestoneUnlock ? (
                      <div className="text-xs font-semibold text-emerald-300">
                        NV. {item.unlockLevel}
                      </div>
                    ) : (
                      <div className="text-xs font-mono-num font-bold text-amber-300">
                        🪙 {item.price.toLocaleString('pt-BR')}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  {isPotion ? (
                    <div className="flex items-center gap-2">
                      {potionQty > 0 && onUsePotion && (
                        <button
                          type="button"
                          onClick={() =>
                            onUsePotion(item.id as 'potion-hp' | 'potion-atk' | 'potion-revive')
                          }
                          className="min-h-[38px] px-3 rounded-xl text-xs font-bold bg-emerald-600/30 border border-emerald-400/50 text-emerald-300 hover:bg-emerald-600/45 transition-all whitespace-nowrap"
                        >
                          Usar
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onBuyItem(item)}
                        disabled={!canAfford}
                        className={`min-h-[38px] px-4 rounded-xl text-xs font-bold transition-all whitespace-nowrap shadow-sm ${
                          canAfford
                            ? 'bg-gradient-to-r from-[#438DFF] to-[#2563EB] text-[#EAF1FF] hover:brightness-110'
                            : 'bg-[#12315B]/50 text-[#6E8AB5] cursor-not-allowed border border-[#1D3E73]'
                        }`}
                      >
                        Comprar
                      </button>
                    </div>
                  ) : isOwned ? (
                    <button
                      type="button"
                      onClick={() => {
                        const nextVal = isEquipped ? undefined : item.value;
                        onEquipCosmetic(item.category as any, nextVal);
                      }}
                      className={`min-h-[38px] px-4 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                        isEquipped
                          ? 'bg-emerald-600/30 border border-emerald-400/40 text-emerald-300'
                          : 'bg-[#12315B] border border-[#1D3E73] text-[#82B6FF] hover:border-[#438DFF]'
                      }`}
                    >
                      {isEquipped ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Equipado
                        </>
                      ) : (
                        'Equipar'
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onBuyItem(item)}
                      disabled={!canAfford}
                      className={`min-h-[38px] px-4 rounded-xl text-xs font-bold transition-all whitespace-nowrap shadow-sm ${
                        canAfford
                          ? 'bg-gradient-to-r from-[#438DFF] to-[#2563EB] text-[#EAF1FF] hover:brightness-110'
                          : 'bg-[#12315B]/50 text-[#6E8AB5] cursor-not-allowed border border-[#1D3E73]'
                      }`}
                    >
                      Comprar
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Rules Strip */}
        <div className="p-4 border-t border-[#1D3E73]/70 bg-[#081426] text-[11px] text-[#8CA8D4] flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Info className="w-4 h-4 text-[#438DFF] shrink-0" />
            <span>
              Ganhe moedas: <strong>+50</strong> por nível · <strong>+100</strong> por completar o dia · <strong>+300</strong> a cada 7 dias de streak
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-[#82B6FF] hover:text-[#EAF1FF]"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
