import { unstable_noStore as noStore } from 'next/cache';
import { createPublicClient } from '@/lib/supabase/public';
import type {
  AboutProfileData,
  CurrentlyActivityType,
  CurrentlyItem,
  FavoriteCategory,
  FavoriteItem,
  FunFactCategory,
  FunFactItem,
  MemoryCategory,
  MemoryItem,
  MoodboardCollection,
  MoodboardFrameSize,
  MoodboardItem,
  MusicPlaylistCategory,
  MusicTrackItem,
  PastelTone,
  PersonalityTrait,
  ProfileExtraDetail,
  TimelineEventItem,
} from '@/types/content';

export interface QueryResult<T> {
  data: T;
  error: string | null;
}

export interface HomeBilingualOverride {
  en: string;
  id: string;
}

export interface HomeContentOverrides {
  greetingBadge: HomeBilingualOverride;
  characterName: HomeBilingualOverride;
  nicknameLine: HomeBilingualOverride;
  tagline: HomeBilingualOverride;
  intro: HomeBilingualOverride;
  polaroidImageUrl: string;
  polaroidCaption: HomeBilingualOverride;
  polaroidSubcaption: HomeBilingualOverride;
  exploreTitle: HomeBilingualOverride;
  exploreSubtitle: HomeBilingualOverride;
  previewTitle: HomeBilingualOverride;
  previewSubtitle: HomeBilingualOverride;
  ctaPrimary: HomeBilingualOverride;
  ctaSecondary: HomeBilingualOverride;
}

const PUBLIC_HOME_SETTING_KEYS = [
  'home_greeting_badge',
  'home_character_name',
  'home_nickname_line',
  'home_tagline',
  'home_intro',
  'home_polaroid_image',
  'home_polaroid_caption',
  'home_polaroid_subcaption',
  'home_explore_title',
  'home_explore_subtitle',
  'home_preview_title',
  'home_preview_subtitle',
  'home_cta_primary',
  'home_cta_secondary',
] as const;

