import { DietData, DietGoalType, MealType } from '../types/apice';

export interface DietPlanConfig {
  id: DietGoalType;
  title: string;
  subtitle: string;
  caloriesTarget: number;
  proteinTargetG: number;
  defaultTargetDeltaKg: number;
  targetDescription: string;
  suggestedMenu: Record<MealType, string>;
}

export const DIET_PLANS: Record<DietGoalType, DietPlanConfig> = {
  perder_peso: {
    id: 'perder_peso',
    title: 'Perder peso',
    subtitle: 'Déficit calórico inteligente preservando massa magra.',
    caloriesTarget: 1850,
    proteinTargetG: 160,
    defaultTargetDeltaKg: -5,
    targetDescription: 'perder 5kg',
    suggestedMenu: {
      cafe: '3 ovos mexidos + 1 fatia de mamão + café sem açúcar',
      almoco: 'Arroz integral (100g) + peito de frango grelhado (150g) + salada verde',
      lanche: 'Iogurte natural desnatado + 1 maçã + chia',
      jantar: 'Batata doce (120g) + carne magra (150g) + legumes no vapor',
    },
  },
  ganhar_massa: {
    id: 'ganhar_massa',
    title: 'Ganhar massa',
    subtitle: 'Superávit calórico limpo e alta ingestão proteica.',
    caloriesTarget: 2800,
    proteinTargetG: 180,
    defaultTargetDeltaKg: 5,
    targetDescription: 'ganhar 5kg',
    suggestedMenu: {
      cafe: '4 ovos + tapioca com queijo + banana com aveia',
      almoco: 'Arroz (200g) + feijão + frango ou carne (200g) + salada com azeite',
      lanche: 'Vitamina proteica (leite/whey + banana + pasta de amendoim) + pão integral',
      jantar: 'Batata doce (220g) + carne ou salmão (200g) + legumes',
    },
  },
  manter_definir: {
    id: 'manter_definir',
    title: 'Manter / Definir',
    subtitle: 'Recomposição corporal, energia estável e definição.',
    caloriesTarget: 2200,
    proteinTargetG: 150,
    defaultTargetDeltaKg: -2,
    targetDescription: 'definir e manter o peso ideal',
    suggestedMenu: {
      cafe: 'Ovos (3 un.) + tapioca + café preto',
      almoco: 'Arroz (140g) + frango grelhado (160g) + salada variada',
      lanche: 'Iogurte proteico + fruta + castanhas',
      jantar: 'Batata doce (150g) + carne magra (160g) + vegetais',
    },
  },
};

export interface MealSlotMeta {
  id: MealType;
  label: string;
  timeHint: string;
  emoji: string;
}

export const MEAL_SLOTS: MealSlotMeta[] = [
  { id: 'cafe', label: 'Café da manhã', timeHint: '07:00 – 09:30', emoji: '🍳' },
  { id: 'almoco', label: 'Almoço', timeHint: '12:00 – 14:00', emoji: '🍽️' },
  { id: 'lanche', label: 'Lanche', timeHint: '16:00 – 17:30', emoji: '🍎' },
  { id: 'jantar', label: 'Jantar', timeHint: '19:30 – 21:30', emoji: '🥗' },
];

export interface DietAchievementDef {
  id: 'loss_2kg' | 'loss_5kg' | 'gain_3kg' | 'meals_30d';
  title: string;
  description: string;
  rewardLabel: string;
  coinsBonus: number;
  unlockTitleId?: string;
}

export const DIET_ACHIEVEMENTS: DietAchievementDef[] = [
  {
    id: 'loss_2kg',
    title: 'Perdeu 2kg',
    description: 'Reduza 2kg em relação ao seu peso inicial registrado.',
    rewardLabel: '+500 moedas',
    coinsBonus: 500,
  },
  {
    id: 'loss_5kg',
    title: 'Perdeu 5kg',
    description: 'Reduza 5kg em relação ao seu peso inicial registrado.',
    rewardLabel: '+1.000 moedas + Título "Focado"',
    coinsBonus: 1000,
    unlockTitleId: 'title-focado',
  },
  {
    id: 'gain_3kg',
    title: 'Ganhou 3kg de massa',
    description: 'Ganhe 3kg em relação ao seu peso inicial registrado.',
    rewardLabel: '+1.000 moedas',
    coinsBonus: 1000,
  },
  {
    id: 'meals_30d',
    title: '30 dias registrando refeição',
    description: 'Registre pelo menos 1 refeição em 30 dias diferentes.',
    rewardLabel: '+500 moedas',
    coinsBonus: 500,
  },
];

export function createDefaultDietData(): DietData {
  return {
    goal: null,
    waterGoalMl: 3000,
    waterLog: {},
    meals: [],
    weightLogs: [],
    noSugarDates: [],
    claimedDietRewards: [],
  };
}
