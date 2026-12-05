import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Coins,
  Heart,
  Shield,
  Swords,
  X,
  Zap,
} from 'lucide-react';
import { AttributeKey } from '../../types/apice';

interface AttributeDetailModalProps {
  attribute: AttributeKey | null;
  onClose: () => void;
}

interface AttributeConfig {
  description: string;
  circleClass: string;
  iconColorClass: string;
  buttonClass: string;
  Icon: React.FC<{ className?: string }>;
}

const ATTRIBUTE_CONFIG: Record<AttributeKey, AttributeConfig> = {
  Disciplina: {
    description: 'Diminui o dano que você toma dos inimigos.',
    circleClass: 'bg-blue-500/15 shadow-[0_0_14px_rgba(59,130,246,0.2)]',
    iconColorClass: 'text-blue-400',
    buttonClass: 'bg-blue-600 hover:bg-blue-500',
    Icon: Shield,
  },
  Saúde: {
    description: 'Aumenta sua vida máxima.',
    circleClass: 'bg-emerald-500/15 shadow-[0_0_14px_rgba(16,185,129,0.2)]',
    iconColorClass: 'text-emerald-400',
    buttonClass: 'bg-emerald-600 hover:bg-emerald-500',
    Icon: Heart,
  },
  Força: {
    description: 'Aumenta o dano do seu ataque.',
    circleClass: 'bg-orange-500/15 shadow-[0_0_14px_rgba(249,115,22,0.2)]',
    iconColorClass: 'text-orange-400',
    buttonClass: 'bg-orange-600 hover:bg-orange-500',
    Icon: Swords,
  },
  Conhecimento: {
    description: 'Aumenta sua chance de acertar um ataque crítico, que dá muito mais dano.',
    circleClass: 'bg-purple-500/15 shadow-[0_0_14px_rgba(168,85,247,0.2)]',
    iconColorClass: 'text-purple-400',
    buttonClass: 'bg-purple-600 hover:bg-purple-500',
    Icon: BookOpen,
  },
  Finanças: {
    description: 'Gera ouro para você usar na loja.',
    circleClass: 'bg-amber-500/15 shadow-[0_0_14px_rgba(245,158,11,0.2)]',
    iconColorClass: 'text-amber-300',
    buttonClass: 'bg-amber-600 hover:bg-amber-500',
    Icon: Coins,
  },
  Produtividade: {
    description: 'Aumenta sua chance de atacar primeiro na batalha.',
    circleClass: 'bg-cyan-500/15 shadow-[0_0_14px_rgba(6,182,212,0.2)]',
    iconColorClass: 'text-cyan-400',
    buttonClass: 'bg-cyan-600 hover:bg-cyan-500',
    Icon: Zap,
  },
};

export const AttributeDetailModal: React.FC<AttributeDetailModalProps> = ({
  attribute,
  onClose,
}) => {
  const cfg = attribute ? ATTRIBUTE_CONFIG[attribute] : null;

  return (
    <AnimatePresence>
      {attribute && cfg && (
        <motion.div
          key="attr-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 select-none"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
        >
          <motion.div
            key={attribute}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-[84%] max-w-xs rounded-2xl border border-[#1D3E73]/55 bg-[#0B172B] p-5 shadow-lg text-center"
          >
            {/* Botão X discreto no canto */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="absolute top-3.5 right-3.5 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center space-y-4 pt-1">
              {/* Ícone médio no centro dentro de círculo simples com brilho bem leve */}
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center ${cfg.circleClass}`}
              >
                <cfg.Icon className={`w-6 h-6 ${cfg.iconColorClass}`} />
              </div>

              {/* Título branco, negrito, centralizado, sem linha decorativa */}
              <h4 className="font-display text-lg font-bold text-white uppercase tracking-wide">
                {attribute}
              </h4>

              {/* Descrição simples, sem números */}
              <p className="text-sm font-medium text-white/90 leading-relaxed">
                {cfg.description}
              </p>

              {/* Botão Entendi clean, cor sólida do atributo, sem gradiente ou sombra pesada */}
              <button
                type="button"
                onClick={onClose}
                className={`w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-colors active:scale-[0.98] ${cfg.buttonClass}`}
              >
                Entendi
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
