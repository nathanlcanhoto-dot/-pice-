import {
  PersonalRecord,
  RecordComparisonMode,
  RecordUnit,
  WorkoutIntensity,
  WorkoutRecordCategory,
  WorkoutType,
} from '../types/apice';

export const RECORD_CATEGORIES: {
  id: WorkoutRecordCategory;
  label: string;
  emoji: string;
  defaultUnit: RecordUnit;
  defaultComparison: RecordComparisonMode;
  presets: string[];
}[] = [
  {
    id: 'Musculação',
    label: 'Musculação',
    emoji: '💪',
    defaultUnit: 'kg',
    defaultComparison: 'max',
    presets: [
      'Supino',
      'Agachamento',
      'Levantamento Terra',
      'Leg Press',
      'Remada',
      'Desenvolvimento',
      'Rosca Direta',
    ],
  },
  {
    id: 'Corrida',
    label: 'Corrida',
    emoji: '🏃',
    defaultUnit: 'min',
    defaultComparison: 'min',
    presets: ['Corrida 5km', 'Corrida 10km', 'Corrida 3km', 'Corrida Livre'],
  },
  {
    id: 'Luta',
    label: 'Luta',
    emoji: '🥊',
    defaultUnit: 'rounds',
    defaultComparison: 'max',
    presets: ['Luta', 'Boxe', 'Jiu Jitsu', 'Muay Thai', 'Sparring'],
  },
  {
    id: 'Cardio',
    label: 'Cardio',
    emoji: '⚡',
    defaultUnit: 'km',
    defaultComparison: 'max',
    presets: ['Corda', 'Caminhada', 'Bike', 'Escada', 'HIIT'],
  },
  {
    id: 'Outros',
    label: 'Outros',
    emoji: '🔥',
    defaultUnit: 'repetições',
    defaultComparison: 'max',
    presets: ['Flexão', 'Prancha', 'Barra', 'Abdominal', 'Mobilidade'],
  },
];

export function getCategoryMeta(cat?: WorkoutRecordCategory) {
  return RECORD_CATEGORIES.find((c) => c.id === cat) ?? RECORD_CATEGORIES[0];
}

export function inferRecordCategory(pr: PersonalRecord): WorkoutRecordCategory {
  if (pr.category) return pr.category;
  const ex = pr.exercise.toLowerCase();
  const val = pr.value.toLowerCase();
  if (/\b(corrida|5km|10km|maratona|km\/h|pace)\b/i.test(ex) || /\b(km\/h)\b/i.test(val)) {
    return 'Corrida';
  }
  if (/\b(luta|boxe|jiu|muay|mma|sparring|round)\b/i.test(ex) || /\brounds?\b/i.test(val)) {
    return 'Luta';
  }
  if (/\b(corda|caminhada|bike|escada|cardio|hiit)\b/i.test(ex)) {
    return 'Cardio';
  }
  if (/\b(flex[aã]o|prancha|barra|abdominal|mobilidade)\b/i.test(ex)) {
    return 'Outros';
  }
  return 'Musculação';
}

export function inferRecordComparisonAndNumber(pr: PersonalRecord): {
  numeric: number;
  unit: RecordUnit;
  mode: RecordComparisonMode;
} {
  if (
    typeof pr.numericValue === 'number' &&
    pr.unit &&
    pr.comparisonMode
  ) {
    return {
      numeric: pr.numericValue,
      unit: pr.unit,
      mode: pr.comparisonMode,
    };
  }
  const raw = pr.value.replace(',', '.');
  const match = raw.match(/(\d+(?:\.\d+)?)/);
  const numeric = match ? Number(match[1]) : 0;
  const lower = pr.value.toLowerCase();
  if (lower.includes('km/h')) return { numeric, unit: 'km/h', mode: 'max' };
  if (lower.includes('km')) return { numeric, unit: 'km', mode: 'max' };
  if (lower.includes('round')) return { numeric, unit: 'rounds', mode: 'max' };
  if (lower.includes('rep')) return { numeric, unit: 'repetições', mode: 'max' };
  if (lower.includes('min')) {
    const isRace = /\b(corrida|5km|10km|3km)\b/i.test(pr.exercise);
    return { numeric, unit: 'min', mode: isRace ? 'min' : 'max' };
  }
  return { numeric, unit: 'kg', mode: 'max' };
}

export function isBetterRecordValue(
  candidateValue: number,
  candidateUnit: RecordUnit,
  candidateMode: RecordComparisonMode,
  existing: PersonalRecord | undefined
): boolean {
  if (!existing) return true;
  const prev = inferRecordComparisonAndNumber(existing);
  // If unit changed completely (e.g. saved km vs min), compare if same unit, otherwise allow update
  if (prev.unit !== candidateUnit) return true;
  if (candidateMode === 'min') {
    return candidateValue > 0 && candidateValue < prev.numeric;
  }
  return candidateValue > prev.numeric;
}

export function formatRecordMetricValue(
  numericValue: number,
  unit: RecordUnit
): string {
  const cleanNum = Number.isInteger(numericValue)
    ? String(numericValue)
    : String(Math.round(numericValue * 10) / 10).replace('.', ',');
  return `${cleanNum} ${unit}`;
}

export function normalizeActivityKey(
  category: WorkoutRecordCategory,
  activityName: string
): string {
  return `${category}:${activityName.trim().toLowerCase()}`;
}

export function mapCategoryToWorkoutType(
  category: WorkoutRecordCategory,
  activityName: string
): WorkoutType {
  const lower = activityName.toLowerCase();
  if (category === 'Musculação') return 'Musculação';
  if (category === 'Corrida') return 'Corrida';
  if (category === 'Luta') {
    if (lower.includes('jiu')) return 'Jiu Jitsu';
    return 'Boxe';
  }
  if (category === 'Cardio') {
    if (lower.includes('corda')) return 'Corda';
    if (lower.includes('caminhada')) return 'Caminhada';
    return 'Corrida';
  }
  if (lower.includes('mobilidade')) return 'Mobilidade';
  return 'Outro';
}

export function getDefaultIntensityForCategory(
  category: WorkoutRecordCategory
): WorkoutIntensity {
  if (category === 'Luta' || category === 'Musculação') return 'Alta';
  if (category === 'Corrida' || category === 'Cardio') return 'Alta';
  return 'Moderada';
}

export function getTop3RecordsAcrossCategories(
  records: PersonalRecord[]
): { category: WorkoutRecordCategory; emoji: string; record: PersonalRecord }[] {
  const byCategory = new Map<WorkoutRecordCategory, PersonalRecord>();

  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));
  for (const pr of sorted) {
    const cat = inferRecordCategory(pr);
    if (!byCategory.has(cat)) {
      byCategory.set(cat, pr);
    }
  }

  const orderedCats: WorkoutRecordCategory[] = [
    'Musculação',
    'Corrida',
    'Luta',
    'Cardio',
    'Outros',
  ];
  const result: {
    category: WorkoutRecordCategory;
    emoji: string;
    record: PersonalRecord;
  }[] = [];

  for (const cat of orderedCats) {
    const rec = byCategory.get(cat);
    if (rec) {
      result.push({
        category: cat,
        emoji: getCategoryMeta(cat).emoji,
        record: rec,
      });
    }
    if (result.length >= 3) break;
  }

  return result;
}
