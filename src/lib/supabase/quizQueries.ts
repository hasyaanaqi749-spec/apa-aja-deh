import { unstable_noStore as noStore } from 'next/cache';
import { createPublicClient } from '@/lib/supabase/public';

export interface PublicQuizOption {
  id: string;
  questionId: string;
  optionEn: string;
  optionId: string;
  sortOrder: number;
}

export interface PublicQuizQuestion {
  id: string;
  questionEn: string;
  questionId: string;
  sortOrder: number;
  options: PublicQuizOption[];
}

export async function getPublicQuizQuestions(): Promise<{
  questions: PublicQuizQuestion[];
  error: string | null;
}> {
  noStore();
  try {
    const supabase = createPublicClient();

    const { data: qRows, error: qError } = await supabase
      .from('quiz_questions')
      .select('id, question_en, question_id, sort_order')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (qError) {
      return { questions: [], error: qError.message };
    }

    const questionRows = qRows ?? [];
    if (questionRows.length === 0) {
      return { questions: [], error: null };
    }

    const questionIds = questionRows.map((q) => q.id);

    // Penting: JANGAN memilih is_correct pada query publik
    const { data: optRows, error: optError } = await supabase
      .from('quiz_options')
      .select('id, question_id, option_en, option_id, sort_order')
      .in('question_id', questionIds)
      .order('sort_order', { ascending: true });

    if (optError) {
      return { questions: [], error: optError.message };
    }

    const optionsByQuestion = new Map<string, PublicQuizOption[]>();
    for (const row of optRows ?? []) {
      const qId = String(row.question_id);
      const list = optionsByQuestion.get(qId) ?? [];
      list.push({
        id: row.id,
        questionId: qId,
        optionEn: row.option_en ?? '',
        optionId: row.option_id ?? '',
        sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 0,
      });
      optionsByQuestion.set(qId, list);
    }

    const questions: PublicQuizQuestion[] = questionRows
      .map((q) => ({
        id: q.id,
        questionEn: q.question_en ?? '',
        questionId: q.question_id ?? '',
        sortOrder: typeof q.sort_order === 'number' ? q.sort_order : 0,
        options: optionsByQuestion.get(q.id) ?? [],
      }))
      .filter((q) => q.options.length >= 2);

    return { questions, error: null };
  } catch (err) {
    return {
      questions: [],
      error: err instanceof Error ? err.message : 'Failed to load quiz.',
    };
  }
}