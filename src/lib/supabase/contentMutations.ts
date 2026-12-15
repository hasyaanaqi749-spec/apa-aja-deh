import { createClient } from '@/lib/supabase/server';

export interface ActionResult<T = null> {
  success: boolean;
  data?: T;
  error?: string;
}

async function getVerifiedAdminContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase: null, adminId: null, error: 'Silakan login sebagai admin.' };
  }

  const { data: adminRow, error } = await supabase
    .from('admin_users')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error || !adminRow) {
    return {
      supabase: null,
      adminId: null,
      error: 'Akses ditolak. Akun ini bukan admin.',
    };
  }

  return { supabase, adminId: adminRow.id as string, error: null };
}

// ---------- ABOUT ME (character_profile) ----------
export interface ProfileInput {
  id?: string;
  full_name: string;
  nickname: string;
  tagline_en?: string | null;
  tagline_id?: string | null;
  introduction_en?: string | null;
  introduction_id?: string | null;
  bio_en?: string | null;
  bio_id?: string | null;
  personality_summary_en?: string | null;
  personality_summary_id?: string | null;
  personality_traits?: unknown[];
  personal_background_en?: string | null;
  personal_background_id?: string | null;
  mbti?: string | null;
  birthday_label?: string | null;
  zodiac?: string | null;
  avatar_url?: string | null;
  extra_details?: Record<string, unknown>;
  is_published: boolean;
}

export async function upsertCharacterProfile(
  input: ProfileInput
): Promise<ActionResult<{ id: string }>> {
  const { supabase, adminId, error } = await getVerifiedAdminContext();
  if (!supabase || !adminId) {
    return { success: false, error: error ?? 'Unauthorized' };
  }

  const payload = {
    ...input,
    updated_by: adminId,
  };

  const query = input.id
    ? supabase.from('character_profile').update(payload).eq('id', input.id)
    : supabase.from('character_profile').insert(payload);

  const { data, error: dbError } = await query.select('id').single();

  if (dbError) {
    return { success: false, error: dbError.message };
  }
  return { success: true, data: { id: data.id } };
}

// ---------- FAVORITES & MUSIC CORNER (favorites) ----------
export interface FavoriteInput {
  category: string;
  title: string;
  creator_or_artist?: string | null;
  album_or_release?: string | null;
  playlist_category?: string | null;
  platform_name?: string | null;
  note_en?: string | null;
  note_id?: string | null;
  cover_image_url?: string | null;
  external_link?: string | null;
  is_featured_music?: boolean;
  tone?: string;
  sort_order?: number;
  is_published: boolean;
}

export async function createFavorite(
  input: FavoriteInput
): Promise<ActionResult<{ id: string }>> {
  const { supabase, adminId, error } = await getVerifiedAdminContext();
  if (!supabase || !adminId) {
    return { success: false, error: error ?? 'Unauthorized' };
  }

  const { data, error: dbError } = await supabase
    .from('favorites')
    .insert({ ...input, created_by: adminId })
    .select('id')
    .single();

  if (dbError) return { success: false, error: dbError.message };
  return { success: true, data: { id: data.id } };
}

export async function updateFavorite(
  id: string,
  input: Partial<FavoriteInput>
): Promise<ActionResult> {
  const { supabase, error } = await getVerifiedAdminContext();
  if (!supabase) return { success: false, error: error ?? 'Unauthorized' };

  const { error: dbError } = await supabase
    .from('favorites')
    .update(input)
    .eq('id', id);

  if (dbError) return { success: false, error: dbError.message };
  return { success: true };
}

export async function deleteFavorite(id: string): Promise<ActionResult> {
  const { supabase, error } = await getVerifiedAdminContext();
  if (!supabase) return { success: false, error: error ?? 'Unauthorized' };

  const { error: dbError } = await supabase
    .from('favorites')
    .delete()
    .eq('id', id);

  if (dbError) return { success: false, error: dbError.message };
  return { success: true };
}

// ---------- MOODBOARD (moodboard_items) ----------
export interface MoodboardInput {
  title_en: string;
  title_id: string;
  caption_en?: string | null;
  caption_id?: string | null;
  image_url: string;
  collection: string;
  palette_tone: string;
  frame_size: string;
  sort_order?: number;
  is_published: boolean;
}

