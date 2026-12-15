import { requireAdminSession } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';
import type { PersonalityTrait, ProfileExtraDetail } from '@/types/content';

export interface AdminProfileFormData {
  id: string | null;
  fullName: string;
  nickname: string;
  avatarUrl: string;
  taglineEn: string;
  taglineId: string;
  introductionEn: string;
  introductionId: string;
  bioEn: string;
  bioId: string;
  personalitySummaryEn: string;
  personalitySummaryId: string;
  personalBackgroundEn: string;
  personalBackgroundId: string;
  mbti: string;
  birthdayLabel: string;
  zodiac: string;
  roleNoteEn: string;
  roleNoteId: string;
  personalityTraits: PersonalityTrait[];
  extraDetails: ProfileExtraDetail[];
  isPublished: boolean;
  updatedAt: string | null;
}

function parseTraits(raw: unknown): PersonalityTrait[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === 'object' && item !== null
    )
    .map((item, idx) => {
      const title = (item.title as Record<string, unknown> | undefined) ?? {};
      const desc =
        (item.description as Record<string, unknown> | undefined) ?? {};
      return {
        id: typeof item.id === 'string' ? item.id : `trait-${idx + 1}`,
        title: {
          en: typeof title.en === 'string' ? title.en : '',
          id: typeof title.id === 'string' ? title.id : '',
        },
        description: {
          en: typeof desc.en === 'string' ? desc.en : '',
          id: typeof desc.id === 'string' ? desc.id : '',
        },
      };
    });
}

function parseExtraItems(raw: unknown): ProfileExtraDetail[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === 'object' && item !== null
    )
    .map((item, idx) => {
      const label = (item.label as Record<string, unknown> | undefined) ?? {};
      const value = (item.value as Record<string, unknown> | undefined) ?? {};
      return {
        id: typeof item.id === 'string' ? item.id : `extra-${idx + 1}`,
        label: {
          en: typeof label.en === 'string' ? label.en : '',
          id: typeof label.id === 'string' ? label.id : '',
        },
        value: {
          en: typeof value.en === 'string' ? value.en : '',
          id: typeof value.id === 'string' ? value.id : '',
        },
      };
    });
}

export async function getAdminProfileForEdit(): Promise<{
  profile: AdminProfileFormData;
  exists: boolean;
  error: string | null;
}> {
  await requireAdminSession();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('character_profile')
    .select('*')
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return {
      exists: false,
      error: error.message,
      profile: {
        id: null,
        fullName: 'Ohyul Kwon',
        nickname: 'Oniel',
        avatarUrl: '',
        taglineEn: '',
        taglineId: '',
        introductionEn: '',
        introductionId: '',
        bioEn: '',
        bioId: '',
        personalitySummaryEn: '',
        personalitySummaryId: '',
        personalBackgroundEn: '',
        personalBackgroundId: '',
        mbti: '',
        birthdayLabel: '',
        zodiac: '',
        roleNoteEn: 'Ohyul Kwon · Oniel',
        roleNoteId: 'Ohyul Kwon · Oniel',
        personalityTraits: [],
        extraDetails: [],
        isPublished: false,
        updatedAt: null,
      },
    };
  }

  if (!data) {
    return {
      exists: false,
      error: null,
      profile: {
        id: null,
        fullName: 'Ohyul Kwon',
        nickname: 'Oniel',
        avatarUrl: '',
        taglineEn: '',
        taglineId: '',
        introductionEn: '',
        introductionId: '',
        bioEn: '',
        bioId: '',
        personalitySummaryEn: '',
        personalitySummaryId: '',
        personalBackgroundEn: '',
        personalBackgroundId: '',
        mbti: '',
        birthdayLabel: '',
        zodiac: '',
        roleNoteEn: 'Ohyul Kwon · Oniel',
        roleNoteId: 'Ohyul Kwon · Oniel',
        personalityTraits: [],
        extraDetails: [],
        isPublished: false,
        updatedAt: null,
      },
    };
  }

  const extraObj =
    data.extra_details &&
    typeof data.extra_details === 'object' &&
    !Array.isArray(data.extra_details)
      ? (data.extra_details as Record<string, unknown>)
      : {};

  return {
    exists: true,
    error: null,
    profile: {
      id: data.id,
      fullName: data.full_name ?? '',
      nickname: data.nickname ?? '',
      avatarUrl: data.avatar_url ?? '',
      taglineEn: data.tagline_en ?? '',
      taglineId: data.tagline_id ?? '',
      introductionEn: data.introduction_en ?? '',
      introductionId: data.introduction_id ?? '',
      bioEn: data.bio_en ?? '',
      bioId: data.bio_id ?? '',
      personalitySummaryEn: data.personality_summary_en ?? '',
      personalitySummaryId: data.personality_summary_id ?? '',
      personalBackgroundEn: data.personal_background_en ?? '',
      personalBackgroundId: data.personal_background_id ?? '',
      mbti: data.mbti ?? '',
      birthdayLabel: data.birthday_label ?? '',
      zodiac: data.zodiac ?? '',
      roleNoteEn:
        typeof extraObj.roleNoteEn === 'string'
          ? extraObj.roleNoteEn
          : 'Ohyul Kwon · Oniel',
      roleNoteId:
        typeof extraObj.roleNoteId === 'string'
          ? extraObj.roleNoteId
          : 'Ohyul Kwon · Oniel',
      personalityTraits: parseTraits(data.personality_traits),
      extraDetails: parseExtraItems(
        Array.isArray(data.extra_details) ? data.extra_details : extraObj.items
      ),
      isPublished: Boolean(data.is_published),
      updatedAt: data.updated_at ?? null,
    },
  };
}