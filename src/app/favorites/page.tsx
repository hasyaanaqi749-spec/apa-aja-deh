import { Suspense } from 'react';
import { FavoritesView } from '@/components/favorites/FavoritesView';
import { ScrapbookLoading } from '@/components/scrapbook/ScrapbookLoading';
import { getPublicFavorites } from '@/lib/supabase/queries';

async function FavoritesContent() {
  const { data } = await getPublicFavorites();
  return <FavoritesView items={data} />;
}

export default function FavoritesPage() {
  return (
    <Suspense fallback={<ScrapbookLoading />}>
      <FavoritesContent />
    </Suspense>
  );
}