'use server';

import { revalidatePath } from 'next/cache';
import { requireAdminSession } from '@/lib/supabase/auth';
import { upsertCharacterProfile } from '@/lib/supabase/contentMutations';
import type { AdminProfileFormData } from '@/lib/supabase/adminProfile';

export interface SaveProfileResult {
  success: boolean;
  message: string;
  profileId?: string;
}

function cleanText(value: string | undefined | null): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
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

export async function saveProfileAction(
  input: AdminProfileFormData
): Promise<SaveProfileResult> {
  await requireAdminSession();

  const fullName = input.fullName.trim();
  const nickname = input.nickname.trim();
  const avatarUrl = input.avatarUrl.trim();

  if (!fullName) {
    return {
      success: false,
      message: 'Nama lengkap (Full Name) wajib diisi.',
    };
  }

  if (!nickname) {
    return {
      success: false,
      message: 'Nama panggilan (Nickname) wajib diisi.',
    };
  }

  if (avatarUrl && !isValidHttpUrl(avatarUrl)) {
    return {
      success: false,
      message: 'URL foto profil harus diawali http:// atau https://.',
    };
  }

  const sanitizedTraits = input.personalityTraits
    .map((trait, index) => ({
      id: trait.id || `trait-${index + 1}`,
      title: {
        en: trait.title.en.trim(),
        id: trait.title.id.trim(),
      },
      description: {
        en: trait.description.en.trim(),
        id: trait.description.id.trim(),
      },
    }))
    .filter(
      (trait) =>
        trait.title.en ||
        trait.title.id ||
        trait.description.en ||
        trait.description.id
    );

  const sanitizedExtraItems = input.extraDetails
    .map((item, index) => ({
      id: item.id || `extra-${index + 1}`,
      label: {
        en: item.label.en.trim(),
        id: item.label.id.trim(),
      },
      value: {
        en: item.value.en.trim(),
        id: item.value.id.trim(),
      },
    }))
    .filter(
      (item) =>
        item.label.en || item.label.id || item.value.en || item.value.id
    );

  const result = await upsertCharacterProfile({
    id: input.id ?? undefined,
    full_name: fullName,
    nickname,
    avatar_url: avatarUrl || null,
    tagline_en: cleanText(input.taglineEn),
    tagline_id: cleanText(input.taglineId),
    introduction_en: cleanText(input.introductionEn),
    introduction_id: cleanText(input.introductionId),
    bio_en: cleanText(input.bioEn),
    bio_id: cleanText(input.bioId),
    personality_summary_en: cleanText(input.personalitySummaryEn),
    personality_summary_id: cleanText(input.personalitySummaryId),
    personal_background_en: cleanText(input.personalBackgroundEn),
    personal_background_id: cleanText(input.personalBackgroundId),
    mbti: cleanText(input.mbti),
    birthday_label: cleanText(input.birthdayLabel),
    zodiac: cleanText(input.zodiac),
    personality_traits: sanitizedTraits,
    extra_details: {
      roleNoteEn: input.roleNoteEn.trim() || 'Ohyul Kwon · Oniel',
      roleNoteId: input.roleNoteId.trim() || 'Ohyul Kwon · Oniel',
      items: sanitizedExtraItems,
    },
    is_published: Boolean(input.isPublished),
  });

  if (!result.success) {
    return {
      success: false,
      message: result.error ?? 'Gagal menyimpan profil karakter.',
    };
  }

  revalidatePath('/');
  revalidatePath('/about');
  revalidatePath('/admin');
  revalidatePath('/admin/profile');

  return {
    success: true,
    message: input.isPublished
      ? 'Profil berhasil disimpan dan dipublikasikan ke halaman About Me.'
      : 'Profil berhasil disimpan sebagai Draft (tersembunyi dari publik).',
    profileId: result.data?.id,
  };
}