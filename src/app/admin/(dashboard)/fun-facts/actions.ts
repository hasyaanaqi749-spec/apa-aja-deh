'use server';

import { revalidatePath } from 'next/cache';
import { requireAdminSession } from '@/lib/supabase/auth';
import {
  createFunFact,
  deleteFunFact,
  updateFunFact,
} from '@/lib/supabase/contentMutations';
import type { FunFactCategory, PastelTone } from '@/types/content';

export interface SaveFunFactPayload {
  id?: string;
  factEn: string;
  factId: string;
  stickerLabelEn: string;
  stickerLabelId: string;
  category: FunFactCategory;
  tone: PastelTone;
  sortOrder: number;
  isPublished: boolean;
}

export interface FunFactActionResult {
  success: boolean;
  message: string;
}

const VALID_CATEGORIES = new Set(['habit', 'likes', 'quirk', 'other']);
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

export async function saveFunFactAction(
  payload: SaveFunFactPayload
): Promise<FunFactActionResult> {
  await requireAdminSession();

  const factEn = payload.factEn.trim();
  const factId = payload.factId.trim();

  if (!factEn || !factId) {
    return {
      success: false,
      message: 'Teks fun fact (EN & ID) wajib diisi.',
    };
  }

  const dbPayload = {
    fact_en: factEn,
    fact_id: factId,
    sticker_label_en: cleanOptional(payload.stickerLabelEn),
    sticker_label_id: cleanOptional(payload.stickerLabelId),
    category: VALID_CATEGORIES.has(payload.category)
      ? payload.category
      : 'habit',
    tone: VALID_TONES.has(payload.tone) ? payload.tone : 'sage',
    sort_order: Number.isFinite(payload.sortOrder)
      ? Math.trunc(payload.sortOrder)
      : 0,
    is_published: Boolean(payload.isPublished),
  };

  const res = payload.id
    ? await updateFunFact(payload.id, dbPayload)
    : await createFunFact(dbPayload);

  if (!res.success) {
    return {
      success: false,
      message: res.error ?? 'Gagal menyimpan fun fact.',
    };
  }

  revalidatePath('/fun-facts');
  revalidatePath('/admin');
  revalidatePath('/admin/fun-facts');

  return {
    success: true,
    message: payload.id
      ? 'Fun fact berhasil diperbarui.'
      : 'Fun fact berhasil ditambahkan.',
  };
}

export async function toggleFunFactPublishAction(
  id: string,
  nextPublished: boolean
): Promise<FunFactActionResult> {
  await requireAdminSession();
  const res = await updateFunFact(id, { is_published: nextPublished });
  if (!res.success) {
    return { success: false, message: res.error ?? 'Gagal mengubah status.' };
  }
  revalidatePath('/fun-facts');
  revalidatePath('/admin');
  revalidatePath('/admin/fun-facts');
  return {
    success: true,
    message: nextPublished
      ? 'Fun fact dipublikasikan.'
      : 'Fun fact dipindahkan ke Draft.',
  };
}

export async function deleteFunFactAction(
  id: string
): Promise<FunFactActionResult> {
  await requireAdminSession();
  const res = await deleteFunFact(id);
  if (!res.success) {
    return { success: false, message: res.error ?? 'Gagal menghapus fun fact.' };
  }
  revalidatePath('/fun-facts');
  revalidatePath('/admin');
  revalidatePath('/admin/fun-facts');
  return { success: true, message: 'Fun fact berhasil dihapus.' };
}