import {
  ApiceUserData,
  AttributeKey,
  Challenge,
  CharacterClass,
  TaskItem,
} from '../types/apice';
import { getRelativeDateISO, getTodayISO } from '../utils/rpg';
import { CONQUISTAS_POR_CLASSE, inferConquistaCategory } from './achievements';
import { createDefaultDietData } from './dietPlans';

export const HERO_MOUNTAIN_IMAGE =
  '/src/assets/images/hero_mountain_apice_1796138720311.jpg';
export const DEFAULT_AVATAR_IMAGE =
  '/src/assets/images/avatar_athlete_user_1796138722513.jpg';
export const GOAL_PRESET_IMAGES = [
  {
    label: 'Cume Alpino / Viagem',
    url: '/src/assets/images/goal_travel_summit_1796138721919.jpg',
  },
  {
    label: 'Veículo / Mobilidade',
    url: '/src/assets/images/goal_vehicle_blue_1796138722323.jpg',
  },
  {
    label: 'Reserva / Montanha ÁPICE',
    url: '/src/assets/images/hero_mountain_apice_1796138720311.jpg',
  },
];

export const DEFAULT_CATEGORIES = [
  'Alimentação',
  'Transporte',
  'Moradia',
  'Saúde',
  'Treinamento',
  'Educação',
  'Lazer',
  'Trabalho',
  'Outros',
];

export interface MissaoClasseItem {
  id: number;
  titulo: string;
  xp: number;
  conquistaId: number;
}

export const ACTIVE_CLASSES: CharacterClass[] = [
  'Atleta',
  'Empreendedor',
  'Estudioso',
  'Disciplinado',
];

export type ClasseKey =
  | 'atleta'
  | 'empreendedor'
  | 'estudioso'
  | 'disciplinado';

