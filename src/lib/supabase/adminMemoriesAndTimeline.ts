import { requireAdminSession } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';
import type { MemoryCategory, PastelTone } from '@/types/content';

export interface AdminMemoryRecord {
  id: string;
  titleEn: string;
  titleId: string;
  storyEn: string;
  storyId: string;
  memoryDate: string;
  dateLabelEn: string;
  dateLabelId: string;
  location: string;
  photoUrl: string;
  category: MemoryCategory;
  tone: PastelTone;
  isPublished: boolean;
}

export interface AdminMemoryOption {
  id: string;
  label: string;
}

export interface AdminTimelineRecord {
  id: string;
  eventDate: string;
  dateLabelEn: string;
  dateLabelId: string;
  titleEn: string;
  titleId: string;
  descriptionEn: string;
  descriptionId: string;
  memoryId: string;
  tone: PastelTone;
  sortOrder: number;
  isPublished: boolean;
}

const VALID_MEMORY_CATEGORIES: MemoryCategory[] = [
  'everyday',
  'friends',
  'travel',
  'milestones',
  'other',
];

const VALID_TONES: PastelTone[] = [
  'blush',
  'lavender',
  'baby-blue',
  'sage',
  'cream',
];

function toTone(val: unknown, fallback: PastelTone): PastelTone {
  return typeof val === 'string' && VALID_TONES.includes(val as PastelTone)
    ? (val as PastelTone)
    : fallback;
}

export async function getAdminMemories(): Promise<{
  items: AdminMemoryRecord[];
  error: string | null;
}> {
  await requireAdminSession();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('memories')
    .select('*')
    .order('memory_date', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (error) return { items: [], error: error.message };

  const items: AdminMemoryRecord[] = (data ?? []).map((row) => ({
    id: row.id,
    titleEn: row.title_en ?? '',
    titleId: row.title_id ?? '',
    storyEn: row.story_en ?? '',
    storyId: row.story_id ?? '',
    memoryDate: row.memory_date ?? '',
    dateLabelEn: row.date_label_en ?? '',
    dateLabelId: row.date_label_id ?? '',
    location: row.location ?? '',
    photoUrl: row.photo_url ?? '',
    category:
      typeof row.category === 'string' &&
      VALID_MEMORY_CATEGORIES.includes(row.category as MemoryCategory)
        ? (row.category as MemoryCategory)
        : 'everyday',
    tone: toTone(row.tone, 'blush'),
    isPublished: Boolean(row.is_published),
  }));

  return { items, error: null };
}

export async function getAdminTimelineEvents(): Promise<{
  items: AdminTimelineRecord[];
  memoryOptions: AdminMemoryOption[];
  error: string | null;
}> {
  await requireAdminSession();
  const supabase = await createClient();

  const [timelineRes, memoriesRes] = await Promise.all([
    supabase
      .from('timeline_events')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('event_date', { ascending: true }),
    supabase
      .from('memories')
      .select('id, title_id, title_en')
      .order('created_at', { ascending: false }),
  ]);

  if (timelineRes.error) {
    return {
      items: [],
      memoryOptions: [],
      error: timelineRes.error.message,
    };
  }

  const items: AdminTimelineRecord[] = (timelineRes.data ?? []).map((row) => ({
    id: row.id,
    eventDate: row.event_date ?? '',
    dateLabelEn: row.date_label_en ?? row.date_label ?? '',
    dateLabelId: row.date_label_id ?? row.date_label ?? '',
    titleEn: row.title_en ?? '',
    titleId: row.title_id ?? '',
    descriptionEn: row.description_en ?? '',
    descriptionId: row.description_id ?? '',
    memoryId: row.memory_id ?? '',
    tone: toTone(row.tone, 'lavender'),
    sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 0,
    isPublished: Boolean(row.is_published),
  }));

  const memoryOptions: AdminMemoryOption[] = (memoriesRes.data ?? []).map(
    (m) => ({
      id: m.id,
      label: m.title_id || m.title_en || 'Untitled Memory',
    })
  );

  return { items, memoryOptions, error: null };
}