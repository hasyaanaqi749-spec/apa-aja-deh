export interface BilingualText {
  en: string;
  id: string;
}

export interface ProfileExtraDetail {
  id: string;
  label: BilingualText;
  value: BilingualText;
}

export interface PersonalityTrait {
  id: string;
  title: BilingualText;
  description: BilingualText;
}

export interface AboutProfileData {
  fullName: string;
  nickname: string;
  avatarUrl: string | null;
  tagline: BilingualText;
  introduction: BilingualText;
  personalDescription: BilingualText;
  personalitySummary: BilingualText;
  personalityTraits: PersonalityTrait[];
  personalBackground: BilingualText;
  quickFacts: {
    birthday: BilingualText;
    mbti: BilingualText;
    zodiac: BilingualText;
    roleNote: BilingualText;
  };
  extraDetails: ProfileExtraDetail[];
}

export type FavoriteCategory =
  | 'music'
  | 'movie'
  | 'series'
  | 'anime'
  | 'book'
  | 'game'
  | 'hobby'
  | 'other';

export interface FavoriteItem {
  id: string;
  category: FavoriteCategory;
  title: string;
  creatorOrArtist: string | null;
  note: BilingualText;
  coverImageUrl: string | null;
  externalLink: string | null;
  isFeaturedMusic: boolean;
  sortOrder: number;
}

export type PastelTone = 'blush' | 'lavender' | 'baby-blue' | 'sage' | 'cream';

export type MoodboardCollection =
  | 'cozy-desk'
  | 'pastel-skies'
  | 'soft-wardrobe'
  | 'cafe-moments'
  | 'other';

export type MoodboardFrameSize = 'portrait' | 'landscape' | 'square';

export interface MoodboardItem {
  id: string;
  title: BilingualText;
  caption: BilingualText;
  imageUrl: string | null;
  collection: MoodboardCollection;
  paletteTone: PastelTone;
  frameSize: MoodboardFrameSize;
  sortOrder: number;
}

export type MusicPlaylistCategory =
  | 'morning-tea'
  | 'late-night'
  | 'rainy-day'
  | 'sunny-walk'
  | 'other';

export interface MusicTrackItem {
  id: string;
  title: string;
  artist: string;
  albumOrRelease: string | null;
  playlistCategory: MusicPlaylistCategory;
  note: BilingualText;
  artworkUrl: string | null;
  platformName: string | null;
  externalLink: string | null;
  isFeatured: boolean;
  tone: PastelTone;
  sortOrder: number;
}

export type MemoryCategory =
  | 'everyday'
  | 'friends'
  | 'travel'
  | 'milestones'
  | 'other';

export interface MemoryItem {
  id: string;
  title: BilingualText;
  story: BilingualText;
  dateLabel: BilingualText;
  location: string | null;
  photoUrl: string | null;
  category: MemoryCategory;
  tone: PastelTone;
}

export type FunFactCategory = 'habit' | 'likes' | 'quirk' | 'other';

export interface FunFactItem {
  id: string;
  fact: BilingualText;
  stickerLabel: BilingualText;
  category: FunFactCategory;
  tone: PastelTone;
  sortOrder: number;
}

export type CurrentlyActivityType =
  | 'listening'
  | 'watching'
  | 'reading'
  | 'doing'
  | 'feeling';

export interface CurrentlyItem {
  id: string;
  activityType: CurrentlyActivityType;
  title: BilingualText;
  detail: BilingualText;
  tone: PastelTone;
}

export interface TimelineEventItem {
  id: string;
  dateLabel: BilingualText;
  title: BilingualText;
  description: BilingualText;
  hasLinkedMemory: boolean;
  linkedMemoryId?: string | null;
  tone: PastelTone;
  sortOrder: number;
}