import { requireAdminSession } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';

export type GuestbookModerationStatus = 'pending' | 'approved' | 'rejected';

export interface AdminQuizOptionRecord {
  id: string;
  optionEn: string;
  optionId: string;
  isCorrect: boolean;
  sortOrder: number;
}

export interface AdminQuizQuestionRecord {
  id: string;
  questionEn: string;
  questionId: string;
  explanationEn: string;
  explanationId: string;
  sortOrder: number;
  isPublished: boolean;
  options: AdminQuizOptionRecord[];
}

export interface AdminGuestbookRecord {
  id: string;
  isAnonymous: boolean;
  senderName: string;
  senderRelation: string;
  message: string;
  stickerTone: string;
  isPrivate: boolean;
  isApproved: boolean;
  moderationStatus: GuestbookModerationStatus;
  adminReply: string;
  repliedAt: string;
  createdAt: string;
}

function toModerationStatus(
  rawStatus: unknown,
  isApproved: unknown
): GuestbookModerationStatus {
  if (
    rawStatus === 'pending' ||
    rawStatus === 'approved' ||
    rawStatus === 'rejected'
  ) {
    return rawStatus;
  }
  return Boolean(isApproved) ? 'approved' : 'pending';
}

export async function getAdminQuizQuestions(): Promise<{
  items: AdminQuizQuestionRecord[];
  error: string | null;
}> {
  await requireAdminSession();
  const supabase = await createClient();

  const [questionsRes, optionsRes] = await Promise.all([
    supabase
      .from('quiz_questions')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
    supabase
      .from('quiz_options')
      .select('*')
      .order('sort_order', { ascending: true }),
  ]);

  if (questionsRes.error) {
    return { items: [], error: questionsRes.error.message };
  }
  if (optionsRes.error) {
    return { items: [], error: optionsRes.error.message };
  }

  const optionsByQuestion = new Map<string, AdminQuizOptionRecord[]>();
  for (const opt of optionsRes.data ?? []) {
    const qId = String(opt.question_id);
    const list = optionsByQuestion.get(qId) ?? [];
    list.push({
      id: opt.id,
      optionEn: opt.option_en ?? '',
      optionId: opt.option_id ?? '',
      isCorrect: Boolean(opt.is_correct),
      sortOrder: typeof opt.sort_order === 'number' ? opt.sort_order : 0,
    });
    optionsByQuestion.set(qId, list);
  }

  const items: AdminQuizQuestionRecord[] = (questionsRes.data ?? []).map(
    (q) => ({
      id: q.id,
      questionEn: q.question_en ?? '',
      questionId: q.question_id ?? '',
      explanationEn: q.explanation_en ?? '',
      explanationId: q.explanation_id ?? '',
      sortOrder: typeof q.sort_order === 'number' ? q.sort_order : 0,
      isPublished: Boolean(q.is_published),
      options: optionsByQuestion.get(q.id) ?? [],
    })
  );

  return { items, error: null };
}

export async function getAdminGuestbookLetters(): Promise<{
  items: AdminGuestbookRecord[];
  error: string | null;
}> {
  await requireAdminSession();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('guestbook_letters')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return { items: [], error: error.message };
  }

  const items: AdminGuestbookRecord[] = (data ?? []).map((row) => ({
    id: row.id,
    isAnonymous: Boolean(row.is_anonymous),
    senderName: row.sender_name ?? '',
    senderRelation: row.sender_relation ?? '',
    message: row.message ?? '',
    stickerTone: row.sticker_tone ?? 'blush',
    isPrivate: Boolean(row.is_private),
    isApproved: Boolean(row.is_approved),
    moderationStatus: toModerationStatus(
      row.moderation_status,
      row.is_approved
    ),
    adminReply: row.admin_reply ?? '',
    repliedAt: row.replied_at ?? '',
    createdAt: row.created_at ?? '',
  }));

  return { items, error: null };
}