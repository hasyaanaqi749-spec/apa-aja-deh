'use server';

import { revalidatePath } from 'next/cache';
import { requireAdminSession } from '@/lib/supabase/auth';
import {
  createMoodboardItem,
  deleteMoodboardItem,
  updateMoodboardItem,
} from '@/lib/supabase/contentMutations';
import type {
  MoodboardCollection,
  MoodboardFrameSize,
  PastelTone,
} from '@/types/content';

export interface SaveMoodboardPayload {
  id?: string;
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

export interface MoodboardActionResult {
  success: boolean;
  message: string;
}

const VALID_COLLECTIONS = new Set([
  'cozy-desk',
  'pastel-skies',
  'soft-wardrobe',
  'cafe-moments',
  'other',
]);
const VALID_TONES = new Set([
  'blush',
  'lavender',
  'baby-blue',
  'sage',
  'cream',
]);
const VALID_FRAMES = new Set(['portrait', 'landscape', 'square']);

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

export async function saveMoodboardAction(
  payload: SaveMoodboardPayload
): Promise<MoodboardActionResult> {
  await requireAdminSession();

  const titleEn = payload.titleEn.trim();
  const titleId = payload.titleId.trim();
  const imageUrl = payload.imageUrl.trim();

  if (!titleEn || !titleId) {
    return {
      success: false,
      message: 'Judul dalam Bahasa Inggris dan Indonesia wajib diisi.',
    };
  }

  if (!imageUrl || !isValidHttpUrl(imageUrl)) {
    return {
      success: false,
      message: 'Gambar moodboard wajib diunggah atau diisi URL yang valid.',
    };
  }

  const dbPayload = {
    title_en: titleEn,
    title_id: titleId,
    caption_en: cleanOptional(payload.captionEn),
    caption_id: cleanOptional(payload.captionId),
    image_url: imageUrl,
    collection: VALID_COLLECTIONS.has(payload.collection)
      ? payload.collection
      : 'other',
    palette_tone: VALID_TONES.has(payload.paletteTone)
      ? payload.paletteTone
      : 'blush',
    frame_size: VALID_FRAMES.has(payload.frameSize)
      ? payload.frameSize
      : 'square',
    sort_order: Number.isFinite(payload.sortOrder)
      ? Math.trunc(payload.sortOrder)
      : 0,
    is_published: Boolean(payload.isPublished),
  };

  const res = payload.id
    ? await updateMoodboardItem(payload.id, dbPayload)
    : await createMoodboardItem(dbPayload);

  if (!res.success) {
    return {
      success: false,
      message: res.error ?? 'Gagal menyimpan item moodboard.',
    };
  }

  revalidatePath('/moodboard');
  revalidatePath('/admin');
  revalidatePath('/admin/moodboard');

  return {
    success: true,
    message: payload.id
      ? 'Item moodboard berhasil diperbarui.'
      : 'Item moodboard berhasil ditambahkan.',
  };
}

export async function toggleMoodboardPublishAction(
  id: string,
  nextPublished: boolean
): Promise<MoodboardActionResult> {
  await requireAdminSession();
  const res = await updateMoodboardItem(id, { is_published: nextPublished });
  if (!res.success) {
    return { success: false, message: res.error ?? 'Gagal mengubah status.' };
  }
  revalidatePath('/moodboard');
  revalidatePath('/admin');
  revalidatePath('/admin/moodboard');
  return {
    success: true,
    message: nextPublished
      ? 'Moodboard dipublikasikan.'
      : 'Moodboard dipindahkan ke Draft.',
  };
}

export async function deleteMoodboardAction(
  id: string
): Promise<MoodboardActionResult> {
  await requireAdminSession();
  const res = await deleteMoodboardItem(id);
  if (!res.success) {
    return {
      success: false,
      message: res.error ?? 'Gagal menghapus item moodboard.',
    };
  }
  revalidatePath('/moodboard');
  revalidatePath('/admin');
  revalidatePath('/admin/moodboard');
  return { success: true, message: 'Item moodboard berhasil dihapus.' };
}