export async function createMoodboardItem(
  input: MoodboardInput
): Promise<ActionResult<{ id: string }>> {
  const { supabase, adminId, error } = await getVerifiedAdminContext();
  if (!supabase || !adminId) {
    return { success: false, error: error ?? 'Unauthorized' };
  }

  const { data, error: dbError } = await supabase
    .from('moodboard_items')
    .insert({ ...input, title: input.title_en, created_by: adminId })
    .select('id')
    .single();

  if (dbError) return { success: false, error: dbError.message };
  return { success: true, data: { id: data.id } };
}

export async function updateMoodboardItem(
  id: string,
  input: Partial<MoodboardInput>
): Promise<ActionResult> {
  const { supabase, error } = await getVerifiedAdminContext();
  if (!supabase) return { success: false, error: error ?? 'Unauthorized' };

  const { error: dbError } = await supabase
    .from('moodboard_items')
    .update(input)
    .eq('id', id);

  if (dbError) return { success: false, error: dbError.message };
  return { success: true };
}

export async function deleteMoodboardItem(id: string): Promise<ActionResult> {
  const { supabase, error } = await getVerifiedAdminContext();
  if (!supabase) return { success: false, error: error ?? 'Unauthorized' };

  const { error: dbError } = await supabase
    .from('moodboard_items')
    .delete()
    .eq('id', id);

  if (dbError) return { success: false, error: dbError.message };
  return { success: true };
}

// ---------- LITTLE MEMORIES (memories) ----------
export interface MemoryInput {
  title_en: string;
  title_id: string;
  story_en: string;
  story_id: string;
  memory_date?: string | null;
  date_label_en?: string | null;
  date_label_id?: string | null;
  location?: string | null;
  photo_url?: string | null;
  category: string;
  tone: string;
  is_published: boolean;
}

export async function createMemory(
  input: MemoryInput
): Promise<ActionResult<{ id: string }>> {
  const { supabase, adminId, error } = await getVerifiedAdminContext();
  if (!supabase || !adminId) {
    return { success: false, error: error ?? 'Unauthorized' };
  }

  const { data, error: dbError } = await supabase
    .from('memories')
    .insert({ ...input, created_by: adminId })
    .select('id')
    .single();

  if (dbError) return { success: false, error: dbError.message };
  return { success: true, data: { id: data.id } };
}

export async function updateMemory(
  id: string,
  input: Partial<MemoryInput>
): Promise<ActionResult> {
  const { supabase, error } = await getVerifiedAdminContext();
  if (!supabase) return { success: false, error: error ?? 'Unauthorized' };

  const { error: dbError } = await supabase
    .from('memories')
    .update(input)
    .eq('id', id);

  if (dbError) return { success: false, error: dbError.message };
  return { success: true };
}

export async function deleteMemory(id: string): Promise<ActionResult> {
  const { supabase, error } = await getVerifiedAdminContext();
  if (!supabase) return { success: false, error: error ?? 'Unauthorized' };

  const { error: dbError } = await supabase
    .from('memories')
    .delete()
    .eq('id', id);

  if (dbError) return { success: false, error: dbError.message };
  return { success: true };
}

// ---------- FUN FACTS (fun_facts) ----------
export interface FunFactInput {
  fact_en: string;
  fact_id: string;
  sticker_label_en?: string | null;
  sticker_label_id?: string | null;
  category: string;
  tone: string;
  sort_order?: number;
  is_published: boolean;
}

export async function createFunFact(
  input: FunFactInput
): Promise<ActionResult<{ id: string }>> {
  const { supabase, adminId, error } = await getVerifiedAdminContext();
  if (!supabase || !adminId) {
    return { success: false, error: error ?? 'Unauthorized' };
  }

  const { data, error: dbError } = await supabase
    .from('fun_facts')
    .insert({ ...input, created_by: adminId })
    .select('id')
    .single();

  if (dbError) return { success: false, error: dbError.message };
  return { success: true, data: { id: data.id } };
}