const EMPTY_HOME_OVERRIDES: HomeContentOverrides = {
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

const VALID_TONES: PastelTone[] = [
  'blush',
  'lavender',
  'baby-blue',
  'sage',
  'cream',
];

function toPastelTone(value: unknown, fallback: PastelTone): PastelTone {
  return typeof value === 'string' &&
    VALID_TONES.includes(value as PastelTone)
    ? (value as PastelTone)
    : fallback;
}

function toFavoriteCategory(value: unknown): FavoriteCategory {
  const valid: FavoriteCategory[] = [
    'music',
    'movie',
    'series',
    'anime',
    'book',
    'game',
    'hobby',
    'other',
  ];
  return typeof value === 'string' && valid.includes(value as FavoriteCategory)
    ? (value as FavoriteCategory)
    : 'other';
}

function toMoodboardCollection(value: unknown): MoodboardCollection {
  const valid: MoodboardCollection[] = [
    'cozy-desk',
    'pastel-skies',
    'soft-wardrobe',
    'cafe-moments',
    'other',
  ];
  return typeof value === 'string' &&
    valid.includes(value as MoodboardCollection)
    ? (value as MoodboardCollection)
    : 'other';
}

function toFrameSize(value: unknown): MoodboardFrameSize {
  const valid: MoodboardFrameSize[] = ['portrait', 'landscape', 'square'];
  return typeof value === 'string' &&
    valid.includes(value as MoodboardFrameSize)
    ? (value as MoodboardFrameSize)
    : 'square';
}

function toPlaylistCategory(value: unknown): MusicPlaylistCategory {
  const valid: MusicPlaylistCategory[] = [
    'morning-tea',
    'late-night',
    'rainy-day',
    'sunny-walk',
    'other',
  ];
  return typeof value === 'string' &&
    valid.includes(value as MusicPlaylistCategory)
    ? (value as MusicPlaylistCategory)
    : 'other';
}

function toMemoryCategory(value: unknown): MemoryCategory {
  const valid: MemoryCategory[] = [
    'everyday',
    'friends',
    'travel',
    'milestones',
    'other',
  ];
  return typeof value === 'string' && valid.includes(value as MemoryCategory)
    ? (value as MemoryCategory)
    : 'everyday';
}

function toFunFactCategory(value: unknown): FunFactCategory {
  const valid: FunFactCategory[] = ['habit', 'likes', 'quirk', 'other'];
  return typeof value === 'string' && valid.includes(value as FunFactCategory)
    ? (value as FunFactCategory)
    : 'habit';
}

function toCurrentlyType(value: unknown): CurrentlyActivityType {
  const valid: CurrentlyActivityType[] = [
    'listening',
    'watching',
    'reading',
    'doing',
    'feeling',
  ];
  return typeof value === 'string' &&
    valid.includes(value as CurrentlyActivityType)
    ? (value as CurrentlyActivityType)
    : 'doing';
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

function parseExtraDetails(raw: unknown): ProfileExtraDetail[] {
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

export async function getPublicHomeSettings(): Promise<
  QueryResult<HomeContentOverrides>
> {
  noStore();
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from('site_settings')
      .select('setting_key, value_en, value_id')
      .eq('is_public', true)
      .in('setting_key', [...PUBLIC_HOME_SETTING_KEYS]);

    if (error) {
      return { data: EMPTY_HOME_OVERRIDES, error: error.message };
    }

    const byKey = new Map<string, HomeBilingualOverride>();
    for (const row of data ?? []) {
      byKey.set(row.setting_key, {
        en: typeof row.value_en === 'string' ? row.value_en.trim() : '',
        id: typeof row.value_id === 'string' ? row.value_id.trim() : '',
      });
    }

    const pick = (key: string): HomeBilingualOverride =>
      byKey.get(key) ?? { en: '', id: '' };

    const polaroid = byKey.get('home_polaroid_image');

    return {
      data: {
        greetingBadge: pick('home_greeting_badge'),
        characterName: pick('home_character_name'),
        nicknameLine: pick('home_nickname_line'),
        tagline: pick('home_tagline'),
        intro: pick('home_intro'),
        polaroidImageUrl: polaroid?.en || polaroid?.id || '',
        polaroidCaption: pick('home_polaroid_caption'),
        polaroidSubcaption: pick('home_polaroid_subcaption'),
        exploreTitle: pick('home_explore_title'),
        exploreSubtitle: pick('home_explore_subtitle'),
        previewTitle: pick('home_preview_title'),
        previewSubtitle: pick('home_preview_subtitle'),
        ctaPrimary: pick('home_cta_primary'),
        ctaSecondary: pick('home_cta_secondary'),
      },
      error: null,
    };
  } catch (err) {
    return {
      data: EMPTY_HOME_OVERRIDES,
      error:
        err instanceof Error ? err.message : 'Failed to load home settings.',
    };
  }
}

export async function getPublicAboutProfile(): Promise<
  QueryResult<AboutProfileData | null>
> {
  noStore();
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from('character_profile')
      .select('*')
      .eq('is_published', true)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      return { data: null, error: error.message };
    }
    if (!data) {
      return { data: null, error: null };
    }

    const extraObj =
      data.extra_details &&
      typeof data.extra_details === 'object' &&
      !Array.isArray(data.extra_details)
        ? (data.extra_details as Record<string, unknown>)
        : {};

    const profile: AboutProfileData = {
      fullName: data.full_name ?? 'Ohyul Kwon',
      nickname: data.nickname ?? 'Oniel',
      avatarUrl: data.avatar_url ?? null,
      tagline: {
        en: data.tagline_en ?? '',
        id: data.tagline_id ?? data.tagline_en ?? '',
      },
      introduction: {
        en: data.introduction_en ?? data.bio_en ?? '',
        id: data.introduction_id ?? data.bio_id ?? '',
      },
      personalDescription: {
        en: data.bio_en ?? '',
        id: data.bio_id ?? data.bio_en ?? '',
      },
      personalitySummary: {
        en: data.personality_summary_en ?? '',
        id: data.personality_summary_id ?? data.personality_summary_en ?? '',
      },
      personalityTraits: parseTraits(data.personality_traits),
      personalBackground: {
        en: data.personal_background_en ?? '',
        id: data.personal_background_id ?? data.personal_background_en ?? '',
      },
      quickFacts: {
        birthday: {
          en: data.birthday_label ?? '-',
          id: data.birthday_label ?? '-',
        },
        mbti: {
          en: data.mbti ?? '-',
          id: data.mbti ?? '-',
        },
        zodiac: {
          en: data.zodiac ?? '-',
          id: data.zodiac ?? '-',
        },
        roleNote: {
          en:
            typeof extraObj.roleNoteEn === 'string'
              ? extraObj.roleNoteEn
              : 'Ohyul Kwon · Oniel',
          id:
            typeof extraObj.roleNoteId === 'string'
              ? extraObj.roleNoteId
              : 'Ohyul Kwon · Oniel',
        },
      },
      extraDetails: parseExtraDetails(
        Array.isArray(data.extra_details)
          ? data.extra_details
          : extraObj.items
      ),
    };

    return { data: profile, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Failed to load profile.',
    };
  }
}