export const MISSOES_POR_CLASSE: Record<ClasseKey, MissaoClasseItem[]> = {
  atleta: [
    { id: 1, titulo: "Treinar hoje", xp: 70, conquistaId: 1 },
    { id: 2, titulo: "Caminhar 30 min", xp: 40, conquistaId: 2 },
    { id: 3, titulo: "Beber 3L de água", xp: 50, conquistaId: 3 },
    { id: 4, titulo: "Comer proteína hoje", xp: 40, conquistaId: 4 },
    { id: 5, titulo: "Dormir 7h", xp: 50, conquistaId: 5 },
    { id: 6, titulo: "Ficar sem refrigerante hoje", xp: 50, conquistaId: 6 },
    { id: 7, titulo: "Ficar sem pedir iFood hoje", xp: 60, conquistaId: 7 },
    { id: 8, titulo: "Comer fruta hoje", xp: 30, conquistaId: 8 },
    { id: 9, titulo: "Fazer 50 flexões", xp: 60, conquistaId: 9 },
    { id: 10, titulo: "Alongar 5 min", xp: 30, conquistaId: 10 },
    { id: 11, titulo: "Ficar sem doce pós-janta", xp: 50, conquistaId: 11 },
    { id: 12, titulo: "Comer marmita fit", xp: 40, conquistaId: 12 },
    { id: 13, titulo: "Pesar-se hoje", xp: 20, conquistaId: 13 },
    { id: 14, titulo: "Beber água antes das refeições", xp: 30, conquistaId: 14 },
    { id: 15, titulo: "Ficar sem celular à tarde", xp: 40, conquistaId: 15 },
    { id: 16, titulo: "Fazer 50 agachamentos", xp: 60, conquistaId: 16 },
    { id: 17, titulo: "Correr / Cardio 20 min", xp: 60, conquistaId: 17 },
    { id: 18, titulo: "Correr 5km hoje", xp: 100, conquistaId: 18 },
    { id: 19, titulo: "Correr 10km hoje", xp: 150, conquistaId: 19 },
    { id: 20, titulo: "Treinar abdômen", xp: 40, conquistaId: 20 },
    { id: 21, titulo: "Treinar costas", xp: 40, conquistaId: 21 },
    { id: 22, titulo: "Treinar perna", xp: 50, conquistaId: 22 },
    { id: 23, titulo: "Treinar peito", xp: 40, conquistaId: 23 },
    { id: 24, titulo: "Treinar braço", xp: 40, conquistaId: 24 },
    { id: 25, titulo: "Fazer cardio", xp: 50, conquistaId: 25 },
    { id: 26, titulo: "Ficar sem açúcar hoje", xp: 60, conquistaId: 26 },
    { id: 27, titulo: "Ficar sem fritura hoje", xp: 50, conquistaId: 27 },
    { id: 28, titulo: "Ficar sem álcool hoje", xp: 60, conquistaId: 28 },
    { id: 29, titulo: "Tomar café da manhã fit", xp: 40, conquistaId: 29 },
    { id: 30, titulo: "Comer pré-treino", xp: 30, conquistaId: 30 },
    { id: 31, titulo: "Comer pós-treino", xp: 30, conquistaId: 31 },
    { id: 32, titulo: "Manter dieta pra perder peso", xp: 80, conquistaId: 32 },
    { id: 33, titulo: "Manter dieta pra ganhar massa", xp: 80, conquistaId: 33 },
    { id: 34, titulo: "Alongar 10 min", xp: 40, conquistaId: 34 },
    { id: 35, titulo: "Fazer mobilidade 5 min", xp: 40, conquistaId: 35 },
    { id: 36, titulo: "Treinar em casa", xp: 50, conquistaId: 36 },
    { id: 37, titulo: "Treinar mesmo sem vontade", xp: 70, conquistaId: 37 },
    { id: 38, titulo: "Treinar com alguém", xp: 50, conquistaId: 38 },
    { id: 39, titulo: "Completar 1 treino extra", xp: 80, conquistaId: 40 },
    { id: 40, titulo: "Completar rotina de hoje", xp: 300, conquistaId: 39 },
  ],
  empreendedor: [
    { id: 1, titulo: "Acordar 6h", xp: 50, conquistaId: 1 },
    { id: 2, titulo: "Anotar gastos do dia", xp: 50, conquistaId: 2 },
    { id: 3, titulo: "Guardar R$ 50 hoje", xp: 60, conquistaId: 3 },
    { id: 4, titulo: "Ficar sem gastar com besteira", xp: 60, conquistaId: 4 },
    { id: 5, titulo: "Ler 10 págs de negócio", xp: 50, conquistaId: 5 },
    { id: 6, titulo: "Focar 1h sem celular", xp: 60, conquistaId: 6 },
    { id: 7, titulo: "Postar 1 conteúdo", xp: 60, conquistaId: 7 },
    { id: 8, titulo: "Falar com 1 cliente", xp: 70, conquistaId: 8 },
    { id: 9, titulo: "Planejar o dia", xp: 40, conquistaId: 9 },
    { id: 10, titulo: "Organizar agenda", xp: 30, conquistaId: 10 },
    { id: 11, titulo: "Treinar 30 min", xp: 50, conquistaId: 11 },
    { id: 12, titulo: "Beber 2L de água", xp: 40, conquistaId: 12 },
    { id: 13, titulo: "Assistir 1 vídeo de aprendizado", xp: 40, conquistaId: 13 },
    { id: 14, titulo: "Anotar 1 ideia de negócio", xp: 40, conquistaId: 14 },
    { id: 15, titulo: "Revisar fluxo de caixa", xp: 50, conquistaId: 15 },
    { id: 16, titulo: "Fazer 1 venda / oferta", xp: 100, conquistaId: 16 },
    { id: 17, titulo: "Lucrar R$ 100 hoje", xp: 80, conquistaId: 17 },
    { id: 18, titulo: "Conhecer 1 pessoa nova", xp: 50, conquistaId: 18 },
    { id: 19, titulo: "Apresentar sua ideia pra alguém", xp: 60, conquistaId: 19 },
    { id: 20, titulo: "Fazer a tarefa mais chata primeiro", xp: 60, conquistaId: 20 },
    { id: 21, titulo: "Zerar e-mail / mensagens", xp: 40, conquistaId: 21 },
    { id: 22, titulo: "Fazer 1 reunião", xp: 40, conquistaId: 22 },
    { id: 23, titulo: "Pedir 1 feedback", xp: 50, conquistaId: 23 },
    { id: 24, titulo: "Fechar / buscar 1 parceria", xp: 100, conquistaId: 24 },
    { id: 25, titulo: "Investir R$ 50 hoje", xp: 80, conquistaId: 25 },
    { id: 26, titulo: "Guardar R$ 50 pra emergência", xp: 80, conquistaId: 26 },
    { id: 27, titulo: "Pagar 1 dívida / conta", xp: 100, conquistaId: 27 },
    { id: 28, titulo: "Postar sobre seu trabalho", xp: 60, conquistaId: 28 },
    { id: 29, titulo: "Divulgar seu trabalho hoje", xp: 60, conquistaId: 29 },
    { id: 30, titulo: "Postar 1 vídeo / conteúdo viral", xp: 80, conquistaId: 30 },
    { id: 31, titulo: "Ficar sem gastar com besteira", xp: 60, conquistaId: 31 },
    { id: 32, titulo: "Pesquisar 1 concorrente", xp: 50, conquistaId: 32 },
    { id: 33, titulo: "Trabalhar 1h no seu protótipo / produto", xp: 80, conquistaId: 33 },
    { id: 34, titulo: "Trabalhar 1h no seu lançamento", xp: 80, conquistaId: 34 },
    { id: 35, titulo: "Atender bem 1 cliente / fidelizar", xp: 60, conquistaId: 35 },
    { id: 36, titulo: "Ficar sem rede social no trabalho", xp: 60, conquistaId: 36 },
    { id: 37, titulo: "Fazer tarefa importante antes das 10h", xp: 50, conquistaId: 37 },
    { id: 38, titulo: "Negociar 1 preço / venda", xp: 60, conquistaId: 38 },
    { id: 39, titulo: "Completar 1 tarefa extra de negócio", xp: 80, conquistaId: 40 },
    { id: 40, titulo: "Completar rotina de hoje", xp: 300, conquistaId: 39 },
  ],
  estudioso: [
    { id: 1, titulo: "Estudar 1h com foco", xp: 60, conquistaId: 1 },
    { id: 2, titulo: "Ler 15 páginas", xp: 50, conquistaId: 2 },
    { id: 3, titulo: "Fazer lição de hoje", xp: 50, conquistaId: 3 },
    { id: 4, titulo: "Revisar o que estudou", xp: 40, conquistaId: 4 },
    { id: 5, titulo: "Estudar sem celular", xp: 60, conquistaId: 5 },
    { id: 6, titulo: "Anotar o que aprendeu", xp: 40, conquistaId: 6 },
    { id: 7, titulo: "Acordar no horário", xp: 40, conquistaId: 7 },
    { id: 8, titulo: "Organizar mesa / caderno", xp: 30, conquistaId: 8 },
    { id: 9, titulo: "Assistir 1 aula até o fim", xp: 50, conquistaId: 9 },
    { id: 10, titulo: "Fazer resumo", xp: 40, conquistaId: 10 },
    { id: 11, titulo: "Beber 2L de água", xp: 40, conquistaId: 11 },
    { id: 12, titulo: "Dormir cedo", xp: 40, conquistaId: 12 },
    { id: 13, titulo: "Sem rede social até terminar de estudar", xp: 50, conquistaId: 13 },
    { id: 14, titulo: "Tirar 1 dúvida", xp: 40, conquistaId: 14 },
    { id: 15, titulo: "Ler 1 notícia / artigo", xp: 30, conquistaId: 15 },
    { id: 16, titulo: "Fazer 10 flashcards", xp: 50, conquistaId: 16 },
    { id: 17, titulo: "Fazer 1 simulado / 20 exercícios", xp: 60, conquistaId: 17 },
    { id: 18, titulo: "Estudar pra tirar 10 / Gabaritar", xp: 80, conquistaId: 18 },
    { id: 19, titulo: "Estudar pra passar na prova", xp: 80, conquistaId: 19 },
    { id: 20, titulo: "Estudar 1h no seu curso", xp: 80, conquistaId: 20 },
    { id: 21, titulo: "Estudar idioma 15 min", xp: 50, conquistaId: 21 },
    { id: 22, titulo: "Fazer 20 exercícios de matemática", xp: 50, conquistaId: 22 },
    { id: 23, titulo: "Escrever 1 redação / texto", xp: 60, conquistaId: 23 },
    { id: 24, titulo: "Fazer 1 mapa mental", xp: 40, conquistaId: 24 },
    { id: 25, titulo: "Estudar na biblioteca / lugar calmo", xp: 40, conquistaId: 25 },
    { id: 26, titulo: "Estudar em grupo", xp: 50, conquistaId: 26 },
    { id: 27, titulo: "Ensinar o que aprendeu pra alguém", xp: 60, conquistaId: 27 },
    { id: 28, titulo: "Chegar sem atraso", xp: 40, conquistaId: 28 },
    { id: 29, titulo: "Fazer 2 pomodoros de 25 min", xp: 50, conquistaId: 29 },
    { id: 30, titulo: "Estudar 2h seguidas", xp: 60, conquistaId: 30 },
    { id: 31, titulo: "Aprender 10 palavras novas", xp: 50, conquistaId: 31 },
    { id: 32, titulo: "Assistir 1 documentário", xp: 40, conquistaId: 32 },
    { id: 33, titulo: "Ouvir 1 podcast educativo", xp: 40, conquistaId: 33 },
    { id: 34, titulo: "Entregar 1 trabalho hoje", xp: 60, conquistaId: 34 },
    { id: 35, titulo: "Fazer tudo sem copiar / colar", xp: 50, conquistaId: 35 },
    { id: 36, titulo: "Ler 1 livro / terminar capítulo", xp: 60, conquistaId: 36 },
    { id: 37, titulo: "Estudar pra concurso 30 min", xp: 60, conquistaId: 37 },
    { id: 38, titulo: "Estudar pra vestibular 30 min", xp: 60, conquistaId: 38 },
    { id: 39, titulo: "Fazer 1 tarefa extra de estudo", xp: 80, conquistaId: 40 },
    { id: 40, titulo: "Completar rotina de hoje", xp: 300, conquistaId: 39 },
  ],
  disciplinado: [
    { id: 1, titulo: "Acordar sem soneca", xp: 60, conquistaId: 1 },
    { id: 2, titulo: "Arrumar a cama", xp: 30, conquistaId: 2 },
    { id: 3, titulo: "Cumprir tudo de hoje", xp: 70, conquistaId: 3 },
    { id: 4, titulo: "Treinar 30 min", xp: 60, conquistaId: 4 },
    { id: 5, titulo: "Ficar sem doce / refri hoje", xp: 50, conquistaId: 5 },
    { id: 6, titulo: "Beber 2L de água", xp: 40, conquistaId: 6 },
    { id: 7, titulo: "Comer em casa", xp: 40, conquistaId: 7 },
    { id: 8, titulo: "Guardar R$ 30 hoje", xp: 50, conquistaId: 8 },
    { id: 9, titulo: "Fazer tarefa mais chata primeiro", xp: 60, conquistaId: 9 },
    { id: 10, titulo: "Sem celular depois das 23h", xp: 60, conquistaId: 10 },
    { id: 11, titulo: "Planejar o dia", xp: 40, conquistaId: 11 },
    { id: 12, titulo: "Ler 10 páginas", xp: 40, conquistaId: 12 },
    { id: 13, titulo: "Organizar quarto", xp: 30, conquistaId: 13 },
    { id: 14, titulo: "Não deixar louça / roupa acumular", xp: 40, conquistaId: 14 },
    { id: 15, titulo: "Dormir no horário", xp: 50, conquistaId: 15 },
    { id: 16, titulo: "Ficar sem reclamar hoje", xp: 40, conquistaId: 16 },
    { id: 17, titulo: "Ficar sem atrasar hoje", xp: 50, conquistaId: 17 },
    { id: 18, titulo: "Treinar mesmo sem vontade", xp: 70, conquistaId: 18 },
    { id: 19, titulo: "Fazer 100% da rotina", xp: 70, conquistaId: 19 },
    { id: 20, titulo: "Sem rede social de manhã", xp: 50, conquistaId: 20 },
    { id: 21, titulo: "Tomar banho frio", xp: 60, conquistaId: 21 },
    { id: 22, titulo: "Ficar sem doce hoje", xp: 60, conquistaId: 22 },
    { id: 23, titulo: "Ficar sem rede social hoje", xp: 80, conquistaId: 23 },
    { id: 24, titulo: "Focar 2h sem distrair", xp: 60, conquistaId: 24 },
    { id: 25, titulo: "Fazer na hora sem procrastinar", xp: 50, conquistaId: 25 },
    { id: 26, titulo: "Usar checklist hoje", xp: 40, conquistaId: 26 },
    { id: 27, titulo: "Ficar sem compra impulsiva", xp: 60, conquistaId: 27 },
    { id: 28, titulo: "Acordar 5h", xp: 80, conquistaId: 28 },
    { id: 29, titulo: "Estudar 30 min", xp: 50, conquistaId: 29 },
    { id: 30, titulo: "Terminar trabalho de hoje", xp: 50, conquistaId: 30 },
    { id: 31, titulo: "Ficar sem TV hoje", xp: 40, conquistaId: 31 },
    { id: 32, titulo: "Ficar sem vídeo game hoje", xp: 50, conquistaId: 32 },
    { id: 33, titulo: "Ficar sem fofoca hoje", xp: 40, conquistaId: 33 },
    { id: 34, titulo: "Cumprir 1 promessa", xp: 60, conquistaId: 34 },
    { id: 35, titulo: "Ficar sem mentir hoje", xp: 60, conquistaId: 35 },
    { id: 36, titulo: "Controlar gastos hoje", xp: 80, conquistaId: 36 },
    { id: 37, titulo: "Fazer algo difícil hoje", xp: 70, conquistaId: 37 },
    { id: 38, titulo: "Completar 1 dia de desafio", xp: 80, conquistaId: 38 },
    { id: 39, titulo: "Fazer 1 tarefa extra de disciplina", xp: 80, conquistaId: 40 },
    { id: 40, titulo: "Completar rotina de hoje", xp: 300, conquistaId: 39 },
  ],
};

