import { NextResponse } from 'next/server';
import { createPublicClient } from '@/lib/supabase/public';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface QuizQuestionReviewItem {
  questionId: string;
  selectedOptionId: string | null;
  correctOptionId: string | null;
  isCorrect: boolean;
  explanationEn: string;
  explanationId: string;
}

export interface QuizSubmitResponse {
  score: number;
  total: number;
  percentage: number;
  results: QuizQuestionReviewItem[];
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { answers?: unknown };
    const rawAnswers = body?.answers;

    if (
      !rawAnswers ||
      typeof rawAnswers !== 'object' ||
      Array.isArray(rawAnswers)
    ) {
      return NextResponse.json(
        { error: 'Format jawaban kuis tidak valid.' },
        { status: 400 }
      );
    }

    const entries = Object.entries(rawAnswers as Record<string, unknown>);
    if (entries.length > 100) {
      return NextResponse.json(
        { error: 'Jumlah jawaban melebihi batas wajar.' },
        { status: 400 }
      );
    }

    const sanitizedAnswers: Record<string, string> = {};
    for (const [qId, optId] of entries) {
      if (
        UUID_REGEX.test(qId) &&
        typeof optId === 'string' &&
        UUID_REGEX.test(optId)
      ) {
        sanitizedAnswers[qId] = optId;
      }
    }

    const supabase = createPublicClient();
    const { data, error } = await supabase.rpc('grade_quiz_submission', {
      p_answers: sanitizedAnswers,
    });

    if (error || !data) {
      return NextResponse.json(
        { error: 'Gagal menilai jawaban kuis.' },
        { status: 500 }
      );
    }

    return NextResponse.json(data as QuizSubmitResponse, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Permintaan penilaian kuis tidak dapat diproses.' },
      { status: 400 }
    );
  }
}