export async function updateFunFact(
  id: string,
  input: Partial<FunFactInput>
): Promise<ActionResult> {
  const { supabase, error } = await getVerifiedAdminContext();
  if (!supabase) return { success: false, error: error ?? 'Unauthorized' };

  const { error: dbError } = await supabase
    .from('fun_facts')
    .update(input)
    .eq('id', id);

  if (dbError) return { success: false, error: dbError.message };
  return { success: true };
}

export async function deleteFunFact(id: string): Promise<ActionResult> {
  const { supabase, error } = await getVerifiedAdminContext();
  if (!supabase) return { success: false, error: error ?? 'Unauthorized' };

  const { error: dbError } = await supabase
    .from('fun_facts')
    .delete()
    .eq('id', id);

  if (dbError) return { success: false, error: dbError.message };
  return { success: true };
}

// ---------- CURRENTLY (currently_items) ----------
export interface CurrentlyInput {
  activity_type: string;
  title_en: string;
  title_id: string;
  detail_en?: string | null;
  detail_id?: string | null;
  tone: string;
  is_published: boolean;
}

export async function createCurrentlyItem(
  input: CurrentlyInput
): Promise<ActionResult<{ id: string }>> {
  const { supabase, adminId, error } = await getVerifiedAdminContext();
  if (!supabase || !adminId) {
    return { success: false, error: error ?? 'Unauthorized' };
  }

  const { data, error: dbError } = await supabase
    .from('currently_items')
    .insert({ ...input, created_by: adminId })
    .select('id')
    .single();

  if (dbError) return { success: false, error: dbError.message };
  return { success: true, data: { id: data.id } };
}

export async function updateCurrentlyItem(
  id: string,
  input: Partial<CurrentlyInput>
): Promise<ActionResult> {
  const { supabase, error } = await getVerifiedAdminContext();
  if (!supabase) return { success: false, error: error ?? 'Unauthorized' };

  const { error: dbError } = await supabase
    .from('currently_items')
    .update(input)
    .eq('id', id);

  if (dbError) return { success: false, error: dbError.message };
  return { success: true };
}

export async function deleteCurrentlyItem(id: string): Promise<ActionResult> {
  const { supabase, error } = await getVerifiedAdminContext();
  if (!supabase) return { success: false, error: error ?? 'Unauthorized' };

  const { error: dbError } = await supabase
    .from('currently_items')
    .delete()
    .eq('id', id);

  if (dbError) return { success: false, error: dbError.message };
  return { success: true };
}

// ---------- LITTLE TIMELINE (timeline_events) ----------
export interface TimelineInput {
  event_date: string;
  date_label_en?: string | null;
  date_label_id?: string | null;
  title_en: string;
  title_id: string;
  description_en?: string | null;
  description_id?: string | null;
  memory_id?: string | null;
  tone: string;
  sort_order?: number;
  is_published: boolean;
}

export async function createTimelineEvent(
  input: TimelineInput
): Promise<ActionResult<{ id: string }>> {
  const { supabase, adminId, error } = await getVerifiedAdminContext();
  if (!supabase || !adminId) {
    return { success: false, error: error ?? 'Unauthorized' };
  }

  const { data, error: dbError } = await supabase
    .from('timeline_events')
    .insert({ ...input, created_by: adminId })
    .select('id')
    .single();

  if (dbError) return { success: false, error: dbError.message };
  return { success: true, data: { id: data.id } };
}

export async function updateTimelineEvent(
  id: string,
  input: Partial<TimelineInput>
): Promise<ActionResult> {
  const { supabase, error } = await getVerifiedAdminContext();
  if (!supabase) return { success: false, error: error ?? 'Unauthorized' };

  const { error: dbError } = await supabase
    .from('timeline_events')
    .update(input)
    .eq('id', id);

  if (dbError) return { success: false, error: dbError.message };
  return { success: true };
}

export async function deleteTimelineEvent(id: string): Promise<ActionResult> {
  const { supabase, error } = await getVerifiedAdminContext();
  if (!supabase) return { success: false, error: error ?? 'Unauthorized' };

  const { error: dbError } = await supabase
    .from('timeline_events')
    .delete()
    .eq('id', id);

  if (dbError) return { success: false, error: dbError.message };
  return { success: true };
}