export function isRoutineMasterTask(task: TaskItem): boolean {
  return task.isAutoRoutineMaster === true || /^cls-[a-z]+-40$/.test(task.id);
}

export function getTaskOriginClass(task: TaskItem): CharacterClass {
  if (
    task.presetClass &&
    ['Atleta', 'Empreendedor', 'Estudioso', 'Disciplinado'].includes(task.presetClass)
  ) {
    return task.presetClass;
  }
  const idLower = (task.id || '').toLowerCase();
  if (idLower.includes('atleta')) return 'Atleta';
  if (idLower.includes('empreendedor')) return 'Empreendedor';
  if (idLower.includes('estudioso')) return 'Estudioso';
  if (idLower.includes('disciplinado')) return 'Disciplinado';

  const cat = task.category;
  if (cat === 'Força') return 'Atleta';
  if (cat === 'Finanças') return 'Empreendedor';
  if (cat === 'Conhecimento') return 'Estudioso';
  return 'Disciplinado';
}

export function getTaskClassBadgeClasses(cls: CharacterClass): string {
  switch (cls) {
    case 'Atleta':
      return 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400';
    case 'Empreendedor':
      return 'bg-amber-500/15 border-amber-400/40 text-amber-300';
    case 'Estudioso':
      return 'bg-purple-500/15 border-purple-400/40 text-purple-300';
    case 'Disciplinado':
    default:
      return 'bg-blue-500/15 border-blue-400/40 text-blue-300';
  }
}

