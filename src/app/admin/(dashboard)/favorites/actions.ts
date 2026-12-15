'use server';

import { revalidatePath } from 'next/cache';
import { requireAdminSession } from '@/lib/supabase/auth';
import {
  createFavorite,
  deleteFavorite,
  updateFavorite,
} from '@/lib/supabase/contentMutations';
import type { FavoriteCategory, PastelTone } from '@/types/content';

export interface SaveFavoritePayload {
  id?: string;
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
}

export interface FavoriteActionResult {
  success: boolean;
  message: string;
  id?: string;
}

const VALID_CATEGORIES = new Set([
  'movie',
  'series',
  'anime',
  'book',
  'game',
  'hobby',
  'other',
]);

const VALID_TONES = new Set([
  'blush',
  'lavender',
  'baby-blue',
  'sage',
  'cream',
]);

function cleanOptionalText(val: string): string | null {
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

export async function saveFavoriteAction(
  payload: SaveFavoritePayload
): Promise<FavoriteActionResult> {
  await requireAdminSession();

  const title = payload.title.trim();
  const coverUrl = payload.coverImageUrl.trim();
  const externalUrl = payload.externalLink.trim();

  if (!VALID_CATEGORIES.has(payload.category)) {
    return { success: false, message: 'Kategori favorite tidak valid.' };
  }

  if (!title || title.length > 160) {
    return {
      success: false,
      message: 'Judul wajib diisi (maksimal 160 karakter).',
    };
  }

  if (coverUrl && !isValidHttpUrl(coverUrl)) {
    return {
      success: false,
      message: 'URL cover gambar harus diawali http:// atau https://.',
    };
  }

  if (externalUrl && !isValidHttpUrl(externalUrl)) {
    return {
      success: false,
      message: 'Link eksternal harus diawali http:// atau https://.',
    };
  }

  const tone = VALID_TONES.has(payload.tone) ? payload.tone : 'blush';
  const sortOrder = Number.isFinite(payload.sortOrder)
    ? Math.trunc(payload.sortOrder)
    : 0;

  const dbPayload = {
    category: payload.category,
    title,
    creator_or_artist: cleanOptionalText(payload.creatorOrArtist),
    note_en: cleanOptionalText(payload.noteEn),
    note_id: cleanOptionalText(payload.noteId),
    cover_image_url: coverUrl || null,
    external_link: externalUrl || null,
    is_featured_music: false,
    tone,
    sort_order: sortOrder,
    is_published: Boolean(payload.isPublished),
  };

  if (payload.id) {
    const res = await updateFavorite(payload.id, dbPayload);
    if (!res.success) {
      return {
        success: false,
        message: res.error ?? 'Gagal memperbarui item favorite.',
      };
    }

    revalidatePath('/favorites');
    revalidatePath('/admin');
    revalidatePath('/admin/favorites');

    return {
      success: true,
      message: `"${title}" berhasil diperbarui.`,
      id: payload.id,
    };
  }

  const res = await createFavorite(dbPayload);
  if (!res.success) {
    return {
      success: false,
      message: res.error ?? 'Gagal menambahkan item favorite.',
    };
  }

  revalidatePath('/favorites');
  revalidatePath('/admin');
  revalidatePath('/admin/favorites');

  return {
    success: true,
    message: `"${title}" berhasil ditambahkan.`,
    id: res.data?.id,
  };
}

export async function toggleFavoritePublishAction(
  id: string,
  nextPublished: boolean
): Promise<FavoriteActionResult> {
  await requireAdminSession();

  if (!id) {
    return { success: false, message: 'ID item tidak ditemukan.' };
  }

  const res = await updateFavorite(id, { is_published: nextPublished });
  if (!res.success) {
    return {
      success: false,
      message: res.error ?? 'Gagal mengubah status publikasi.',
    };
  }

  revalidatePath('/favorites');
  revalidatePath('/admin');
  revalidatePath('/admin/favorites');

  return {
    success: true,
    message: nextPublished
      ? 'Item dipublikasikan ke halaman Favorites.'
      : 'Item dipindahkan ke Draft.',
  };
}

export async function deleteFavoriteAction(
  id: string
): Promise<FavoriteActionResult> {
  await requireAdminSession();

  if (!id) {
    return { success: false, message: 'ID item tidak ditemukan.' };
  }

  const res = await deleteFavorite(id);
  if (!res.success) {
    return {
      success: false,
      message: res.error ?? 'Gagal menghapus item favorite.',
    };
  }

  revalidatePath('/favorites');
  revalidatePath('/admin');
  revalidatePath('/admin/favorites');

  return {
    success: true,
    message: 'Item favorite berhasil dihapus.',
  };
}