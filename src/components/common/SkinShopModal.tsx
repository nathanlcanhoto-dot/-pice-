import React, { useState } from 'react';
import { Check, Lock, Sparkles, X } from 'lucide-react';
import {
  DEFAULT_FREE_SKIN_IDS,
  getEquippedSkins,
  SKIN_AURAS,
  SKIN_AVATAR_THEMES,
  SKIN_FRAMES,
  SkinItem,
} from '../../data/titlesAndSkins';
import { ApiceUserData } from '../../types/apice';
import { UserAvatarSkin } from './UserAvatarSkin';

interface SkinShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: ApiceUserData;
  onBuySkin: (item: SkinItem) => boolean;
  onEquipSkin: (item: SkinItem) => void;
}

export const SkinShopModal: React.FC<SkinShopModalProps> = ({
  isOpen,
  onClose,
  user,
  onBuySkin,
  onEquipSkin,
}) => {
  const [lockNotice, setLockNotice] = useState<string | null>(null);
  const [purchasePopup, setPurchasePopup] = useState<string | null>(null);

  if (!isOpen) return null;

  const coins = user.coins ?? 0;
  const unlockedSet = new Set<string>([
    ...DEFAULT_FREE_SKIN_IDS,
    ...(user.unlockedCosmetics ?? []),
  ]);
  const { frame, aura, avatarTheme } = getEquippedSkins(user);

  const sections: { title: string; subtitle: string; items: SkinItem[] }[] = [
    {
      title: 'Moldura do Perfil',
      subtitle: 'Muda a borda da foto do seu perfil em todo o app',
      items: SKIN_FRAMES,
    },
    {
      title: 'Aura / Efeito',
      subtitle: 'Muda o fundo do card de perfil e o brilho do avatar',
      items: SKIN_AURAS,
    },
    {
      title: 'Tema do Avatar',
      subtitle: 'Muda a cor e emblema do seu boneco no perfil, Boss, Ranking e Calendário',
      items: SKIN_AVATAR_THEMES,
    },
  ];

  const isItemEquipped = (item: SkinItem) => {
    if (item.slot === 'frame') return frame.id === item.id;
    if (item.slot === 'aura') return aura.id === item.id;
    return avatarTheme.id === item.id;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Loja de Skins"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-3xl max-h-[92vh] rounded-3xl border border-[#1D3E73] bg-[#0A182E] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[#1D3E73]/70 bg-[#0D1E38]/90 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <UserAvatarSkin user={user} size="lg" />
            <div>
              <h2 className="font-display text-xl font-bold text-[#EAF1FF] flex items-center gap-2">
                <span>👕 Loja de Skins</span>
              </h2>
              <p className="text-xs text-[#8CA8D4]">
                Equipado agora: <strong className="text-[#EAF1FF]">{frame.name}</strong> ·{' '}
                <strong className="text-[#82B6FF]">{aura.name}</strong> ·{' '}
                <strong className="text-amber-300">{avatarTheme.name}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/50 flex items-center gap-1.5">
              <span className="text-sm">🪙</span>
              <span className="font-mono-num font-bold text-amber-300 text-sm">
                {coins.toLocaleString('pt-BR')} Moedas
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#8CA8D4] hover:text-[#EAF1FF] hover:bg-[#12315B]/50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Popup Banners */}
        {purchasePopup && (
          <div className="mx-5 mt-4 rounded-2xl border border-emerald-400/60 bg-emerald-500/15 px-4 py-3 text-xs sm:text-sm font-bold text-emerald-200 flex items-center justify-between gap-2">
            <span>{purchasePopup}</span>
            <button
              type="button"
              onClick={() => setPurchasePopup(null)}
              className="text-emerald-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {lockNotice && (
          <div className="mx-5 mt-4 rounded-2xl border border-amber-400/60 bg-amber-500/15 px-4 py-3 text-xs sm:text-sm font-bold text-amber-200 flex items-center justify-between gap-2">
            <span>{lockNotice}</span>
            <button
              type="button"
              onClick={() => setLockNotice(null)}
              className="text-amber-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Sections */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {sections.map((section) => (
            <section key={section.title} className="space-y-3">
              <div>
                <h3 className="font-display text-base font-bold text-[#EAF1FF] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#438DFF]" />
                  <span>{section.title}</span>
                </h3>
                <p className="text-xs text-[#8CA8D4]">{section.subtitle}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {section.items.map((item) => {
                  const isOwned = unlockedSet.has(item.id) || item.price === 0;
                  const equipped = isItemEquipped(item);
                  const req = item.checkRequirement(user);
                  const missingCoins = Math.max(0, item.price - coins);
                  const canBuy = !isOwned && req.ok && missingCoins === 0;

                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                        equipped
                          ? 'border-emerald-400/65 bg-[#12315B]/75'
                          : 'border-[#1D3E73] bg-[#0D1E38]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${item.previewClass}`}
                        >
                          {item.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-sm font-bold text-[#EAF1FF] truncate">
                              {item.name}
                            </h4>
                            <span className="font-mono-num text-xs font-extrabold text-amber-300 shrink-0">
                              {item.price === 0 ? 'Grátis' : `🪙 ${item.price}`}
                            </span>
                          </div>
                          <p className="text-xs text-[#8CA8D4] mt-0.5 leading-snug">
                            {item.description}
                          </p>
                          {item.requirementText && (
                            <div className="mt-1 text-[11px] font-semibold text-[#82B6FF]">
                              Requisito: {item.requirementText}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-end pt-1 border-t border-[#1D3E73]/50">
                        {isOwned ? (
                          <button
                            type="button"
                            onClick={() => onEquipSkin(item)}
                            className={`min-h-[36px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                              equipped
                                ? 'bg-emerald-600/30 border border-emerald-400/50 text-emerald-300'
                                : 'bg-[#438DFF] text-white hover:bg-[#5A9CFF]'
                            }`}
                          >
                            {equipped ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                Equipado
                              </>
                            ) : (
                              'Equipar'
                            )}
                          </button>
                        ) : !req.ok ? (
                          <button
                            type="button"
                            onClick={() =>
                              setLockNotice(
                                `${item.name}: ${req.reason || 'Requisito não atingido'}`
                              )
                            }
                            className="min-h-[36px] px-3.5 rounded-xl border border-[#1D3E73] bg-[#081426] text-[#9BB5DC] hover:border-amber-400/50 text-xs font-semibold inline-flex items-center gap-1.5"
                          >
                            <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            <span>{req.reason}</span>
                          </button>
                        ) : canBuy ? (
                          <button
                            type="button"
                            onClick={() => {
                              const bought = onBuySkin(item);
                              if (bought) {
                                setPurchasePopup(
                                  `✅ Você comprou ${item.name}! Equipada agora.`
                                );
                                setLockNotice(null);
                              }
                            }}
                            className="min-h-[36px] px-4 rounded-xl bg-gradient-to-r from-[#438DFF] to-[#2563EB] text-white text-xs font-bold hover:brightness-110 shadow-sm"
                          >
                            Comprar ({item.price} Moedas)
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="min-h-[36px] px-4 rounded-xl border border-[#1D3E73] bg-slate-800/70 text-slate-400 text-xs font-bold cursor-not-allowed"
                          >
                            Faltam {missingCoins} Moedas
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
