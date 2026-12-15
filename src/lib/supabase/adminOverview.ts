import { requireAdminSession } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';

export interface ContentCountSummary {
  total: number;
  published: number;
  draft: number;
}

export interface AdminOverviewStats {
  profile: {
    exists: boolean;
    fullName: string | null;
    nickname: string | null;
    isPublished: boolean;
    updatedAt: string | null;
  };
  favorites: ContentCountSummary;
  music: ContentCountSummary;
  moodboard: ContentCountSummary;
  memories: ContentCountSummary;
  funFacts: ContentCountSummary;
  currently: ContentCountSummary;
  timeline: ContentCountSummary;
  quizTotal: number;
  guestbookTotal: number;
  settingsTotal: number;
  totals: {
    publishedContent: number;
    draftContent: number;
    allContentItems: number;
  };
  warnings: string[];
}

function summarizePublished(
  rows: Array<{ is_published?: boolean | null }> | null
): ContentCountSummary {
  const safeRows = rows ?? [];
  const published = safeRows.filter((row) => Boolean(row.is_published)).length;
  const total = safeRows.length;
  return {
    total,
    published,
    draft: total - published,
  };
}

function isMusicCategory(category: string | null | undefined): boolean {
  if (!category) return false;
  const normalized = category.trim().toLowerCase();
  return normalized === 'music' || normalized === 'song' || normalized === 'playlist';
}

export async function getAdminOverviewStats(): Promise<AdminOverviewStats> {
  await requireAdminSession();
  const supabase = await createClient();
  const warnings: string[] = [];

  const [
    profileRes,
    favoritesRes,
    moodboardRes,
    memoriesRes,
    funFactsRes,
    currentlyRes,
    timelineRes,
    quizRes,
    guestbookRes,
    settingsRes,
  ] = await Promise.all([
    supabase
      .from('character_profile')
      .select('id, full_name, nickname, is_published, updated_at')
      .limit(1)
      .maybeSingle(),
    supabase.from('favorites').select('id, category, is_published'),
    supabase.from('moodboard_items').select('id, is_published'),
    supabase.from('memories').select('id, is_published'),
    supabase.from('fun_facts').select('id, is_published'),
    supabase.from('currently_items').select('id, is_published'),
    supabase.from('timeline_events').select('id, is_published'),
    supabase.from('quiz_questions').select('*', { count: 'exact', head: true }),
    supabase.from('guestbook_letters').select('*', { count: 'exact', head: true }),
    supabase.from('site_settings').select('*', { count: 'exact', head: true }),
  ]);

  if (profileRes.error) warnings.push('Gagal memuat ringkasan profil.');
  if (favoritesRes.error) warnings.push('Gagal memuat ringkasan favorites/music.');
  if (moodboardRes.error) warnings.push('Gagal memuat ringkasan moodboard.');
  if (memoriesRes.error) warnings.push('Gagal memuat ringkasan memories.');
  if (funFactsRes.error) warnings.push('Gagal memuat ringkasan fun facts.');
  if (currentlyRes.error) warnings.push('Gagal memuat ringkasan currently.');
  if (timelineRes.error) warnings.push('Gagal memuat ringkasan timeline.');
  if (quizRes.error) warnings.push('Gagal memuat ringkasan quiz.');
  if (guestbookRes.error) warnings.push('Gagal memuat ringkasan guestbook.');
  if (settingsRes.error) warnings.push('Gagal memuat ringkasan pengaturan.');

  const allFavoriteRows = favoritesRes.data ?? [];
  const musicRows = allFavoriteRows.filter((item) => isMusicCategory(item.category));
  const nonMusicFavoriteRows = allFavoriteRows.filter(
    (item) => !isMusicCategory(item.category)
  );

  const favorites = summarizePublished(nonMusicFavoriteRows);
  const music = summarizePublished(musicRows);
  const moodboard = summarizePublished(moodboardRes.data);
  const memories = summarizePublished(memoriesRes.data);
  const funFacts = summarizePublished(funFactsRes.data);
  const currently = summarizePublished(currentlyRes.data);
  const timeline = summarizePublished(timelineRes.data);

  const profileExists = Boolean(profileRes.data);
  const profilePublished = Boolean(profileRes.data?.is_published);

  const publishedContent =
    favorites.published +
    music.published +
    moodboard.published +
    memories.published +
    funFacts.published +
    currently.published +
    timeline.published +
    (profileExists && profilePublished ? 1 : 0);

  const draftContent =
    favorites.draft +
    music.draft +
    moodboard.draft +
    memories.draft +
    funFacts.draft +
    currently.draft +
    timeline.draft +
    (profileExists && !profilePublished ? 1 : 0);

  return {
    profile: {
      exists: profileExists,
      fullName: profileRes.data?.full_name ?? null,
      nickname: profileRes.data?.nickname ?? null,
      isPublished: profilePublished,
      updatedAt: profileRes.data?.updated_at ?? null,
    },
    favorites,
    music,
    moodboard,
    memories,
    funFacts,
    currently,
    timeline,
    quizTotal: quizRes.count ?? 0,
    guestbookTotal: guestbookRes.count ?? 0,
    settingsTotal: settingsRes.count ?? 0,
    totals: {
      publishedContent,
      draftContent,
      allContentItems: publishedContent + draftContent,
    },
    warnings,
  };
}