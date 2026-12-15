import { Suspense } from 'react';
import { ScrapbookLoading } from '@/components/scrapbook/ScrapbookLoading';
import { FunFactsView } from '@/components/supporting/FunFactsView';
import { getPublicFunFacts } from '@/lib/supabase/queries';

async function FunFactsContent() {
  const { data } = await getPublicFunFacts();
  return <FunFactsView facts={data} />;
}

export default function FunFactsPage() {
  return (
    <Suspense fallback={<ScrapbookLoading />}>
      <FunFactsContent />
    </Suspense>
  );
}