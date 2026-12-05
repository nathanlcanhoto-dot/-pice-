import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Shield } from 'lucide-react';
import { ApiceUserData, AttributeKey, CharacterClass } from '../../types/apice';
import {
  ATTRIBUTE_KEYS,
  computeAttributes,
  computeBaseAttributes,
  getClassLevelInfo,
} from '../../utils/rpg';
import { getAtletaGloveById } from '../../data/shopAndRewards';
import { PixelHeroSprite } from './RpgPixelSprites';
import { AttributeDetailModal } from './AttributeDetailModal';

interface AthleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: ApiceUserData;
}

const ATTR_BAR_COLOR: Record<AttributeKey, string> = {
  Disciplina: 'from-[#2563EB] to-[#60A5FA]',
  Saúde: 'from-emerald-600 to-emerald-400',
  Força: 'from-orange-600 to-amber-400',
  Conhecimento: 'from-purple-600 to-violet-400',
  Finanças: 'from-amber-500 to-yellow-300',
  Produtividade: 'from-cyan-600 to-sky-400',
};

export const AthleteModal: React.FC<AthleteModalProps> = ({
  isOpen,
  onClose,
  user,
}) => {
  const [selectedAttribute, setSelectedAttribute] = React.useState<AttributeKey | null>(null);

  if (!isOpen) return null;

  const rawClass = user.profile.characterClass || 'Atleta';
  // A classe nunca tem subnível, algarismo romano ou número
  const cleanClassName = rawClass.replace(/\s+(I|II|III|IV|V|\d+)$/i, '').trim() as CharacterClass;
  const attributes = computeAttributes(user, cleanClassName);
  const baseAttributes = computeBaseAttributes(user, cleanClassName);
  const classXp = user.classXp?.[cleanClassName] ?? 0;
  const classLevelInfo = getClassLevelInfo(classXp);
  const equippedGlove =
    cleanClassName === 'Atleta' ? getAtletaGloveById(user.equippedGloveId) : null;
  const activeGlove =
    equippedGlove && classLevelInfo.level >= equippedGlove.unlockLevel
      ? equippedGlove
      : null;

  return (
    <AnimatePresence>
      <div
        className="fixed top-0 left-0 right-0 bottom-[74px] lg:bottom-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm select-none"
        role="dialog"
        aria-modal="true"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative w-[96%] max-w-lg h-[92%] rounded-2xl border border-[#1D3E73]/50 bg-[#0A1628] shadow-xl flex flex-col overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Botão X discreto no canto */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="absolute top-3.5 right-3.5 z-10 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Conteúdo rolável dentro do modal, com padding inferior de 24px */}
          <div className="flex-1 overflow-y-auto px-5 pt-6 pb-6 flex flex-col justify-between gap-5 overscroll-contain">
            {/* Header do Personagem: Avatar proporcional, apenas ATLETA / Nome / Classe Atleta + Barra da Classe */}
            <div className="flex flex-col items-center text-center space-y-2.5 pt-1">
              <div className="w-20 h-20 rounded-2xl bg-[#081220] border border-[#1D3E73]/45 flex items-center justify-center overflow-hidden">
                <div className="scale-[0.95]">
                  <PixelHeroSprite
                    avatarUrl={user.profile.avatarUrl}
                    userName={user.profile.name}
                    characterClass={cleanClassName}
                    equippedGloveId={user.equippedGloveId}
                    isAttacking={false}
                    facing="right"
                  />
                </div>
              </div>

              <div className="flex flex-col items-center space-y-1">
                <div className="inline-block px-3 py-0.5 rounded-full bg-[#11213B] border border-[#1D3E73]/50 text-[11px] font-bold uppercase tracking-wider text-[#82B6FF]">
                  {cleanClassName.toUpperCase()}
                </div>
                <h2 className="font-display text-xl font-bold text-white leading-tight pt-0.5">
                  {user.profile.name}
                </h2>
                <p className="text-xs font-medium text-slate-300 leading-tight">
                  Classe {cleanClassName}
                </p>
              </div>

              {/* Barra de XP e Nível da Classe selecionada */}
              <div className="w-full max-w-[260px] space-y-1.5 pt-0.5">
                <div className="h-2 w-full rounded-full bg-[#081220] border border-[#1D3E73]/45 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#60A5FA]"
                    style={{ width: `${classLevelInfo.progressPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono-num text-[#8CA8D4]">
                  <span className="font-semibold text-[#82B6FF]">
                    Nível {classLevelInfo.level}
                  </span>
                  <span>
                    {classLevelInfo.isMaxLevel
                      ? 'XP Máximo'
                      : `${classLevelInfo.currentXpInLevel} XP / ${classLevelInfo.xpRequiredForNext} XP`}
                  </span>
                </div>
              </div>
            </div>

            {/* Section: Atributos Pessoais (cards mais altos e confortáveis, sem apertar) */}
            <div className="space-y-3 pt-3 border-t border-[#1D3E73]/35">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#438DFF]" />
                  <h3 className="font-display text-[14px] font-medium text-[#EAF1FF]">
                    Atributos Pessoais
                  </h3>
                </div>
                {activeGlove && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 truncate max-w-[170px]">
                    🥊 {activeGlove.name}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {ATTRIBUTE_KEYS.map((key) => {
                  const val = attributes[key] ?? 0;
                  const baseVal = baseAttributes[key] ?? 0;
                  const bonusDelta = Math.max(0, val - baseVal);
                  const barPct = Math.min(100, Math.round((val / 100) * 100));
                  return (
                    <div
                      key={key}
                      onClick={() => setSelectedAttribute(key)}
                      className="rounded-xl border border-[#1D3E73]/45 bg-[#11213B] py-3 px-3 space-y-2 cursor-pointer hover:border-[#438DFF]/50 transition-all active:scale-[0.98] select-none"
                      title={`Clique para ver o que ${key} faz`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[13px] font-medium text-[#CFE0FA] truncate">
                          {key}
                        </span>
                        <span className="font-mono-num font-bold text-white text-[14px] flex items-center gap-1 shrink-0">
                          {val}
                          {bonusDelta > 0 && (
                            <span className="text-[10px] font-bold text-emerald-300">
                              (+{bonusDelta})
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="h-[4px] w-full rounded-full bg-[#081220] overflow-hidden">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${ATTR_BAR_COLOR[key]}`}
                          style={{ width: `${barPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Botão Fechar clean, centralizado, 100% visível e clicável */}
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={onClose}
                className="px-8 py-2 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-xs font-medium text-white transition-colors active:scale-95"
              >
                Fechar
              </button>
            </div>
          </div>

          {/* Popup do Atributo clean */}
          <AttributeDetailModal
            attribute={selectedAttribute}
            onClose={() => setSelectedAttribute(null)}
          />
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
