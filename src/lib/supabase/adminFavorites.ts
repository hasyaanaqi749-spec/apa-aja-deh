import { requireAdminSession } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';
import type { FavoriteCategory, PastelTone } from '@/types/content';

export interface AdminFavoriteRecord {
  id: string;
  category: Exclude<FavoriteCategory, 'music'>;
  title: string;
  creatorOrArtist: string;
  noteEn: string;
  noteId: string;
  coverImageUrl: string;
  externalLink: string;
  tone: PastelTone;
  sortOrder: number;
  isPublished: boolean;
  updatedAt: string;
}

const NON_MUSIC_CATEGORIES: Array<Exclude<FavoriteCategory, 'music'>> = [
  'movie',
  'series',
  'anime',
  'book',
  'game',
  'hobby',
  'other',
];

const VALID_TONES: PastelTone[] = [
  'blush',
  'lavender',
  'baby-blue',
  'sage',
  'cream',
];

function toNonMusicCategory(value: unknown): Exclude<FavoriteCategory, 'music'> {
  return typeof value === 'string' &&
    NON_MUSIC_CATEGORIES.includes(value as Exclude<FavoriteCategory, 'music'>)
    ? (value as Exclude<FavoriteCategory, 'music'>)
    : 'other';
}

function toTone(value: unknown): PastelTone {
  return typeof value === 'string' && VALID_TONES.includes(value as PastelTone)
    ? (value as PastelTone)
    : 'blush';
}

export async function getAdminFavorites(): Promise<{
  items: AdminFavoriteRecord[];
  error: string | null;
}> {
  await requireAdminSession();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('favorites')
    .select('*')
    .neq('category', 'music')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    return { items: [], error: error.message };
  }

  const items: AdminFavoriteRecord[] = (data ?? []).map((row) => ({
    id: row.id,
    category: toNonMusicCategory(row.category),
    title: row.title ?? '',
    creatorOrArtist: row.creator_or_artist ?? '',
    noteEn: row.note_en ?? '',
    noteId: row.note_id ?? '',
    coverImageUrl: row.cover_image_url ?? '',
    externalLink: row.external_link ?? '',
    tone: toTone(row.tone),
    sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 0,
    isPublished: Boolean(row.is_published),
    updatedAt: row.updated_at ?? row.created_at ?? '',
  }));

  return { items, error: null };
}