export async function getPublicFavorites(): Promise<
  QueryResult<FavoriteItem[]>
> {
  noStore();
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from('favorites')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      return { data: [], error: error.message };
    }

    const mapped: FavoriteItem[] = (data ?? []).map((row) => ({
      id: row.id,
      category: toFavoriteCategory(row.category),
      title: row.title,
      creatorOrArtist: row.creator_or_artist ?? null,
      note: {
        en: row.note_en ?? '',
        id: row.note_id ?? row.note_en ?? '',
      },
      coverImageUrl: row.cover_image_url ?? null,
      externalLink: row.external_link ?? null,
      isFeaturedMusic: Boolean(row.is_featured_music),
      sortOrder: row.sort_order ?? 0,
    }));

    return { data: mapped, error: null };
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err.message : 'Failed to load favorites.',
    };
  }
}

export async function getPublicMusicTracks(): Promise<
  QueryResult<MusicTrackItem[]>
> {
  noStore();
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from('favorites')
      .select('*')
      .eq('is_published', true)
      .eq('category', 'music')
      .order('is_featured_music', { ascending: false })
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      return { data: [], error: error.message };
    }

    const mapped: MusicTrackItem[] = (data ?? []).map((row) => ({
      id: row.id,
      title: row.title,
      artist: row.creator_or_artist ?? '-',
      albumOrRelease: row.album_or_release ?? null,
      playlistCategory: toPlaylistCategory(row.playlist_category),
      note: {
        en: row.note_en ?? '',
        id: row.note_id ?? row.note_en ?? '',
      },
      artworkUrl: row.cover_image_url ?? null,
      platformName: row.platform_name ?? null,
      externalLink: row.external_link ?? null,
      isFeatured: Boolean(row.is_featured_music),
      tone: toPastelTone(row.tone, 'lavender'),
      sortOrder: row.sort_order ?? 0,
    }));

    return { data: mapped, error: null };
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err.message : 'Failed to load music.',
    };
  }
}

export async function getPublicMoodboard(): Promise<
  QueryResult<MoodboardItem[]>
> {
  noStore();
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from('moodboard_items')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      return { data: [], error: error.message };
    }

    const mapped: MoodboardItem[] = (data ?? []).map((row) => ({
      id: row.id,
      title: {
        en: row.title_en ?? row.title ?? '',
        id: row.title_id ?? row.title ?? '',
      },
      caption: {
        en: row.caption_en ?? '',
        id: row.caption_id ?? row.caption_en ?? '',
      },
      imageUrl: row.image_url || null,
      collection: toMoodboardCollection(row.collection),
      paletteTone: toPastelTone(row.palette_tone, 'blush'),
      frameSize: toFrameSize(row.frame_size),
      sortOrder: row.sort_order ?? 0,
    }));

    return { data: mapped, error: null };
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err.message : 'Failed to load moodboard.',
    };
  }
}

