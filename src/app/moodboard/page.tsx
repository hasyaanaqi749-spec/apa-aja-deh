import { Suspense } from 'react';
import { MoodboardView } from '@/components/moodboard/MoodboardView';
import { ScrapbookLoading } from '@/components/scrapbook/ScrapbookLoading';
import { getPublicMoodboard } from '@/lib/supabase/queries';

async function MoodboardContent() {
  const { data } = await getPublicMoodboard();
  return <MoodboardView items={data} />;
}

export default function MoodboardPage() {
  return (
    <Suspense fallback={<ScrapbookLoading />}>
      <MoodboardContent />
    </Suspense>
  );
}