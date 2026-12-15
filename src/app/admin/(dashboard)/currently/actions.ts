'use server';

import { revalidatePath } from 'next/cache';
import { requireAdminSession } from '@/lib/supabase/auth';
import {
  createCurrentlyItem,
  deleteCurrentlyItem,
  updateCurrentlyItem,
} from '@/lib/supabase/contentMutations';
import type { CurrentlyActivityType, PastelTone } from '@/types/content';

export interface SaveCurrentlyPayload {
  id?: string;
  activityType: CurrentlyActivityType;
  titleEn: string;
  titleId: string;
  detailEn: string;
  detailId: string;
  tone: PastelTone;
  isPublished: boolean;
}

export interface CurrentlyActionResult {
  success: boolean;
  message: string;
}

const VALID_ACTIVITIES = new Set([
  'listening',
  'watching',
  'reading',
  'doing',
  'feeling',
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

export async function saveCurrentlyAction(
  payload: SaveCurrentlyPayload
): Promise<CurrentlyActionResult> {
  await requireAdminSession();

  const titleEn = payload.titleEn.trim();
  const titleId = payload.titleId.trim();

  if (!titleEn || !titleId) {
    return {
      success: false,
      message: 'Judul aktivitas (EN & ID) wajib diisi.',
    };
  }

  const dbPayload = {
    activity_type: VALID_ACTIVITIES.has(payload.activityType)
      ? payload.activityType
      : 'doing',
    title_en: titleEn,
    title_id: titleId,
    detail_en: cleanOptional(payload.detailEn),
    detail_id: cleanOptional(payload.detailId),
    tone: VALID_TONES.has(payload.tone) ? payload.tone : 'cream',
    is_published: Boolean(payload.isPublished),
  };

  const res = payload.id
    ? await updateCurrentlyItem(payload.id, dbPayload)
    : await createCurrentlyItem(dbPayload);

  if (!res.success) {
    return {
      success: false,
      message: res.error ?? 'Gagal menyimpan item Currently.',
    };
  }

  revalidatePath('/');
  revalidatePath('/currently');
  revalidatePath('/admin');
  revalidatePath('/admin/currently');

  return {
    success: true,
    message: payload.id
      ? 'Status Currently berhasil diperbarui.'
      : 'Status Currently berhasil ditambahkan.',
  };
}

export async function toggleCurrentlyPublishAction(
  id: string,
  nextPublished: boolean
): Promise<CurrentlyActionResult> {
  await requireAdminSession();
  const res = await updateCurrentlyItem(id, { is_published: nextPublished });
  if (!res.success) {
    return { success: false, message: res.error ?? 'Gagal mengubah status.' };
  }
  revalidatePath('/');
  revalidatePath('/currently');
  revalidatePath('/admin');
  revalidatePath('/admin/currently');
  return {
    success: true,
    message: nextPublished
      ? 'Status Currently dipublikasikan.'
      : 'Status Currently dipindahkan ke Draft.',
  };
}

export async function deleteCurrentlyAction(
  id: string
): Promise<CurrentlyActionResult> {
  await requireAdminSession();
  const res = await deleteCurrentlyItem(id);
  if (!res.success) {
    return { success: false, message: res.error ?? 'Gagal menghapus item.' };
  }
  revalidatePath('/');
  revalidatePath('/currently');
  revalidatePath('/admin');
  revalidatePath('/admin/currently');
  return { success: true, message: 'Status Currently berhasil dihapus.' };
}