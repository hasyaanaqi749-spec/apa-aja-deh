'use server';

import { revalidatePath } from 'next/cache';
import {
  HOME_SETTING_KEY_MAP,
  type HomeSettingsPayload,
} from '@/lib/supabase/adminHome';
import { requireAdminSession } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';

export interface HomeActionResult {
  success: boolean;
  message: string;
}

function cleanOptional(val: string): string | null {
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isValidOptionalUrl(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function saveHomeSettingsAction(
  payload: HomeSettingsPayload
): Promise<HomeActionResult> {
  const session = await requireAdminSession();
  const supabase = await createClient();

  const { data: adminRow } = await supabase
    .from('admin_users')
    .select('id')
    .eq('user_id', session.userId)
    .maybeSingle();

  if (!adminRow?.id) {
    return { success: false, message: 'Akses admin tidak ditemukan.' };
  }

  if (!isValidOptionalUrl(payload.polaroidImageUrl)) {
    return {
      success: false,
      message: 'URL foto Polaroid Beranda tidak valid.',
    };
  }

  const cleanPhoto = cleanOptional(payload.polaroidImageUrl);

  const entries: Array<{
    settingKey: string;
    valueEn: string | null;
    valueId: string | null;
  }> = [
    {
      settingKey: HOME_SETTING_KEY_MAP.greetingBadge,
      valueEn: cleanOptional(payload.greetingBadge.en),
      valueId: cleanOptional(payload.greetingBadge.id),
    },
    {
      settingKey: HOME_SETTING_KEY_MAP.characterName,
      valueEn: cleanOptional(payload.characterName.en),
      valueId: cleanOptional(payload.characterName.id),
    },
    {
      settingKey: HOME_SETTING_KEY_MAP.nicknameLine,
      valueEn: cleanOptional(payload.nicknameLine.en),
      valueId: cleanOptional(payload.nicknameLine.id),
    },
    {
      settingKey: HOME_SETTING_KEY_MAP.tagline,
      valueEn: cleanOptional(payload.tagline.en),
      valueId: cleanOptional(payload.tagline.id),
    },
    {
      settingKey: HOME_SETTING_KEY_MAP.intro,
      valueEn: cleanOptional(payload.intro.en),
      valueId: cleanOptional(payload.intro.id),
    },
    {
      settingKey: HOME_SETTING_KEY_MAP.polaroidImageUrl,
      valueEn: cleanPhoto,
      valueId: cleanPhoto,
    },
    {
      settingKey: HOME_SETTING_KEY_MAP.polaroidCaption,
      valueEn: cleanOptional(payload.polaroidCaption.en),
      valueId: cleanOptional(payload.polaroidCaption.id),
    },
    {
      settingKey: HOME_SETTING_KEY_MAP.polaroidSubcaption,
      valueEn: cleanOptional(payload.polaroidSubcaption.en),
      valueId: cleanOptional(payload.polaroidSubcaption.id),
    },
    {
      settingKey: HOME_SETTING_KEY_MAP.exploreTitle,
      valueEn: cleanOptional(payload.exploreTitle.en),
      valueId: cleanOptional(payload.exploreTitle.id),
    },
    {
      settingKey: HOME_SETTING_KEY_MAP.exploreSubtitle,
      valueEn: cleanOptional(payload.exploreSubtitle.en),
      valueId: cleanOptional(payload.exploreSubtitle.id),
    },
    {
      settingKey: HOME_SETTING_KEY_MAP.previewTitle,
      valueEn: cleanOptional(payload.previewTitle.en),
      valueId: cleanOptional(payload.previewTitle.id),
    },
    {
      settingKey: HOME_SETTING_KEY_MAP.previewSubtitle,
      valueEn: cleanOptional(payload.previewSubtitle.en),
      valueId: cleanOptional(payload.previewSubtitle.id),
    },
    {
      settingKey: HOME_SETTING_KEY_MAP.ctaPrimary,
      valueEn: cleanOptional(payload.ctaPrimary.en),
      valueId: cleanOptional(payload.ctaPrimary.id),
    },
    {
      settingKey: HOME_SETTING_KEY_MAP.ctaSecondary,
      valueEn: cleanOptional(payload.ctaSecondary.en),
      valueId: cleanOptional(payload.ctaSecondary.id),
    },
  ];

  const allKeys = entries.map((e) => e.settingKey);
  const { data: existingRows, error: fetchError } = await supabase
    .from('site_settings')
    .select('id, setting_key')
    .in('setting_key', allKeys);

  if (fetchError) {
    return { success: false, message: fetchError.message };
  }

  const existingIdByKey = new Map<string, string>();
  for (const row of existingRows ?? []) {
    existingIdByKey.set(row.setting_key, row.id);
  }

  for (const entry of entries) {
    const existingId = existingIdByKey.get(entry.settingKey);
    if (existingId) {
      const { error } = await supabase
        .from('site_settings')
        .update({
          value_en: entry.valueEn,
          value_id: entry.valueId,
          is_public: true,
          updated_by: adminRow.id,
        })
        .eq('id', existingId);
      if (error) return { success: false, message: error.message };
    } else if (entry.valueEn !== null || entry.valueId !== null) {
      const { error } = await supabase.from('site_settings').insert({
        setting_key: entry.settingKey,
        value_en: entry.valueEn,
        value_id: entry.valueId,
        is_public: true,
        updated_by: adminRow.id,
      });
      if (error) return { success: false, message: error.message };
    }
  }

  revalidatePath('/');
  revalidatePath('/admin');
  revalidatePath('/admin/home');
  revalidatePath('/admin/settings');

  return {
    success: true,
    message:
      'Pengaturan Beranda (Home) berhasil disimpan dan langsung aktif di website!',
  };
}