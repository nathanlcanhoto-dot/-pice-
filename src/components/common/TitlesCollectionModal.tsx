import React from 'react';
import { Check, Crown, Lock, X } from 'lucide-react';
import {
  getEquippedTitleInfo,
  getTitleBadgeClasses,
  getUserUnlockedTitleIds,
  TITLE_CATALOG,
} from '../../data/titlesAndSkins';
import { ApiceUserData } from '../../types/apice';

interface TitlesCollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: ApiceUserData;
  onEquipTitle: (titleId: string) => void;
}

export const TitlesCollectionModal: React.FC<TitlesCollectionModalProps> = ({
  isOpen,
  onClose,
  user,
  onEquipTitle,
}) => {
  if (!isOpen) return null;

  const unlockedIds = new Set(getUserUnlockedTitleIds(user));
  const equipped = getEquippedTitleInfo(user);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Coleção de Títulos"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] rounded-3xl border border-[#1D3E73] bg-[#0A182E] shadow-2xl flex flex-col overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[#1D3E73]/70 bg-[#0D1E38]/90 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center">
              <Crown className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#EAF1FF]">
                Coleção de Títulos
              </h2>
              <p className="text-xs text-[#8CA8D4]">
                {unlockedIds.size}/{TITLE_CATALOG.length} desbloqueados · Use 1 título por vez no seu perfil e ranking
              </p>
            </div>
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

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-2.5">
          {TITLE_CATALOG.map((title) => {
            const isUnlocked = unlockedIds.has(title.id);
            const isEquipped = equipped.id === title.id;
            const styles = getTitleBadgeClasses(title.color);

            return (
              <div
                key={title.id}
                className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                  isEquipped
                    ? 'border-amber-400/70 bg-[#12315B]/80'
                    : isUnlocked
                    ? 'border-[#1D3E73] bg-[#0D1E38] hover:border-[#438DFF]/50'
                    : 'border-[#1D3E73]/55 bg-[#081426]/70 opacity-75'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center text-lg shrink-0 ${
                      isUnlocked
                        ? 'border-[#438DFF]/40 bg-[#081426]'
                        : 'border-[#1D3E73]/60 bg-[#081426]/60'
                    }`}
                  >
                    {isUnlocked ? title.icon : <Lock className="w-4 h-4 text-[#6E8AB5]" />}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-xs font-extrabold ${styles.pill}`}
                      >
                        <span>{title.icon}</span>
                        <span>&ldquo;{title.name}&rdquo;</span>
                      </span>
                      {title.id === 'cacador-supremo' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/40 text-emerald-300">
                          🛡️ -50% dano do Boss
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#9BB5DC] mt-1">
                      {isUnlocked ? 'Desbloqueado' : 'Como desbloquear'}:{' '}
                      <strong className="text-[#D3E2FA]">{title.requirementLabel}</strong>
                    </p>
                  </div>
                </div>

                <div className="shrink-0 flex justify-end">
                  {isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => onEquipTitle(title.id)}
                      className={`min-h-[38px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                        isEquipped
                          ? 'bg-emerald-600/30 border border-emerald-400/50 text-emerald-300'
                          : 'bg-[#438DFF] text-white hover:bg-[#5A9CFF]'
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
                    <span className="min-h-[38px] px-3.5 rounded-xl border border-[#1D3E73] bg-[#081426] text-[#6E8AB5] text-xs font-semibold inline-flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5" />
                      Bloqueado
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
