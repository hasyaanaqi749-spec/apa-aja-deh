'use server';

import { revalidatePath } from 'next/cache';
import { requireAdminSession } from '@/lib/supabase/auth';
import {
  createFavorite,
  deleteFavorite,
  updateFavorite,
} from '@/lib/supabase/contentMutations';
import type { MusicPlaylistCategory, PastelTone } from '@/types/content';

export interface SaveMusicPayload {
  id?: string;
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

export interface MusicActionResult {
  success: boolean;
  message: string;
}

const VALID_PLAYLISTS = new Set([
  'morning-tea',
  'late-night',
  'rainy-day',
  'sunny-walk',
  'other',
]);
const VALID_TONES = new Set([
  'blush',
  'lavender',
  'baby-blue',
  'sage',
  'cream',
]);

function cleanOptional(val: string): string | null {
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isValidHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function saveMusicTrackAction(
  payload: SaveMusicPayload
): Promise<MusicActionResult> {
  await requireAdminSession();

  const title = payload.title.trim();
  const artist = payload.artist.trim();
  const artworkUrl = payload.artworkUrl.trim();
  const externalLink = payload.externalLink.trim();

  if (!title || title.length > 160) {
    return { success: false, message: 'Judul lagu wajib diisi.' };
  }
  if (!artist || artist.length > 120) {
    return { success: false, message: 'Nama artis/penyanyi wajib diisi.' };
  }
  if (artworkUrl && !isValidHttpUrl(artworkUrl)) {
    return {
      success: false,
      message: 'URL album artwork harus diawali http:// atau https://.',
    };
  }
  if (externalLink && !isValidHttpUrl(externalLink)) {
    return {
      success: false,
      message: 'Link eksternal harus diawali http:// atau https://.',
    };
  }

  const dbPayload = {
    category: 'music',
    title,
    creator_or_artist: artist,
    album_or_release: cleanOptional(payload.albumOrRelease),
    playlist_category: VALID_PLAYLISTS.has(payload.playlistCategory)
      ? payload.playlistCategory
      : 'other',
    platform_name: cleanOptional(payload.platformName),
    note_en: cleanOptional(payload.noteEn),
    note_id: cleanOptional(payload.noteId),
    cover_image_url: artworkUrl || null,
    external_link: externalLink || null,
    is_featured_music: Boolean(payload.isFeatured),
    tone: VALID_TONES.has(payload.tone) ? payload.tone : 'lavender',
    sort_order: Number.isFinite(payload.sortOrder)
      ? Math.trunc(payload.sortOrder)
      : 0,
    is_published: Boolean(payload.isPublished),
  };

  const res = payload.id
    ? await updateFavorite(payload.id, dbPayload)
    : await createFavorite(dbPayload);

  if (!res.success) {
    return {
      success: false,
      message: res.error ?? 'Gagal menyimpan lagu.',
    };
  }

  revalidatePath('/music');
  revalidatePath('/favorites');
  revalidatePath('/admin');
  revalidatePath('/admin/music');

  return {
    success: true,
    message: payload.id
      ? `Lagu "${title}" berhasil diperbarui.`
      : `Lagu "${title}" berhasil ditambahkan.`,
  };
}

export async function toggleMusicPublishAction(
  id: string,
  nextPublished: boolean
): Promise<MusicActionResult> {
  await requireAdminSession();
  const res = await updateFavorite(id, { is_published: nextPublished });
  if (!res.success) {
    return { success: false, message: res.error ?? 'Gagal mengubah status.' };
  }
  revalidatePath('/music');
  revalidatePath('/favorites');
  revalidatePath('/admin');
  revalidatePath('/admin/music');
  return {
    success: true,
    message: nextPublished
      ? 'Lagu dipublikasikan ke Music Corner.'
      : 'Lagu dipindahkan ke Draft.',
  };
}

export async function toggleMusicFeaturedAction(
  id: string,
  nextFeatured: boolean
): Promise<MusicActionResult> {
  await requireAdminSession();
  const res = await updateFavorite(id, { is_featured_music: nextFeatured });
  if (!res.success) {
    return { success: false, message: res.error ?? 'Gagal mengubah featured.' };
  }
  revalidatePath('/music');
  revalidatePath('/admin/music');
  return {
    success: true,
    message: nextFeatured
      ? 'Ditandai sebagai lagu unggulan (Featured).'
      : 'Status lagu unggulan dilepas.',
  };
}

export async function deleteMusicTrackAction(
  id: string
): Promise<MusicActionResult> {
  await requireAdminSession();
  const res = await deleteFavorite(id);
  if (!res.success) {
    return { success: false, message: res.error ?? 'Gagal menghapus lagu.' };
  }
  revalidatePath('/music');
  revalidatePath('/favorites');
  revalidatePath('/admin');
  revalidatePath('/admin/music');
  return { success: true, message: 'Lagu berhasil dihapus.' };
}