export function carregarMissoes(classeAtual: string): MissaoClasseItem[] {
  const normalized = classeAtual.toLowerCase() as ClasseKey;
  return MISSOES_POR_CLASSE[normalized] || MISSOES_POR_CLASSE.empreendedor;
}

function inferMissionCategory(
  clsKey: ClasseKey,
  mission: MissaoClasseItem,
  characterClass: CharacterClass
): AttributeKey {
  const linked = CONQUISTAS_POR_CLASSE[clsKey]?.find(
    (c) => c.id === mission.conquistaId
  );
  if (linked) {
    return inferConquistaCategory(clsKey, linked);
  }
  const t = mission.titulo.toLowerCase();
  if (t.includes('r$') || t.includes('gast') || t.includes('dinheiro') || t.includes('caixa') || t.includes('cliente')) {
    return 'Finanças';
  }
  if (t.includes('trein') || t.includes('flexões') || t.includes('agachamentos')) {
    return 'Força';
  }
  if (
    t.includes('água') ||
    t.includes('dormir') ||
    t.includes('fruta') ||
    t.includes('proteína') ||
    t.includes('refrigerante') ||
    t.includes('ifood') ||
    t.includes('doce') ||
    t.includes('marmita') ||
    t.includes('pesar') ||
    t.includes('comer em casa') ||
    t.includes('caminhar')
  ) {
    return 'Saúde';
  }
  if (
    t.includes('ler') ||
    t.includes('estudar') ||
    t.includes('aula') ||
    t.includes('resumo') ||
    t.includes('aprende') ||
    t.includes('lição') ||
    t.includes('dúvida') ||
    t.includes('artigo') ||
    t.includes('vídeo')
  ) {
    return 'Conhecimento';
  }
  if (
    t.includes('planejar') ||
    t.includes('agenda') ||
    t.includes('conteúdo') ||
    t.includes('ideia') ||
    t.includes('focar')
  ) {
    return 'Produtividade';
  }
  if (characterClass === 'Estudioso' && t.includes('caderno')) return 'Conhecimento';
  return 'Disciplina';
}

