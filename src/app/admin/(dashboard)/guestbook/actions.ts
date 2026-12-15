'use server';

import { revalidatePath } from 'next/cache';
import { requireAdminSession } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';
import type { GuestbookModerationStatus } from '@/lib/supabase/adminInteractive';

export interface GuestbookActionResult {
  success: boolean;
  message: string;
}

const VALID_STATUSES = new Set(['pending', 'approved', 'rejected']);

export async function setGuestbookModerationAction(
  id: string,
  nextStatus: GuestbookModerationStatus
): Promise<GuestbookActionResult> {
  await requireAdminSession();
  if (!VALID_STATUSES.has(nextStatus)) {
    return { success: false, message: 'Status moderasi tidak valid.' };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('guestbook_letters')
    .update({
      moderation_status: nextStatus,
      is_approved: nextStatus === 'approved',
    })
    .eq('id', id);

  if (error) return { success: false, message: error.message };

  revalidatePath('/letters');
  revalidatePath('/admin');
  revalidatePath('/admin/guestbook');

  const labelMap: Record<GuestbookModerationStatus, string> = {
    approved: 'Surat disetujui (Approved).',
    rejected: 'Surat ditolak (Rejected).',
    pending: 'Surat dikembalikan ke Pending.',
  };

  return { success: true, message: labelMap[nextStatus] };
}

export async function saveGuestbookReplyAction(
  id: string,
  replyText: string
): Promise<GuestbookActionResult> {
  await requireAdminSession();
  const supabase = await createClient();

  const cleaned = replyText.trim();
  const { error } = await supabase
    .from('guestbook_letters')
    .update({
      admin_reply: cleaned || null,
      replied_at: cleaned ? new Date().toISOString() : null,
    })
    .eq('id', id);

  if (error) return { success: false, message: error.message };

  revalidatePath('/letters');
  revalidatePath('/admin/guestbook');

  return {
    success: true,
    message: cleaned
      ? 'Balasan admin berhasil disimpan.'
      : 'Balasan admin dihapus.',
  };
}

export async function deleteGuestbookLetterAction(
  id: string
): Promise<GuestbookActionResult> {
  await requireAdminSession();
  const supabase = await createClient();

  const { error } = await supabase
    .from('guestbook_letters')
    .delete()
    .eq('id', id);

  if (error) return { success: false, message: error.message };

  revalidatePath('/letters');
  revalidatePath('/admin');
  revalidatePath('/admin/guestbook');

  return { success: true, message: 'Surat berhasil dihapus.' };
}