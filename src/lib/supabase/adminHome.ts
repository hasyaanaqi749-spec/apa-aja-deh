import { requireAdminSession } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';

export interface BilingualField {
  en: string;
  id: string;
}

export interface HomeSettingsPayload {
  greetingBadge: BilingualField;
  characterName: BilingualField;
  nicknameLine: BilingualField;
  tagline: BilingualField;
  intro: BilingualField;
  polaroidImageUrl: string;
  polaroidCaption: BilingualField;
  polaroidSubcaption: BilingualField;
  exploreTitle: BilingualField;
  exploreSubtitle: BilingualField;
  previewTitle: BilingualField;
  previewSubtitle: BilingualField;
  ctaPrimary: BilingualField;
  ctaSecondary: BilingualField;
}

export const HOME_SETTING_KEY_MAP = {
  greetingBadge: 'home_greeting_badge',
  characterName: 'home_character_name',
  nicknameLine: 'home_nickname_line',
  tagline: 'home_tagline',
  intro: 'home_intro',
  polaroidImageUrl: 'home_polaroid_image',
  polaroidCaption: 'home_polaroid_caption',
  polaroidSubcaption: 'home_polaroid_subcaption',
  exploreTitle: 'home_explore_title',
  exploreSubtitle: 'home_explore_subtitle',
  previewTitle: 'home_preview_title',
  previewSubtitle: 'home_preview_subtitle',
  ctaPrimary: 'home_cta_primary',
  ctaSecondary: 'home_cta_secondary',
} as const;

export const EMPTY_HOME_SETTINGS: HomeSettingsPayload = {
  greetingBadge: { en: '', id: '' },
  characterName: { en: '', id: '' },
  nicknameLine: { en: '', id: '' },
  tagline: { en: '', id: '' },
  intro: { en: '', id: '' },
  polaroidImageUrl: '',
  polaroidCaption: { en: '', id: '' },
  polaroidSubcaption: { en: '', id: '' },
  exploreTitle: { en: '', id: '' },
  exploreSubtitle: { en: '', id: '' },
  previewTitle: { en: '', id: '' },
  previewSubtitle: { en: '', id: '' },
  ctaPrimary: { en: '', id: '' },
  ctaSecondary: { en: '', id: '' },
};

export async function getAdminHomeSettings(): Promise<{
  settings: HomeSettingsPayload;
  error: string | null;
}> {
  await requireAdminSession();
  const supabase = await createClient();

  const keys = Object.values(HOME_SETTING_KEY_MAP);
  const { data, error } = await supabase
    .from('site_settings')
    .select('setting_key, value_en, value_id')
    .in('setting_key', keys);

  if (error) {
    return { settings: EMPTY_HOME_SETTINGS, error: error.message };
  }

  const byKey = new Map<string, { en: string; id: string }>();
  for (const row of data ?? []) {
    byKey.set(row.setting_key, {
      en: row.value_en ?? '',
      id: row.value_id ?? '',
    });
  }

  const pick = (key: string): BilingualField =>
    byKey.get(key) ?? { en: '', id: '' };

  const polaroid = byKey.get(HOME_SETTING_KEY_MAP.polaroidImageUrl);

  return {
    settings: {
      greetingBadge: pick(HOME_SETTING_KEY_MAP.greetingBadge),
      characterName: pick(HOME_SETTING_KEY_MAP.characterName),
      nicknameLine: pick(HOME_SETTING_KEY_MAP.nicknameLine),
      tagline: pick(HOME_SETTING_KEY_MAP.tagline),
      intro: pick(HOME_SETTING_KEY_MAP.intro),
      polaroidImageUrl: polaroid?.en || polaroid?.id || '',
      polaroidCaption: pick(HOME_SETTING_KEY_MAP.polaroidCaption),
      polaroidSubcaption: pick(HOME_SETTING_KEY_MAP.polaroidSubcaption),
      exploreTitle: pick(HOME_SETTING_KEY_MAP.exploreTitle),
      exploreSubtitle: pick(HOME_SETTING_KEY_MAP.exploreSubtitle),
      previewTitle: pick(HOME_SETTING_KEY_MAP.previewTitle),
      previewSubtitle: pick(HOME_SETTING_KEY_MAP.previewSubtitle),
      ctaPrimary: pick(HOME_SETTING_KEY_MAP.ctaPrimary),
      ctaSecondary: pick(HOME_SETTING_KEY_MAP.ctaSecondary),
    },
    error: null,
  };
}