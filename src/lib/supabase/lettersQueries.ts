import { unstable_noStore as noStore } from 'next/cache';
import { createPublicClient } from '@/lib/supabase/public';
import type { PastelTone } from '@/types/content';

export interface PublicGuestbookLetter {
  id: string;
  isAnonymous: boolean;
  senderName: string | null;
  senderRelation: string | null;
  message: string;
  stickerTone: PastelTone;
  adminReply: string | null;
  repliedAt: string | null;
  createdAt: string;
}

const VALID_TONES: PastelTone[] = [
  'blush',
  'lavender',
  'baby-blue',
  'sage',
  'cream',
];

function toTone(value: unknown): PastelTone {
  return typeof value === 'string' && VALID_TONES.includes(value as PastelTone)
    ? (value as PastelTone)
    : 'blush';
}

export async function getPublicApprovedLetters(): Promise<{
  letters: PublicGuestbookLetter[];
  error: string | null;
}> {
  noStore();
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from('guestbook_letters')
      .select(
        'id, is_anonymous, sender_name, sender_relation, message, sticker_tone, admin_reply, replied_at, created_at'
      )
      .eq('is_approved', true)
      .eq('moderation_status', 'approved')
      .eq('is_private', false)
      .order('created_at', { ascending: false });

    if (error) {
      return { letters: [], error: error.message };
    }

    const letters: PublicGuestbookLetter[] = (data ?? []).map((row) => ({
      id: row.id,
      isAnonymous: Boolean(row.is_anonymous),
      senderName: row.is_anonymous ? null : (row.sender_name ?? null),
      senderRelation: row.is_anonymous ? null : (row.sender_relation ?? null),
      message: row.message ?? '',
      stickerTone: toTone(row.sticker_tone),
      adminReply: row.admin_reply ?? null,
      repliedAt: row.replied_at ?? null,
      createdAt: row.created_at ?? '',
    }));

    return { letters, error: null };
  } catch (err) {
    return {
      letters: [],
      error: err instanceof Error ? err.message : 'Failed to load letters.',
    };
  }
}