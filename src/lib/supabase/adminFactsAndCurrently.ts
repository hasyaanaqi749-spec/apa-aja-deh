import { requireAdminSession } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';
import type {
  CurrentlyActivityType,
  FunFactCategory,
  PastelTone,
} from '@/types/content';

export interface AdminFunFactRecord {
  id: string;
  factEn: string;
  factId: string;
  stickerLabelEn: string;
  stickerLabelId: string;
  category: FunFactCategory;
  tone: PastelTone;
  sortOrder: number;
  isPublished: boolean;
}

export interface AdminCurrentlyRecord {
  id: string;
  activityType: CurrentlyActivityType;
  titleEn: string;
  titleId: string;
  detailEn: string;
  detailId: string;
  tone: PastelTone;
  isPublished: boolean;
  updatedAt: string;
}

const VALID_FACT_CATEGORIES: FunFactCategory[] = [
  'habit',
  'likes',
  'quirk',
  'other',
];
const VALID_ACTIVITY_TYPES: CurrentlyActivityType[] = [
  'listening',
  'watching',
  'reading',
  'doing',
  'feeling',
];
const VALID_TONES: PastelTone[] = [
  'blush',
  'lavender',
  'baby-blue',
  'sage',
  'cream',
];

function toTone(val: unknown, fallback: PastelTone): PastelTone {
  return typeof val === 'string' && VALID_TONES.includes(val as PastelTone)
    ? (val as PastelTone)
    : fallback;
}

export async function getAdminFunFacts(): Promise<{
  items: AdminFunFactRecord[];
  error: string | null;
}> {
  await requireAdminSession();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('fun_facts')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) return { items: [], error: error.message };

  const items: AdminFunFactRecord[] = (data ?? []).map((row) => ({
    id: row.id,
    factEn: row.fact_en ?? '',
    factId: row.fact_id ?? '',
    stickerLabelEn: row.sticker_label_en ?? row.sticker_label ?? '',
    stickerLabelId: row.sticker_label_id ?? row.sticker_label ?? '',
    category:
      typeof row.category === 'string' &&
      VALID_FACT_CATEGORIES.includes(row.category as FunFactCategory)
        ? (row.category as FunFactCategory)
        : 'habit',
    tone: toTone(row.tone, 'sage'),
    sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 0,
    isPublished: Boolean(row.is_published),
  }));

  return { items, error: null };
}

export async function getAdminCurrentlyItems(): Promise<{
  items: AdminCurrentlyRecord[];
  error: string | null;
}> {
  await requireAdminSession();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('currently_items')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) return { items: [], error: error.message };

  const items: AdminCurrentlyRecord[] = (data ?? []).map((row) => ({
    id: row.id,
    activityType:
      typeof row.activity_type === 'string' &&
      VALID_ACTIVITY_TYPES.includes(row.activity_type as CurrentlyActivityType)
        ? (row.activity_type as CurrentlyActivityType)
        : 'doing',
    titleEn: row.title_en ?? '',
    titleId: row.title_id ?? '',
    detailEn: row.detail_en ?? '',
    detailId: row.detail_id ?? '',
    tone: toTone(row.tone, 'cream'),
    isPublished: Boolean(row.is_published),
    updatedAt: row.updated_at ?? '',
  }));

  return { items, error: null };
}