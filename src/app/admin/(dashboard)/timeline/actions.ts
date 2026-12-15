'use server';

import { revalidatePath } from 'next/cache';
import { requireAdminSession } from '@/lib/supabase/auth';
import {
  createTimelineEvent,
  deleteTimelineEvent,
  updateTimelineEvent,
} from '@/lib/supabase/contentMutations';
import type { PastelTone } from '@/types/content';

export interface SaveTimelinePayload {
  id?: string;
  eventDate: string;
  dateLabelEn: string;
  dateLabelId: string;
  titleEn: string;
  titleId: string;
  descriptionEn: string;
  descriptionId: string;
  memoryId: string;
  tone: PastelTone;
  sortOrder: number;
  isPublished: boolean;
}

export interface TimelineActionResult {
  success: boolean;
  message: string;
}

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

export async function saveTimelineAction(
  payload: SaveTimelinePayload
): Promise<TimelineActionResult> {
  await requireAdminSession();

  const eventDate = payload.eventDate.trim();
  const titleEn = payload.titleEn.trim();
  const titleId = payload.titleId.trim();

  if (!eventDate || !DATE_REGEX.test(eventDate)) {
    return {
      success: false,
      message: 'Tanggal momen (YYYY-MM-DD) wajib diisi.',
    };
  }
  if (!titleEn || !titleId) {
    return {
      success: false,
      message: 'Judul momen (EN & ID) wajib diisi.',
    };
  }

  const dbPayload = {
    event_date: eventDate,
    date_label_en: cleanOptional(payload.dateLabelEn),
    date_label_id: cleanOptional(payload.dateLabelId),
    title_en: titleEn,
    title_id: titleId,
    description_en: cleanOptional(payload.descriptionEn),
    description_id: cleanOptional(payload.descriptionId),
    memory_id: cleanOptional(payload.memoryId),
    tone: VALID_TONES.has(payload.tone) ? payload.tone : 'lavender',
    sort_order: Number.isFinite(payload.sortOrder)
      ? Math.trunc(payload.sortOrder)
      : 0,
    is_published: Boolean(payload.isPublished),
  };

  const res = payload.id
    ? await updateTimelineEvent(payload.id, dbPayload)
    : await createTimelineEvent(dbPayload);

  if (!res.success) {
    return {
      success: false,
      message: res.error ?? 'Gagal menyimpan momen timeline.',
    };
  }

  revalidatePath('/timeline');
  revalidatePath('/admin');
  revalidatePath('/admin/timeline');

  return {
    success: true,
    message: payload.id
      ? 'Momen timeline berhasil diperbarui.'
      : 'Momen timeline berhasil ditambahkan.',
  };
}

export async function toggleTimelinePublishAction(
  id: string,
  nextPublished: boolean
): Promise<TimelineActionResult> {
  await requireAdminSession();
  const res = await updateTimelineEvent(id, { is_published: nextPublished });
  if (!res.success) {
    return { success: false, message: res.error ?? 'Gagal mengubah status.' };
  }
  revalidatePath('/timeline');
  revalidatePath('/admin');
  revalidatePath('/admin/timeline');
  return {
    success: true,
    message: nextPublished
      ? 'Momen timeline dipublikasikan.'
      : 'Momen timeline dipindahkan ke Draft.',
  };
}

export async function deleteTimelineAction(
  id: string
): Promise<TimelineActionResult> {
  await requireAdminSession();
  const res = await deleteTimelineEvent(id);
  if (!res.success) {
    return { success: false, message: res.error ?? 'Gagal menghapus momen.' };
  }
  revalidatePath('/timeline');
  revalidatePath('/admin');
  revalidatePath('/admin/timeline');
  return { success: true, message: 'Momen timeline berhasil dihapus.' };
}