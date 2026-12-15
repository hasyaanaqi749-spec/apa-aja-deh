'use server';

import { revalidatePath } from 'next/cache';
import { requireAdminSession } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';

export interface SaveSettingPayload {
  id?: string;
  settingKey: string;
  valueEn: string;
  valueId: string;
  isPublic: boolean;
}

export interface SettingActionResult {
  success: boolean;
  message: string;
}

const KEY_REGEX = /^[a-z][a-z0-9_]{1,63}$/;

function cleanOptional(val: string): string | null {
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
}

async function getAdminRowId(userId: string): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('admin_users')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();
  return data?.id ?? null;
}

export async function saveSiteSettingAction(
  payload: SaveSettingPayload
): Promise<SettingActionResult> {
  const session = await requireAdminSession();
  const supabase = await createClient();
  const adminId = await getAdminRowId(session.userId);

  if (!adminId) {
    return { success: false, message: 'Akses admin tidak ditemukan.' };
  }

  const settingKey = payload.settingKey.trim().toLowerCase();
  if (!KEY_REGEX.test(settingKey)) {
    return {
      success: false,
      message:
        'Setting Key harus huruf kecil, angka, atau underscore (contoh: site_title, welcome_note).',
    };
  }

  const dbPayload = {
    setting_key: settingKey,
    value_en: cleanOptional(payload.valueEn),
    value_id: cleanOptional(payload.valueId),
    is_public: Boolean(payload.isPublic),
    updated_by: adminId,
  };

  if (payload.id) {
    const { error } = await supabase
      .from('site_settings')
      .update(dbPayload)
      .eq('id', payload.id);

    if (error) return { success: false, message: error.message };
  } else {
    const { error } = await supabase.from('site_settings').insert(dbPayload);
    if (error) return { success: false, message: error.message };
  }

  revalidatePath('/');
  revalidatePath('/admin');
  revalidatePath('/admin/settings');

  return {
    success: true,
    message: `Pengaturan "${settingKey}" berhasil disimpan.`,
  };
}

export async function toggleSettingPublicAction(
  id: string,
  nextPublic: boolean
): Promise<SettingActionResult> {
  const session = await requireAdminSession();
  const supabase = await createClient();
  const adminId = await getAdminRowId(session.userId);

  const { error } = await supabase
    .from('site_settings')
    .update({
      is_public: nextPublic,
      updated_by: adminId,
    })
    .eq('id', id);

  if (error) return { success: false, message: error.message };

  revalidatePath('/');
  revalidatePath('/admin/settings');

  return {
    success: true,
    message: nextPublic
      ? 'Pengaturan diizinkan untuk publik.'
      : 'Pengaturan disembunyikan dari publik.',
  };
}

export async function deleteSiteSettingAction(
  id: string
): Promise<SettingActionResult> {
  await requireAdminSession();
  const supabase = await createClient();

  const { error } = await supabase.from('site_settings').delete().eq('id', id);
  if (error) return { success: false, message: error.message };

  revalidatePath('/');
  revalidatePath('/admin');
  revalidatePath('/admin/settings');

  return { success: true, message: 'Pengaturan berhasil dihapus.' };
}