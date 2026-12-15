import { requireAdminSession } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';
import type {
  MoodboardCollection,
  MoodboardFrameSize,
  MusicPlaylistCategory,
  PastelTone,
} from '@/types/content';

export interface AdminMusicRecord {
  id: string;
  title: string;
  artist: string;
  albumOrRelease: string;
  playlistCategory: MusicPlaylistCategory;
  platformName: string;
  noteEn: string;
  noteId: string;
  artworkUrl: string;
  externalLink: string;
  isFeatured: boolean;
  tone: PastelTone;
  sortOrder: number;
  isPublished: boolean;
}

export interface AdminMoodboardRecord {
  id: string;
  titleEn: string;
  titleId: string;
  captionEn: string;
  captionId: string;
  imageUrl: string;
  collection: MoodboardCollection;
  paletteTone: PastelTone;
  frameSize: MoodboardFrameSize;
  sortOrder: number;
  isPublished: boolean;
}

const VALID_TONES: PastelTone[] = [
  'blush',
  'lavender',
  'baby-blue',
  'sage',
  'cream',
];
const VALID_PLAYLISTS: MusicPlaylistCategory[] = [
  'morning-tea',
  'late-night',
  'rainy-day',
  'sunny-walk',
  'other',
];
const VALID_COLLECTIONS: MoodboardCollection[] = [
  'cozy-desk',
  'pastel-skies',
  'soft-wardrobe',
  'cafe-moments',
  'other',
];
const VALID_FRAMES: MoodboardFrameSize[] = ['portrait', 'landscape', 'square'];

function toTone(val: unknown, fallback: PastelTone): PastelTone {
  return typeof val === 'string' && VALID_TONES.includes(val as PastelTone)
    ? (val as PastelTone)
    : fallback;
}

export async function getAdminMusicTracks(): Promise<{
  items: AdminMusicRecord[];
  error: string | null;
}> {
  await requireAdminSession();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('favorites')
    .select('*')
    .eq('category', 'music')
    .order('is_featured_music', { ascending: false })
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) return { items: [], error: error.message };

  const items: AdminMusicRecord[] = (data ?? []).map((row) => ({
    id: row.id,
    title: row.title ?? '',
    artist: row.creator_or_artist ?? '',
    albumOrRelease: row.album_or_release ?? '',
    playlistCategory:
      typeof row.playlist_category === 'string' &&
      VALID_PLAYLISTS.includes(row.playlist_category as MusicPlaylistCategory)
        ? (row.playlist_category as MusicPlaylistCategory)
        : 'other',
    platformName: row.platform_name ?? '',
    noteEn: row.note_en ?? '',
    noteId: row.note_id ?? '',
    artworkUrl: row.cover_image_url ?? '',
    externalLink: row.external_link ?? '',
    isFeatured: Boolean(row.is_featured_music),
    tone: toTone(row.tone, 'lavender'),
    sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 0,
    isPublished: Boolean(row.is_published),
  }));

  return { items, error: null };
}

export async function getAdminMoodboardItems(): Promise<{
  items: AdminMoodboardRecord[];
  error: string | null;
}> {
  await requireAdminSession();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('moodboard_items')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) return { items: [], error: error.message };

  const items: AdminMoodboardRecord[] = (data ?? []).map((row) => ({
    id: row.id,
    titleEn: row.title_en ?? row.title ?? '',
    titleId: row.title_id ?? row.title ?? '',
    captionEn: row.caption_en ?? '',
    captionId: row.caption_id ?? '',
    imageUrl: row.image_url ?? '',
    collection:
      typeof row.collection === 'string' &&
      VALID_COLLECTIONS.includes(row.collection as MoodboardCollection)
        ? (row.collection as MoodboardCollection)
        : 'other',
    paletteTone: toTone(row.palette_tone, 'blush'),
    frameSize:
      typeof row.frame_size === 'string' &&
      VALID_FRAMES.includes(row.frame_size as MoodboardFrameSize)
        ? (row.frame_size as MoodboardFrameSize)
        : 'square',
    sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 0,
    isPublished: Boolean(row.is_published),
  }));

  return { items, error: null };
}