'use server';

import { revalidatePath } from 'next/cache';
import { requireAdminSession } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';

export interface SaveQuizOptionInput {
  id: string;
  optionEn: string;
  optionId: string;
  isCorrect: boolean;
}

export interface SaveQuizPayload {
  id?: string;
  questionEn: string;
  questionId: string;
  explanationEn: string;
  explanationId: string;
  sortOrder: number;
  isPublished: boolean;
  options: SaveQuizOptionInput[];
}

export interface QuizActionResult {
  success: boolean;
  message: string;
}

function cleanOptional(val: string): string | null {
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
}

async function getAdminRowId(userId: string): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('admin_users')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();
  return data?.id ?? null;
}

export async function saveQuizQuestionAction(
  payload: SaveQuizPayload
): Promise<QuizActionResult> {
  const session = await requireAdminSession();
  const supabase = await createClient();
  const adminId = await getAdminRowId(session.userId);

  if (!adminId) {
    return { success: false, message: 'Akses admin tidak ditemukan.' };
  }

  const questionEn = payload.questionEn.trim();
  const questionId = payload.questionId.trim();

  if (!questionEn || !questionId) {
    return {
      success: false,
      message: 'Pertanyaan (EN & ID) wajib diisi.',
    };
  }

  const cleanOptions = payload.options
    .map((opt, idx) => ({
      option_en: opt.optionEn.trim(),
      option_id: opt.optionId.trim(),
      is_correct: Boolean(opt.isCorrect),
      sort_order: idx + 1,
    }))
    .filter((opt) => opt.option_en.length > 0 && opt.option_id.length > 0);

  if (cleanOptions.length < 2 || cleanOptions.length > 6) {
    return {
      success: false,
      message: 'Sediakan minimal 2 dan maksimal 6 pilihan jawaban lengkap (EN & ID).',
    };
  }

  const correctCount = cleanOptions.filter((o) => o.is_correct).length;
  if (correctCount !== 1) {
    return {
      success: false,
      message: 'Pilih tepat 1 jawaban yang benar.',
    };
  }

  const questionPayload = {
    question_en: questionEn,
    question_id: questionId,
    explanation_en: cleanOptional(payload.explanationEn),
    explanation_id: cleanOptional(payload.explanationId),
    sort_order: Number.isFinite(payload.sortOrder)
      ? Math.trunc(payload.sortOrder)
      : 0,
    is_published: Boolean(payload.isPublished),
  };

  if (payload.id) {
    const { error: updateErr } = await supabase
      .from('quiz_questions')
      .update(questionPayload)
      .eq('id', payload.id);

    if (updateErr) {
      return { success: false, message: updateErr.message };
    }

    const { error: delOptErr } = await supabase
      .from('quiz_options')
      .delete()
      .eq('question_id', payload.id);

    if (delOptErr) {
      return { success: false, message: delOptErr.message };
    }

    const { error: insOptErr } = await supabase.from('quiz_options').insert(
      cleanOptions.map((opt) => ({
        ...opt,
        question_id: payload.id,
      }))
    );

    if (insOptErr) {
      return { success: false, message: insOptErr.message };
    }

    revalidatePath('/quiz');
    revalidatePath('/admin');
    revalidatePath('/admin/quiz');

    return { success: true, message: 'Pertanyaan kuis berhasil diperbarui.' };
  }

  const { data: created, error: createErr } = await supabase
    .from('quiz_questions')
    .insert({ ...questionPayload, created_by: adminId })
    .select('id')
    .single();

  if (createErr || !created) {
    return {
      success: false,
      message: createErr?.message ?? 'Gagal menambah pertanyaan kuis.',
    };
  }

  const { error: optErr } = await supabase.from('quiz_options').insert(
    cleanOptions.map((opt) => ({
      ...opt,
      question_id: created.id,
    }))
  );

  if (optErr) {
    await supabase.from('quiz_questions').delete().eq('id', created.id);
    return { success: false, message: optErr.message };
  }

  revalidatePath('/quiz');
  revalidatePath('/admin');
  revalidatePath('/admin/quiz');

  return { success: true, message: 'Pertanyaan kuis berhasil ditambahkan.' };
}

export async function toggleQuizPublishAction(
  id: string,
  nextPublished: boolean
): Promise<QuizActionResult> {
  await requireAdminSession();
  const supabase = await createClient();

  const { error } = await supabase
    .from('quiz_questions')
    .update({ is_published: nextPublished })
    .eq('id', id);

  if (error) return { success: false, message: error.message };

  revalidatePath('/quiz');
  revalidatePath('/admin');
  revalidatePath('/admin/quiz');

  return {
    success: true,
    message: nextPublished
      ? 'Pertanyaan dipublikasikan ke halaman Quiz.'
      : 'Pertanyaan dipindahkan ke Draft.',
  };
}

export async function deleteQuizQuestionAction(
  id: string
): Promise<QuizActionResult> {
  await requireAdminSession();
  const supabase = await createClient();

  await supabase.from('quiz_options').delete().eq('question_id', id);
  const { error } = await supabase.from('quiz_questions').delete().eq('id', id);

  if (error) return { success: false, message: error.message };

  revalidatePath('/quiz');
  revalidatePath('/admin');
  revalidatePath('/admin/quiz');

  return { success: true, message: 'Pertanyaan kuis berhasil dihapus.' };
}