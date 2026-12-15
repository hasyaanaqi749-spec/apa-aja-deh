'use server';

import { revalidatePath } from 'next/cache';
import { requireAdminSession } from '@/lib/supabase/auth';
import {
  createMemory,
  deleteMemory,
  updateMemory,
} from '@/lib/supabase/contentMutations';
import type { MemoryCategory, PastelTone } from '@/types/content';

export interface SaveMemoryPayload {
  id?: string;
  titleEn: string;
  titleId: string;
  storyEn: string;
  storyId: string;
  memoryDate: string;
  dateLabelEn: string;
  dateLabelId: string;
  location: string;
  photoUrl: string;
  category: MemoryCategory;
  tone: PastelTone;
  isPublished: boolean;
}

export interface MemoryActionResult {
  success: boolean;
  message: string;
}

const VALID_CATEGORIES = new Set([
  'everyday',
  'friends',
  'travel',
  'milestones',
  'other',
]);
const VALID_TONES = new Set([
  'blush',
  'lavender',
  'baby-blue',
  'sage',
  'cream',
]);
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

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

export async function saveMemoryAction(
  payload: SaveMemoryPayload
): Promise<MemoryActionResult> {
  await requireAdminSession();

  const titleEn = payload.titleEn.trim();
  const titleId = payload.titleId.trim();
  const storyEn = payload.storyEn.trim();
  const storyId = payload.storyId.trim();
  const memoryDate = payload.memoryDate.trim();
  const photoUrl = payload.photoUrl.trim();

  if (!titleEn || !titleId) {
    return {
      success: false,
      message: 'Judul kenangan (EN & ID) wajib diisi.',
    };
  }
  if (!storyEn || !storyId) {
    return {
      success: false,
      message: 'Cerita kenangan (EN & ID) wajib diisi.',
    };
  }
  if (memoryDate && !DATE_REGEX.test(memoryDate)) {
    return { success: false, message: 'Format tanggal kenangan tidak valid.' };
  }
  if (photoUrl && !isValidHttpUrl(photoUrl)) {
    return {
      success: false,
      message: 'URL foto harus diawali http:// atau https://.',
    };
  }

  const dbPayload = {
    title_en: titleEn,
    title_id: titleId,
    story_en: storyEn,
    story_id: storyId,
    memory_date: memoryDate || null,
    date_label_en: cleanOptional(payload.dateLabelEn),
    date_label_id: cleanOptional(payload.dateLabelId),
    location: cleanOptional(payload.location),
    photo_url: photoUrl || null,
    category: VALID_CATEGORIES.has(payload.category)
      ? payload.category
      : 'everyday',
    tone: VALID_TONES.has(payload.tone) ? payload.tone : 'blush',
    is_published: Boolean(payload.isPublished),
  };

  const res = payload.id
    ? await updateMemory(payload.id, dbPayload)
    : await createMemory(dbPayload);

  if (!res.success) {
    return {
      success: false,
      message: res.error ?? 'Gagal menyimpan kenangan.',
    };
  }

  revalidatePath('/memories');
  revalidatePath('/timeline');
  revalidatePath('/admin');
  revalidatePath('/admin/memories');

  return {
    success: true,
    message: payload.id
      ? 'Kenangan berhasil diperbarui.'
      : 'Kenangan baru berhasil ditambahkan.',
  };
}

export async function toggleMemoryPublishAction(
  id: string,
  nextPublished: boolean
): Promise<MemoryActionResult> {
  await requireAdminSession();
  const res = await updateMemory(id, { is_published: nextPublished });
  if (!res.success) {
    return { success: false, message: res.error ?? 'Gagal mengubah status.' };
  }
  revalidatePath('/memories');
  revalidatePath('/admin');
  revalidatePath('/admin/memories');
  return {
    success: true,
    message: nextPublished
      ? 'Kenangan dipublikasikan.'
      : 'Kenangan dipindahkan ke Draft.',
  };
}

export async function deleteMemoryAction(
  id: string
): Promise<MemoryActionResult> {
  await requireAdminSession();
  const res = await deleteMemory(id);
  if (!res.success) {
    return { success: false, message: res.error ?? 'Gagal menghapus kenangan.' };
  }
  revalidatePath('/memories');
  revalidatePath('/timeline');
  revalidatePath('/admin');
  revalidatePath('/admin/memories');
  return { success: true, message: 'Kenangan berhasil dihapus.' };
}