export async function getPublicMemories(): Promise<QueryResult<MemoryItem[]>> {
  noStore();
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from('memories')
      .select('*')
      .eq('is_published', true)
      .order('memory_date', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false });

    if (error) {
      return { data: [], error: error.message };
    }

    const mapped: MemoryItem[] = (data ?? []).map((row) => ({
      id: row.id,
      title: {
        en: row.title_en,
        id: row.title_id,
      },
      story: {
        en: row.story_en,
        id: row.story_id,
      },
      dateLabel: {
        en: row.date_label_en ?? row.memory_date ?? '-',
        id: row.date_label_id ?? row.memory_date ?? '-',
      },
      location: row.location ?? null,
      photoUrl: row.photo_url ?? null,
      category: toMemoryCategory(row.category),
      tone: toPastelTone(row.tone, 'blush'),
    }));

    return { data: mapped, error: null };
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err.message : 'Failed to load memories.',
    };
  }
}

export async function getPublicFunFacts(): Promise<
  QueryResult<FunFactItem[]>
> {
  noStore();
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from('fun_facts')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      return { data: [], error: error.message };
    }

    const mapped: FunFactItem[] = (data ?? []).map((row) => ({
      id: row.id,
      fact: {
        en: row.fact_en,
        id: row.fact_id,
      },
      stickerLabel: {
        en: row.sticker_label_en ?? row.sticker_label ?? 'Fun Fact',
        id: row.sticker_label_id ?? row.sticker_label ?? 'Fakta Unik',
      },
      category: toFunFactCategory(row.category),
      tone: toPastelTone(row.tone, 'sage'),
      sortOrder: row.sort_order ?? 0,
    }));

    return { data: mapped, error: null };
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err.message : 'Failed to load fun facts.',
    };
  }
}

export async function getPublicCurrentlyItems(): Promise<
  QueryResult<CurrentlyItem[]>
> {
  noStore();
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from('currently_items')
      .select('*')
      .eq('is_published', true)
      .order('updated_at', { ascending: false });

    if (error) {
      return { data: [], error: error.message };
    }

    const mapped: CurrentlyItem[] = (data ?? []).map((row) => ({
      id: row.id,
      activityType: toCurrentlyType(row.activity_type),
      title: {
        en: row.title_en,
        id: row.title_id,
      },
      detail: {
        en: row.detail_en ?? '',
        id: row.detail_id ?? row.detail_en ?? '',
      },
      tone: toPastelTone(row.tone, 'cream'),
    }));

    return { data: mapped, error: null };
  } catch (err) {
    return {
      data: [],
      error:
        err instanceof Error ? err.message : 'Failed to load currently items.',
    };
  }
}

export async function getPublicTimelineEvents(): Promise<
  QueryResult<TimelineEventItem[]>
> {
  noStore();
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from('timeline_events')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('event_date', { ascending: true });

    if (error) {
      return { data: [], error: error.message };
    }

    const mapped: TimelineEventItem[] = (data ?? []).map((row) => {
      const linkedId =
        typeof row.memory_id === 'string' && row.memory_id.trim().length > 0
          ? row.memory_id.trim()
          : null;

      return {
        id: row.id,
        dateLabel: {
          en: row.date_label_en ?? row.date_label ?? row.event_date,
          id: row.date_label_id ?? row.date_label ?? row.event_date,
        },
        title: {
          en: row.title_en,
          id: row.title_id,
        },
        description: {
          en: row.description_en ?? '',
          id: row.description_id ?? row.description_en ?? '',
        },
        hasLinkedMemory: Boolean(linkedId),
        linkedMemoryId: linkedId,
        tone: toPastelTone(row.tone, 'lavender'),
        sortOrder: row.sort_order ?? 0,
      };
    });

    return { data: mapped, error: null };
  } catch (err) {
    return {
      data: [],
      error:
        err instanceof Error ? err.message : 'Failed to load timeline events.',
    };
  }
}