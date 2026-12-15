import { Suspense } from 'react';
import { ScrapbookLoading } from '@/components/scrapbook/ScrapbookLoading';
import { CurrentlyView } from '@/components/supporting/CurrentlyView';
import { getPublicCurrentlyItems } from '@/lib/supabase/queries';

async function CurrentlyContent() {
  const { data } = await getPublicCurrentlyItems();
  return <CurrentlyView items={data} />;
}

export default function CurrentlyPage() {
  return (
    <Suspense fallback={<ScrapbookLoading />}>
      <CurrentlyContent />
    </Suspense>
  );
}