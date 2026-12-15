import { Suspense } from 'react';
import { MemoriesView } from '@/components/memories/MemoriesView';
import { ScrapbookLoading } from '@/components/scrapbook/ScrapbookLoading';
import { getPublicMemories } from '@/lib/supabase/queries';

async function MemoriesContent() {
  const { data } = await getPublicMemories();
  return <MemoriesView memories={data} />;
}

export default function MemoriesPage() {
  return (
    <Suspense fallback={<ScrapbookLoading />}>
      <MemoriesContent />
    </Suspense>
  );
}