export function getClassMissions(
  characterClass: CharacterClass,
  existingTasks: TaskItem[] = [],
  savedMissionDates: Record<string, string[]> = {}
): TaskItem[] {
  const today = getTodayISO();
  const completedLookup = new Map<string, string[]>();
  for (const [id, dates] of Object.entries(savedMissionDates)) {
    completedLookup.set(id, dates);
  }
  for (const t of existingTasks) {
    if (t.completedDates.length > 0) {
      completedLookup.set(t.id, t.completedDates);
    }
  }

  const classSlug = characterClass.toLowerCase() as ClasseKey;
  return carregarMissoes(classSlug).map((m) => {
    const id = `cls-${classSlug}-${m.id}`;
    return {
      id,
      title: m.titulo,
      time: String(m.id).padStart(2, '0'),
      category: inferMissionCategory(classSlug, m, characterClass),
      xp: m.xp,
      recurrence: 'diaria',
      routineId: 'default',
      completedDates: completedLookup.get(id) ?? [],
      createdAt: today,
      isClassPreset: true,
      presetClass: characterClass,
      conquistaId: m.conquistaId,
      isAutoRoutineMaster: m.id === 40,
    };
  });
}

export const STARTER_TASKS: TaskItem[] = getClassMissions('Empreendedor');

