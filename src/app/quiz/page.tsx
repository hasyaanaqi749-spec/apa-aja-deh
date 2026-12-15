import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getPublicQuizQuestions } from '@/lib/supabase/quizQueries';
import { QuizInteractiveView } from '@/components/quiz/QuizInteractiveView';

export const metadata: Metadata = {
  title: "How Well Do You Know Oniel? | Oniel's Diary",
  description:
    "Test how well you know Ohyul Kwon (Oniel) in this bilingual digital scrapbook quiz.",
};

async function QuizLoader() {
  const { questions, error } = await getPublicQuizQuestions();
  return <QuizInteractiveView questions={questions} loadError={error} />;
}

function QuizLoadingSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12 space-y-6">
      <div className="h-40 animate-pulse rounded-2xl border border-line-soft bg-soft-white" />
      <div className="h-24 animate-pulse rounded-3xl border border-line-soft bg-soft-white" />
      <div className="h-72 animate-pulse rounded-3xl border border-line-soft bg-soft-white" />
    </div>
  );
}

export default function QuizPage() {
  return (
    <Suspense fallback={<QuizLoadingSkeleton />}>
      <QuizLoader />
    </Suspense>
  );
}