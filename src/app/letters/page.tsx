import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getPublicApprovedLetters } from '@/lib/supabase/lettersQueries';
import { LettersGuestbookView } from '@/components/letters/LettersGuestbookView';

export const metadata: Metadata = {
  title: "Letters to Oniel | Oniel's Diary",
  description:
    "Leave a public or private letter for Ohyul Kwon (Oniel) in this cozy digital guestbook.",
};

async function LettersLoader() {
  const { letters, error } = await getPublicApprovedLetters();
  return <LettersGuestbookView letters={letters} loadError={error} />;
}

function LettersLoadingSkeleton() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12 space-y-6">
      <div className="h-40 animate-pulse rounded-2xl border border-line-soft bg-soft-white" />
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="h-96 animate-pulse rounded-3xl border border-line-soft bg-soft-white lg:col-span-5" />
        <div className="h-72 animate-pulse rounded-3xl border border-line-soft bg-soft-white lg:col-span-7" />
      </div>
    </div>
  );
}

export default function LettersPage() {
  return (
    <Suspense fallback={<LettersLoadingSkeleton />}>
      <LettersLoader />
    </Suspense>
  );
}