export const DEFAULT_CHALLENGES: Challenge[] = [
  {
    id: 'ch-7days',
    title: '7 Dias de Consistência',
    description: 'Registre missões ou treinos por 7 dias seguidos.',
    targetCount: 7,
    currentProgress: 0,
    unit: 'dias',
    xpBonus: 150,
    joined: false,
    completed: false,
    category: 'Disciplina',
  },
  {
    id: 'ch-workouts',
    title: 'Semana de Combate & Força',
    description: 'Complete 4 treinos físicos registrados.',
    targetCount: 4,
    currentProgress: 0,
    unit: 'treinos',
    xpBonus: 120,
    joined: false,
    completed: false,
    category: 'Força',
  },
  {
    id: 'ch-capital',
    title: 'Aporte Disciplinado',
    description: 'Faça 2 registros de reserva financeira ou investimento.',
    targetCount: 2,
    currentProgress: 0,
    unit: 'aportes',
    xpBonus: 100,
    joined: false,
    completed: false,
    category: 'Finanças',
  },
];

export function createBlankUser(
  name: string,
  characterClass: CharacterClass = 'Empreendedor'
): ApiceUserData {
  const safeClass: CharacterClass = ACTIVE_CLASSES.includes(characterClass)
    ? characterClass
    : 'Empreendedor';
  const id = `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const today = getTodayISO();

  return {
    profile: {
      id,
      name,
      avatarUrl: DEFAULT_AVATAR_IMAGE,
      characterClass: safeClass,
      monthlyBudget: 3000,
      autoReservePct: 20,
      dailyGoalFocus: 'Construir disciplina diária e proteger minha reserva.',
      privacyBlurPhotos: true,
      routineMode: 'trabalho',
      activeCustomRoutineId: 'default',
      createdAt: today,
    },
    totalXp: 0,
    tasks: getClassMissions(safeClass),
    customRoutines: [
      {
        id: 'rotina-foco',
        name: 'Protocolo Alta Performance',
        description: 'Rotina enxuta para dias de entrega máxima.',
      },
    ],
    categories: [...DEFAULT_CATEGORIES],
    transactions: [],
    cards: [],
    investments: [],
    goals: [],
    workouts: [],
    personalRecords: [],
    progressPhotos: [],
    xpHistory: [],
    consistencyLog: {},
    challenges: DEFAULT_CHALLENGES.map((c) => ({ ...c })),
    hasDemoData: false,
    coins: 0,
    unlockedCosmetics: [],
    equippedCosmetics: {},
    highestLevelReached: 1,
    claimedStreakRewards: [],
    completedAllMissionsDays: [],
    achievementProgress: {},
    classXp: {
      Atleta: 0,
      Empreendedor: 0,
      Estudioso: 0,
      Disciplinado: 0,
    },
    rpgPlayerHp: 290,
    rpgBossStage: 0,
    rpgActionQueue: [],
    rpgPp: 0,
    rpgPpDate: today,
    ppGrantedMissionIdsByDate: {},
    rpgTestZeroedOnceV1: true,
    usedAttackMissionIdsByDate: {},
    rpgInventory: {
      bandagens: 0,
      bebidasEsportivas: 0,
      marmitasFitness: 0,
      segundosFolegos: 0,
    },
    ownedGloves: [],
    equippedGloveId: null,
    rpgAtkBuffActive: false,
    diet: createDefaultDietData(),
    classProgress: {
      Atleta: { missionsCompleted: 0, unlockedAchievementIds: [], missionCompletedDates: {} },
      Empreendedor: { missionsCompleted: 0, unlockedAchievementIds: [], missionCompletedDates: {} },
      Estudioso: { missionsCompleted: 0, unlockedAchievementIds: [], missionCompletedDates: {} },
      Disciplinado: { missionsCompleted: 0, unlockedAchievementIds: [], missionCompletedDates: {} },
    },
  };
}

export function buildDemoOverlayData(current: ApiceUserData): ApiceUserData {
  const today = getTodayISO();
  const d1 = getRelativeDateISO(-1);
  const d2 = getRelativeDateISO(-2);
  const d3 = getRelativeDateISO(-3);
  const d4 = getRelativeDateISO(-4);
  const d5 = getRelativeDateISO(-5);
  const d6 = getRelativeDateISO(-6);

  const consistency: Record<string, number> = {
    ...current.consistencyLog,
    [d6]: 95,
    [d5]: 125,
    [d4]: 75,
    [d3]: 140,
    [d2]: 110,
    [d1]: 155,
    [today]: 105,
  };

  return {
    ...current,
    hasDemoData: true,
    totalXp: 805,
    consistencyLog: consistency,
    tasks: getClassMissions(current.profile.characterClass),
    transactions: [
      {
        id: 'demo-tx-1',
        type: 'receita',
        amount: 4800,
        date: d6,
        category: 'Trabalho',
        description: '[DEMO] Salário / Pró-labore mensal',
        isDemo: true,
      },
      {
        id: 'demo-tx-2',
        type: 'reserva',
        amount: 960,
        date: d5,
        category: 'Outros',
        description: '[DEMO] Reserva automática 20%',
        isDemo: true,
      },
      {
        id: 'demo-tx-3',
        type: 'investimento',
        amount: 600,
        date: d4,
        category: 'Educação',
        description: '[DEMO] Aporte CDB Liquidez Diária',
        isDemo: true,
      },
      {
        id: 'demo-tx-4',
        type: 'despesa',
        amount: 1200,
        date: d4,
        category: 'Moradia',
        description: '[DEMO] Aluguel e condomínio',
        isDemo: true,
      },
      {
        id: 'demo-tx-5',
        type: 'despesa',
        amount: 360,
        date: d3,
        category: 'Alimentação',
        description: '[DEMO] Supermercado da semana',
        cardId: 'demo-card-1',
        installmentsTotal: 1,
        installmentCurrent: 1,
        isDemo: true,
      },
      {
        id: 'demo-tx-6',
        type: 'despesa',
        amount: 12,
        date: d2,
        category: 'Lazer',
        description: '[DEMO] Café e lanche rápido',
        isDemo: true,
      },
      {
        id: 'demo-tx-7',
        type: 'despesa',
        amount: 12,
        date: d1,
        category: 'Lazer',
        description: '[DEMO] Café e lanche rápido',
        isDemo: true,
      },
      {
        id: 'demo-tx-8',
        type: 'despesa',
        amount: 12,
        date: today,
        category: 'Lazer',
        description: '[DEMO] Café e lanche rápido',
        isDemo: true,
      },
      {
        id: 'demo-tx-9',
        type: 'despesa',
        amount: 180,
        date: d2,
        category: 'Treinamento',
        description: '[DEMO] Mensalidade academia & boxe',
        cardId: 'demo-card-2',
        installmentsTotal: 3,
        installmentCurrent: 1,
        isDemo: true,
      },
    ],
    cards: [
      {
        id: 'demo-card-1',
        name: 'Nubank Ultravioleta (Demo)',
        brand: 'Nubank',
        limit: 4500,
        closingDay: 8,
        dueDay: 15,
        manualUsedAmount: 360,
      },
      {
        id: 'demo-card-2',
        name: 'C6 Carbon (Demo)',
        brand: 'C6 Bank',
        limit: 6000,
        closingDay: 18,
        dueDay: 25,
        manualUsedAmount: 540,
      },
    ],
    investments: [
      {
        id: 'demo-inv-1',
        name: 'CDB 110% CDI (Demo)',
        institution: 'Nubank',
        type: 'CDB',
        amount: 3200,
        annualRatePct: 12.1,
        date: d6,
      },
      {
        id: 'demo-inv-2',
        name: 'Tesouro Selic 2029 (Demo)',
        institution: 'C6 Invest',
        type: 'Tesouro Direto',
        amount: 2400,
        annualRatePct: 11.2,
        date: d4,
      },
    ],
    goals: [
      {
        id: 'demo-goal-1',
        name: 'Reserva de Liberdade 10K (Demo)',
        description: '6 meses de custo de vida protegido com liquidez imediata.',
        imageUrl: GOAL_PRESET_IMAGES[2].url,
        targetAmount: 10000,
        currentAmount: 5600,
        targetDate: getRelativeDateISO(180),
        createdAt: d6,
      },
      {
        id: 'demo-goal-2',
        name: 'Upgrade Veículo (Demo)',
        description: 'Entrada à vista sem financiar juros abusivos.',
        imageUrl: GOAL_PRESET_IMAGES[1].url,
        targetAmount: 25000,
        currentAmount: 6500,
        targetDate: getRelativeDateISO(365),
        createdAt: d6,
      },
    ],
    workouts: [
      {
        id: 'demo-w-1',
        type: 'Boxe',
        date: d5,
        durationMinutes: 60,
        intensity: 'Alta',
        notes: '[DEMO] 8 rounds de saco + sombra técnica',
        xpEarned: 50,
      },
      {
        id: 'demo-w-2',
        type: 'Musculação',
        date: d3,
        durationMinutes: 55,
        intensity: 'Alta',
        notes: '[DEMO] Treino de força superior',
        xpEarned: 50,
      },
      {
        id: 'demo-w-3',
        type: 'Corrida',
        date: d1,
        durationMinutes: 35,
        intensity: 'Moderada',
        notes: '[DEMO] 5km ritmo constante',
        xpEarned: 45,
      },
    ],
    personalRecords: [
      {
        id: 'demo-pr-1',
        exercise: 'Corrida 5km (Demo)',
        value: '23min 40s',
        date: d1,
        notes: 'Pace médio 4:44/km',
      },
      {
        id: 'demo-pr-2',
        exercise: 'Corda Contínua (Demo)',
        value: '12 minutos',
        date: d5,
      },
    ],
    xpHistory: [
      {
        id: 'demo-xp-1',
        sourceKey: `task:demo-t1:${today}`,
        label: 'Acordar no horário planejado (06:00)',
        category: 'Disciplina',
        xp: 30,
        date: today,
        timestamp: new Date().toISOString(),
      },
      {
        id: 'demo-xp-2',
        sourceKey: `task:demo-t2:${today}`,
        label: 'Beber 3L de água',
        category: 'Saúde',
        xp: 45,
        date: today,
        timestamp: new Date().toISOString(),
      },
      {
        id: 'demo-xp-3',
        sourceKey: `task:demo-t4:${today}`,
        label: 'Ler 20 páginas de livro técnico',
        category: 'Conhecimento',
        xp: 30,
        date: today,
        timestamp: new Date().toISOString(),
      },
      {
        id: 'demo-xp-4',
        sourceKey: 'workout:demo-w-3',
        label: 'Treino: Corrida (35 min)',
        category: 'Força',
        xp: 45,
        date: d1,
        timestamp: new Date().toISOString(),
      },
      {
        id: 'demo-xp-5',
        sourceKey: 'demo:base-progression',
        label: 'Histórico demonstrativo semanal',
        category: 'Finanças',
        xp: 655,
        date: d3,
        timestamp: new Date().toISOString(),
      },
    ],
  };
}
